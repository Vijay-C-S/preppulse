import type { AnalysisResult, SourceSummary } from "../../lib/analyze";
import { TOPICS, type SourceIssue, type Topic, type TopicStat, type WeaknessScore } from "../../lib/types";

export type Handles = { cfHandle: string; lcHandle: string };

export function parseStoredHandles(value: string | null): Handles | null {
  if (value === null) return null;
  try {
    const data: unknown = JSON.parse(value);
    if (typeof data !== "object" || data === null || Array.isArray(data)) return null;
    const { cfHandle = "", lcHandle = "" } = data as Record<string, unknown>;
    if (typeof cfHandle !== "string" || typeof lcHandle !== "string") return null;
    return { cfHandle, lcHandle };
  } catch {
    return null;
  }
}

export function serializeStoredHandles({ cfHandle, lcHandle }: Handles): string {
  return JSON.stringify({ cfHandle, lcHandle });
}

export function snapshotAgeText(fetchedAt: string | null, asOf: string): string {
  if (fetchedAt === null) return "no snapshot";
  const elapsed = Date.parse(asOf) - Date.parse(fetchedAt);
  if (!Number.isFinite(elapsed)) return "snapshot age unknown";
  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 1) return "updated just now";
  if (minutes < 60) return `updated ${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `updated ${hours} h ago`;
  return `updated ${Math.floor(hours / 24)} d ago`;
}

const sourceStatuses: Record<SourceSummary["status"], string> = {
  ok: "OK",
  partial: "Partial",
  unavailable: "Unavailable",
  notConfigured: "Not configured",
};

export function sourceStatusText(status: SourceSummary["status"]): string {
  return sourceStatuses[status];
}

export function analysisSummary({ items, sources }: Pick<AnalysisResult, "items" | "sources">): string {
  const count = items.length;
  const sentences = ["Analysis complete.", `${count} practice ${count === 1 ? "problem" : "problems"}.`];
  for (const [name, { status }] of [["Codeforces", sources.cf], ["LeetCode", sources.lc]] as const) {
    if (status === "unavailable") sentences.push(`${name} unavailable.`);
    if (status === "partial") sentences.push(`${name} data is partial.`);
  }
  return sentences.join(" ");
}

const issueScopes: Record<SourceIssue["scope"], string> = {
  profile: "Profile",
  history: "Submission history",
  topicCounts: "Topic counts",
  recent: "Recent submissions",
  catalog: "Problem catalog",
  tags: "Problem tags",
};

const issueCodes: Record<SourceIssue["code"], string> = {
  unknownHandle: "handle not found",
  privateProfile: "profile is private",
  rateLimited: "request limit reached",
  timeout: "request timed out",
  upstream: "platform request failed",
  hiddenOrMissing: "data is hidden or missing",
  incomplete: "data is incomplete",
  stale: "using older cached data",
  notConfigured: "not configured",
};

export function issueText({ scope, code }: SourceIssue): string {
  return `${issueScopes[scope]} — ${issueCodes[code]}`;
}

export function formatScore(score: number | null): string {
  return score === null ? "—" : `${Math.round(score)}/100`;
}

export function sortTopicProgress(
  stats: readonly TopicStat[],
  scoresByTopic: ReadonlyMap<Topic, WeaknessScore>,
): TopicStat[] {
  return [...stats].sort((a, b) => {
    const aScore = scoresByTopic.get(a.topic)?.score ?? null;
    const bScore = scoresByTopic.get(b.topic)?.score ?? null;
    if (aScore === bScore) return TOPICS.indexOf(a.topic) - TOPICS.indexOf(b.topic);
    return (bScore ?? -Infinity) - (aScore ?? -Infinity);
  });
}
