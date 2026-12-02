import { setTimeout as delay } from "node:timers/promises";

type Problem = {
  contestId?: number;
  problemsetName?: string;
  index: string;
  name: string;
  rating?: number;
  tags: string[];
};
type Submission = {
  contestId?: number;
  creationTimeSeconds: number;
  verdict?: string;
  problem: Problem;
};
type CodeforcesResponse<T> =
  | { status: "OK"; result: T }
  | { status: "FAILED"; comment: string };
type Skill = { tagName: string; tagSlug: string; problemsSolved: number };
type LeetCodeResponse = {
  data?: {
    matchedUser?: {
      tagProblemCounts?: Record<"advanced" | "intermediate" | "fundamental", Skill[]> | null;
    } | null;
    recentAcSubmissionList?: { title: string; titleSlug: string; timestamp: string }[] | null;
  } | null;
  errors?: { message: string }[];
};
type AcceptedProblem = { key: string; name: string; url?: string; seconds: number };

const submissionCount = 1_000;
const skillQuery = `
  query PracticeProfile($username: String!, $limit: Int!) {
    matchedUser(username: $username) {
      tagProblemCounts {
        advanced { tagName tagSlug problemsSolved }
        intermediate { tagName tagSlug problemsSolved }
        fundamental { tagName tagSlug problemsSolved }
      }
    }
    recentAcSubmissionList(username: $username, limit: $limit) {
      title titleSlug timestamp
    }
  }
`;

async function timedRequest<T>(
  label: string,
  url: string,
  init: RequestInit,
  decode: (body: unknown, status: number) => T,
) {
  const start = performance.now();
  try {
    const response = await fetch(url, { ...init, signal: AbortSignal.timeout(10_000) });
    const body = await response.text();
    let payload: unknown;
    try {
      payload = JSON.parse(body);
    } catch {
      throw new Error(`HTTP ${response.status}: expected JSON`);
    }
    return decode(payload, response.status);
  } finally {
    console.log(`${label}: ${Math.round(performance.now() - start)} ms`);
  }
}

async function codeforces<T>(method: string, params: Record<string, string> = {}) {
  const url = `https://codeforces.com/api/${method}?${new URLSearchParams(params)}`;
  return timedRequest(method, url, {}, (body, status) => {
    const payload = body as CodeforcesResponse<T> | null;
    if (payload?.status === "FAILED") throw new Error(`HTTP ${status}: ${payload.comment}`);
    if (status !== 200 || payload?.status !== "OK") {
      throw new Error(`HTTP ${status}: unexpected Codeforces response`);
    }
    return payload.result;
  });
}

function printTags(title: string, tags: [string, number][]) {
  tags.sort(([a, aCount], [b, bCount]) => bCount - aCount || a.localeCompare(b));
  console.log(`${title}: ${tags.map(([tag, count]) => `${tag}=${count}`).join(", ") || "none"}`);
}

function printRecent(platform: string, entries: AcceptedProblem[]) {
  const newestByProblem = new Map<string, AcceptedProblem>();
  for (const entry of entries.sort((a, b) => b.seconds - a.seconds)) {
    if (!newestByProblem.has(entry.key)) newestByProblem.set(entry.key, entry);
  }
  console.log(`${platform}: up to 5 most recent accepted problems`);
  if (newestByProblem.size === 0) console.log("  none in returned activity");
  for (const { name, url, seconds } of [...newestByProblem.values()].slice(0, 5)) {
    console.log(`  ${new Date(seconds * 1_000).toISOString()}  ${name}${url ? `  ${url}` : ""}`);
  }
}

function reportError(label: string, error: unknown) {
  console.error(`${label}: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}

async function exploreCodeforces(handle: string) {
  const [user] = await codeforces<{ handle: string; rating?: number }[]>("user.info", {
    handles: handle,
  });
  if (!user) throw new Error("profile unavailable");
  console.log(`Codeforces @${user.handle}, rating ${user.rating ?? "unrated"}`);
  await delay(2_000);
  const submissions = await codeforces<Submission[]>("user.status", {
    handle: user.handle, from: "1", count: String(submissionCount),
  });
  const tags = new Map<string, number>();
  const solved = new Set<string>();
  const accepted: AcceptedProblem[] = [];
  for (const submission of submissions) {
    if (submission.verdict !== "OK") continue;
    const { problem } = submission;
    const contestId = problem.contestId ?? submission.contestId;
    const set = problem.problemsetName ?? (contestId === undefined ? problem.name : contestId);
    const key = JSON.stringify([set, problem.index]);
    accepted.push({
      key, name: problem.name, seconds: submission.creationTimeSeconds,
      url: contestId === undefined ? undefined : `https://codeforces.com/contest/${contestId}/problem/${problem.index}`,
    });
    if (solved.has(key)) continue;
    solved.add(key);
    for (const tag of new Set(problem.tags)) tags.set(tag, (tags.get(tag) ?? 0) + 1);
  }
  printTags(`Codeforces solved per tag (latest ${submissions.length} submissions)`, [...tags]);
  printRecent("Codeforces", accepted);

  await delay(2_000);
  const catalog = await codeforces<{ problems: Problem[] }>("problemset.problems");
  console.log(`Codeforces catalog: ${catalog.problems.length} problems, ${catalog.problems.filter((problem) => problem.rating !== undefined).length} rated`);
}

async function exploreLeetCode(username: string) {
  const payload = await timedRequest("LeetCode GraphQL", "https://leetcode.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: skillQuery, variables: { username, limit: 20 } }),
  }, (body, status) => {
    if (status !== 200) throw new Error(`HTTP ${status}`);
    return body as LeetCodeResponse | null;
  });
  const label = `LeetCode @${username}`;
  if (payload?.errors?.length) {
    reportError(label, new Error(payload.errors.map(({ message }) => message).join("; ")));
  }
  const counts = payload?.data?.matchedUser?.tagProblemCounts;
  if (counts) {
    const uniqueTags = new Map(Object.values(counts).flat().map((skill) => [skill.tagSlug, skill]));
    printTags(`${label} solved per tag`, [...uniqueTags.values()].map(
      ({ tagName, problemsSolved }) => [tagName, problemsSolved],
    ));
  } else {
    reportError(label, new Error("public tag counts unavailable"));
  }
  const recent = payload?.data?.recentAcSubmissionList;
  if (Array.isArray(recent)) {
    printRecent(label, recent.map(({ title, titleSlug, timestamp }) => ({
      key: titleSlug,
      name: title,
      url: `https://leetcode.com/problems/${titleSlug}/`,
      seconds: Number(timestamp),
    })));
  } else {
    reportError(label, new Error("public recent activity unavailable"));
  }
}

const [cfHandle = "tourist", lcHandle = "lee215"] = process.argv.slice(2);
void Promise.all([
  exploreCodeforces(cfHandle).catch((error: unknown) => reportError("Codeforces", error)),
  exploreLeetCode(lcHandle).catch((error: unknown) => reportError("LeetCode", error)),
]);
