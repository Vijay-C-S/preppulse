import { mapTags } from "../core/topics";
import type { LcProfilePayload, SourceIssue, SourceResult, Submission, Topic } from "../types";
import { LC_PROBLEM_TOPICS_TTL_MS, sourceCache, USER_SNAPSHOT_MAX_AGE_MS, USER_SNAPSHOT_TTL_MS } from "./cache";

const TIMEOUT_MS = 10_000;
const TAG_BUDGET_MS = 8_000;
const RECENT_LIMIT = 20;
const INITIAL_BACKOFF_MS = 2_000;
const MAX_BACKOFF_MS = 60_000;
const PROFILE_QUERY = `
  query ProfileActivity($username: String!, $limit: Int!) {
    matchedUser(username: $username) {
      tagProblemCounts {
        advanced { tagSlug problemsSolved }
        intermediate { tagSlug problemsSolved }
        fundamental { tagSlug problemsSolved }
      }
    }
    recentAcSubmissionList(username: $username, limit: $limit) {
      id
      titleSlug
      timestamp
    }
  }
`;
const QUESTION_QUERY = `
  query QuestionTopics($titleSlug: String!) {
    question(titleSlug: $titleSlug) {
      topicTags { slug }
    }
  }
`;

type Snapshot = { data: LcProfilePayload; fetchedAt: string };
type LeetCodeIssue = SourceIssue & { ageMs?: number };

class RefreshFailure extends Error {
  constructor(
    readonly issues: SourceIssue[],
    readonly data: Partial<LcProfilePayload> = {},
  ) {
    super(issues[0]?.code);
  }

  readonly fetchedAt = new Date().toISOString();
}

let cooldown: { until: number; failure: RefreshFailure } | undefined;
let backoffMs = INITIAL_BACKOFF_MS;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function throttle(header: string | null): RefreshFailure {
  const now = Date.now();
  const value = header?.trim() ?? "";
  const retryTime = /^\d+$/.test(value) ? now + Number(value) * 1_000
    : /^[a-z]{3}/i.test(value) ? Date.parse(value) : NaN;
  const retryDate = new Date(retryTime);
  const issue: SourceIssue = { scope: "profile", code: "rateLimited" };
  if (Number.isFinite(retryDate.getTime())) issue.retryAt = retryDate.toISOString();

  const failure = new RefreshFailure([issue]);
  const until = issue.retryAt ? retryTime : now + backoffMs;
  if (!cooldown || until > cooldown.until) cooldown = { until, failure };
  backoffMs = Math.min(backoffMs * 2, MAX_BACKOFF_MS);
  return failure;
}

async function request(query: string, variables: Record<string, string | number>, signal: AbortSignal): Promise<unknown> {
  if (cooldown && Date.now() < cooldown.until) throw cooldown.failure;

  try {
    const response = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
      signal,
    });
    if (response.status === 429) throw throttle(response.headers.get("Retry-After"));
    if (!response.ok) throw new Error("LeetCode request failed");
    const body: unknown = await response.json();
    if (!cooldown || Date.now() >= cooldown.until) {
      cooldown = undefined;
      backoffMs = INITIAL_BACKOFF_MS;
    }
    return body;
  } catch (error) {
    if (error instanceof RefreshFailure) throw error;
    const aborted = signal.aborted || (error instanceof Error && error.name === "AbortError");
    throw new RefreshFailure([{ scope: "profile", code: aborted ? "timeout" : "upstream" }]);
  }
}

function parseTopicCounts(matchedUser: unknown): LcProfilePayload["topicCounts"] | null | undefined {
  if (!isRecord(matchedUser) || !isRecord(matchedUser.tagProblemCounts)) return;
  const { advanced, intermediate, fundamental } = matchedUser.tagProblemCounts;
  if (!Array.isArray(advanced) || !Array.isArray(intermediate) || !Array.isArray(fundamental)) return;

  const counts = new Map<string, number>();
  for (const row of [...advanced, ...intermediate, ...fundamental]) {
    if (!isRecord(row)) return null;
    const { tagSlug, problemsSolved } = row;
    if (typeof tagSlug !== "string" || !tagSlug.trim() || typeof problemsSolved !== "number" ||
      !Number.isSafeInteger(problemsSolved) || problemsSolved < 0) return null;
    counts.set(tagSlug, problemsSolved);
  }
  return Object.fromEntries(counts);
}

function parseRecentSubmissions(rows: unknown): Submission[] | undefined {
  if (!Array.isArray(rows)) return;

  const submissions: Submission[] = [];
  for (const row of rows) {
    if (!isRecord(row)) continue;
    const { id, titleSlug, timestamp } = row;
    if (typeof titleSlug !== "string" || !titleSlug.trim() ||
      typeof timestamp !== "string" || !/^\d+$/.test(timestamp)) continue;

    const submittedAt = new Date(Number(timestamp) * 1_000);
    if (!Number.isFinite(submittedAt.getTime())) continue;
    if (id != null && !(typeof id === "string" && id.trim()) &&
      !(typeof id === "number" && Number.isSafeInteger(id))) continue;

    submissions.push({
      source: "lc",
      outcome: "accepted",
      topics: [],
      problemKey: titleSlug,
      id: id == null ? `${titleSlug}:${timestamp}` : String(id),
      submittedAt: submittedAt.toISOString(),
    });
  }
  return submissions;
}

async function refresh(handle: string): Promise<Snapshot> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const body = await request(PROFILE_QUERY, { username: handle, limit: RECENT_LIMIT }, controller.signal)
    .finally(() => clearTimeout(timer));
  const errors = isRecord(body) && Array.isArray(body.errors) ? body.errors.filter(isRecord) : [];
  if (errors.some(({ message }) => typeof message === "string" && /\buser does not exist\b/i.test(message))) {
    throw new RefreshFailure([{ scope: "profile", code: "unknownHandle" }]);
  }

  const data = isRecord(body) && isRecord(body.data) ? body.data : {};
  const recentSubmissions = parseRecentSubmissions(data.recentAcSubmissionList);
  const issues = new Map<SourceIssue["scope"], SourceIssue>();
  for (const { path } of errors) {
    const field = Array.isArray(path) ? path[0] : undefined;
    const scope = field === "matchedUser" ? "topicCounts" : field === "recentAcSubmissionList" ? "recent" : "profile";
    issues.set(scope, { scope, code: scope === "topicCounts" ? "incomplete" : "upstream" });
  }
  const topicCounts = issues.has("topicCounts") ? undefined : parseTopicCounts(data.matchedUser);
  if (topicCounts === null) issues.set("topicCounts", { scope: "topicCounts", code: "incomplete" });

  if (topicCounts && recentSubmissions && issues.size === 0) {
    return { data: { topicCounts, recentSubmissions }, fetchedAt: new Date().toISOString() };
  }

  if (!topicCounts && !issues.has("topicCounts") && !issues.has("profile")) {
    issues.set("topicCounts", { scope: "topicCounts", code: "hiddenOrMissing" });
  }
  if (!recentSubmissions && !issues.has("recent") && !issues.has("profile")) {
    issues.set("recent", { scope: "recent", code: "hiddenOrMissing" });
  }
  const partial: Partial<LcProfilePayload> = {};
  if (topicCounts) partial.topicCounts = topicCounts;
  if (recentSubmissions) partial.recentSubmissions = recentSubmissions;
  throw new RefreshFailure([...issues.values()], partial);
}

async function readProfile(handle: string): Promise<SourceResult<LcProfilePayload>> {
  const trimmedHandle = handle.trim();
  const key = `lc:user:v1:${trimmedHandle.toLowerCase()}`;
  try {
    const snapshot = await sourceCache.getOrRefresh(key, USER_SNAPSHOT_TTL_MS, () => refresh(trimmedHandle));
    return { status: "ok", ...snapshot };
  } catch (error) {
    if (!(error instanceof RefreshFailure)) throw error;
    const issues: LeetCodeIssue[] = [...error.issues];
    if (issues.some(({ code }) => code === "unknownHandle")) {
      return { status: "unavailable", data: null, issues };
    }

    const { topicCounts, recentSubmissions } = error.data;
    const stale = sourceCache.getLastGood<Snapshot>(key);
    if (stale && stale.ageMs <= USER_SNAPSHOT_MAX_AGE_MS && (!topicCounts || !recentSubmissions)) {
      if (!topicCounts) issues.push({ scope: "topicCounts", code: "stale", ageMs: stale.ageMs });
      if (!recentSubmissions) issues.push({ scope: "recent", code: "stale", ageMs: stale.ageMs });
      return {
        status: "partial",
        data: { ...stale.value.data, ...error.data },
        fetchedAt: stale.value.fetchedAt,
        issues,
      };
    }
    if (topicCounts || recentSubmissions) {
      return { status: "partial", data: error.data, fetchedAt: error.fetchedAt, issues };
    }
    return { status: "unavailable", data: null, issues };
  }
}

async function fetchQuestionTopics(titleSlug: string, signal: AbortSignal): Promise<Topic[]> {
  const body = await request(QUESTION_QUERY, { titleSlug }, signal);
  const data = isRecord(body) && isRecord(body.data) ? body.data : {};
  const tags = isRecord(data.question) ? data.question.topicTags : undefined;
  if ((isRecord(body) && Array.isArray(body.errors) && body.errors.length > 0) || !Array.isArray(tags)) {
    throw new RefreshFailure([{ scope: "tags", code: "upstream" }]);
  }

  const slugs: string[] = [];
  for (const tag of tags) {
    if (!isRecord(tag) || typeof tag.slug !== "string") {
      throw new RefreshFailure([{ scope: "tags", code: "upstream" }]);
    }
    slugs.push(tag.slug);
  }
  return mapTags("lc", slugs).topics;
}

export async function fetchLeetCodeProfile(handle: string): Promise<SourceResult<LcProfilePayload>> {
  const profile = await readProfile(handle);
  if (profile.status === "unavailable" || !profile.data.recentSubmissions?.length) return profile;

  const { recentSubmissions } = profile.data;
  const topicsBySlug = new Map<string, Topic[]>();
  let tagIssue: SourceIssue | undefined;
  const controller = new AbortController();
  const deadline = Date.now() + TAG_BUDGET_MS;
  const timeoutIssue = { scope: "tags", code: "timeout" } as const;
  const timer = setTimeout(() => controller.abort(), TAG_BUDGET_MS);
  // A coalesced lookup may belong to another batch with a later deadline.
  const timeout = new Promise<never>((_, reject) => controller.signal.addEventListener("abort",
    () => reject(new RefreshFailure([timeoutIssue])), { once: true }));
  try {
    const slugs = new Set(recentSubmissions.map(({ problemKey }) => problemKey));
    for (const slug of [...slugs].slice(0, RECENT_LIMIT)) {
      if (Date.now() >= deadline) {
        tagIssue = timeoutIssue;
        break;
      }
      try {
        const lookup = sourceCache.getOrRefresh(
          `lc:question:v1:${slug}`, LC_PROBLEM_TOPICS_TTL_MS, () => fetchQuestionTopics(slug, controller.signal),
        );
        topicsBySlug.set(slug, await Promise.race([lookup, timeout]));
      } catch (error) {
        if (!(error instanceof RefreshFailure)) throw error;
        if (controller.signal.aborted) {
          tagIssue = timeoutIssue;
          break;
        }
        tagIssue ??= { ...error.issues[0], scope: "tags" };
      }
    }
  } finally {
    clearTimeout(timer);
  }

  const submissions = recentSubmissions.map((submission) => ({
    ...submission,
    topics: topicsBySlug.get(submission.problemKey) ?? [],
  }));
  if (profile.status === "ok" && !tagIssue) {
    return { ...profile, data: { ...profile.data, recentSubmissions: submissions } };
  }
  const issues = profile.status === "partial" ? [...profile.issues] : [];
  if (tagIssue) issues.push(tagIssue);
  return {
    status: "partial",
    data: { ...profile.data, recentSubmissions: submissions },
    fetchedAt: profile.fetchedAt,
    issues,
  };
}
