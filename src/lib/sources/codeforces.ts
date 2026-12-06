import type { CfHistoryPayload, SourceIssue, SourceResult, Submission, Topic } from "../types";
import { sourceCache, USER_SNAPSHOT_MAX_AGE_MS, USER_SNAPSHOT_TTL_MS } from "./cache";
import { CodeforcesThrottleError, scheduleCodeforcesRequest } from "./codeforces-limiter";

const TIMEOUT_MS = 10_000;

const topicsByTag = new Map<string, Topic>([
  ["implementation", "implementation"], ["constructive algorithms", "implementation"], ["brute force", "implementation"],
  ["math", "math"], ["number theory", "math"], ["greedy", "greedy"], ["dp", "dp"],
  ["graphs", "graphs"], ["dfs and similar", "graphs"], ["shortest paths", "graphs"], ["graph matchings", "graphs"],
  ["trees", "trees"], ["binary trees", "trees"], ["strings", "strings"], ["string suffix structures", "strings"],
  ["binary search", "search"], ["ternary search", "search"], ["sortings", "sorting"],
  ["data structures", "data-structures"], ["dsu", "data-structures"], ["two pointers", "two-pointers"],
  ["bitmasks", "bitwise"], ["combinatorics", "combinatorics"], ["probabilities", "combinatorics"], ["geometry", "geometry"],
]);

const failedVerdicts = new Set([
  "COMPILATION_ERROR", "RUNTIME_ERROR", "WRONG_ANSWER", "PRESENTATION_ERROR",
  "TIME_LIMIT_EXCEEDED", "MEMORY_LIMIT_EXCEEDED", "IDLENESS_LIMIT_EXCEEDED",
  "SECURITY_VIOLATED", "CHALLENGED",
]);

type CodeforcesProfile = { handle: string; rating?: number };
type CodeforcesUser = { profile: CodeforcesProfile; history: CfHistoryPayload };
type CodeforcesIssue = SourceIssue & { ageMs?: number };
type CodeforcesUserResult = SourceResult<CodeforcesUser> & { issues?: CodeforcesIssue[] };
type Snapshot = { data: CodeforcesUser; fetchedAt: string };

class RefreshFailure extends Error {
  constructor(
    readonly issue: SourceIssue,
    readonly data: Partial<CodeforcesUser> = {},
  ) {
    super(issue.code);
  }

  readonly fetchedAt = new Date().toISOString();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value);
}

async function request(method: "user.info" | "user.status", params: Record<string, string>): Promise<unknown> {
  return scheduleCodeforcesRequest(async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const scope = method === "user.info" ? "profile" : "history";

    try {
      const url = new URL(`https://codeforces.com/api/${method}`);
      url.search = new URLSearchParams(params).toString();
      const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
      const retryAfter = response.headers.get("Retry-After");
      if (response.status === 429) throw new CodeforcesThrottleError(retryAfter);

      const body: unknown = await response.json();
      if (isRecord(body)) {
        if (body.status === "FAILED" && typeof body.comment === "string") {
          if (/call limit exceeded/i.test(body.comment)) throw new CodeforcesThrottleError(retryAfter);
          if (/\bhandle\b.*\bnot found\b/i.test(body.comment)) {
            throw new RefreshFailure({ scope, code: "hiddenOrMissing" });
          }
        }
        if (response.ok && body.status === "OK") return body.result;
      }
      throw new Error("Invalid Codeforces response");
    } catch (error) {
      if (error instanceof CodeforcesThrottleError || error instanceof RefreshFailure) throw error;
      throw new RefreshFailure({ scope, code: controller.signal.aborted ? "timeout" : "upstream" });
    } finally {
      clearTimeout(timer);
    }
  });
}

function parseProfile(result: unknown): CodeforcesProfile {
  const user: unknown = Array.isArray(result) && result.length === 1 ? result[0] : undefined;
  if (!isRecord(user) || typeof user.handle !== "string" || !user.handle.trim()) {
    throw new RefreshFailure({ scope: "profile", code: "upstream" });
  }
  if (user.rating === undefined) return { handle: user.handle };
  if (!isInteger(user.rating)) throw new RefreshFailure({ scope: "profile", code: "upstream" });
  return { handle: user.handle, rating: user.rating };
}

function problemKey(row: Record<string, unknown>): string | undefined {
  const problem = row.problem;
  if (!isRecord(problem) || typeof problem.index !== "string" || !problem.index.trim()) return;
  const contestId = isInteger(problem.contestId) ? problem.contestId : row.contestId;
  const set = typeof problem.problemsetName === "string" && problem.problemsetName.trim()
    ? problem.problemsetName
    : isInteger(contestId) ? contestId : problem.name;
  if (isInteger(set) || (typeof set === "string" && set.trim())) {
    return JSON.stringify([set, problem.index]);
  }
}

function parseTopics(problem: unknown): Topic[] | undefined {
  if (!isRecord(problem)) return;
  const { tags } = problem;
  if (tags === undefined) return [];
  if (!Array.isArray(tags) || !tags.every((tag): tag is string => typeof tag === "string")) return;

  const topics = new Set<Topic>();
  for (const tag of tags) {
    const topic = topicsByTag.get(tag.trim().toLowerCase().replace(/[\s-]+/g, " "));
    if (topic) topics.add(topic);
  }
  return [...topics];
}

function parseHistory(rows: unknown[]): CfHistoryPayload {
  const submissions: Submission[] = [];
  const acceptedProblemKeys = new Set<string>();
  let complete = true;

  for (const row of rows) {
    if (!isRecord(row)) {
      complete = false;
      continue;
    }
    const key = problemKey(row);
    if (!key) {
      complete = false;
      continue;
    }
    const { id, verdict, creationTimeSeconds } = row;
    if (verdict === "OK") acceptedProblemKeys.add(key);

    const topics = parseTopics(row.problem);
    const submittedAt = new Date(isInteger(creationTimeSeconds) ? creationTimeSeconds * 1_000 : NaN);
    if (!isInteger(id) || !Number.isFinite(submittedAt.getTime()) || !topics ||
      (verdict !== undefined && typeof verdict !== "string")) {
      complete = false;
      continue;
    }
    let outcome: Submission["outcome"] = "unclassified";
    if (verdict === "OK") outcome = "accepted";
    else if (typeof verdict === "string" && failedVerdicts.has(verdict)) outcome = "failed";
    submissions.push({ source: "cf", id: String(id), problemKey: key, submittedAt: submittedAt.toISOString(), outcome, topics });
  }

  return { complete, submissions, acceptedProblemKeys };
}

function requestIssue(error: unknown, scope: "profile" | "history"): SourceIssue {
  if (error instanceof RefreshFailure) return error.issue;
  if (error instanceof CodeforcesThrottleError) return { scope, code: "rateLimited" };
  return { scope, code: "upstream" };
}

async function refresh(handle: string): Promise<Snapshot> {
  let profile: CodeforcesProfile;
  try {
    profile = parseProfile(await request("user.info", { handles: handle }));
  } catch (error) {
    if (error instanceof RefreshFailure) throw error;
    throw new RefreshFailure(requestIssue(error, "profile"));
  }

  let result: unknown;
  try {
    result = await request("user.status", { handle });
  } catch (error) {
    throw new RefreshFailure(requestIssue(error, "history"), { profile });
  }
  if (!Array.isArray(result)) throw new RefreshFailure({ scope: "history", code: "upstream" }, { profile });

  const history = parseHistory(result);
  if (!history.complete) throw new RefreshFailure({ scope: "history", code: "incomplete" }, { profile, history });
  return { data: { profile, history }, fetchedAt: new Date().toISOString() };
}

export async function fetchCodeforcesUser(handle: string): Promise<CodeforcesUserResult> {
  const trimmedHandle = handle.trim();
  const key = `cf:user:v1:${trimmedHandle.toLowerCase()}`;
  try {
    const snapshot = await sourceCache.getOrRefresh(key, USER_SNAPSHOT_TTL_MS, () => refresh(trimmedHandle));
    return { status: "ok", ...snapshot };
  } catch (error) {
    if (!(error instanceof RefreshFailure)) throw error;

    const issues: CodeforcesIssue[] = [error.issue];
    if (error.issue.scope === "profile" && error.issue.code === "hiddenOrMissing") {
      return { status: "unavailable", data: null, issues };
    }
    const stale = sourceCache.getLastGood<Snapshot>(key);
    if (stale && stale.ageMs <= USER_SNAPSHOT_MAX_AGE_MS) {
      if (!error.data.profile) issues.push({ scope: "profile", code: "stale", ageMs: stale.ageMs });
      issues.push({ scope: "history", code: "stale", ageMs: stale.ageMs });
      return {
        status: "partial",
        data: { profile: error.data.profile ?? stale.value.data.profile, history: stale.value.data.history },
        fetchedAt: stale.value.fetchedAt,
        issues,
      };
    }
    if (error.data.profile) {
      return { status: "partial", data: error.data, fetchedAt: error.fetchedAt, issues };
    }
    return { status: "unavailable", data: null, issues };
  }
}
