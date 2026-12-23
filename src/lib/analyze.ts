import { acceptedCatalogKeys } from "./core/codeforces-problems";
import { selectPlan } from "./core/plan";
import { reviewSchedule } from "./core/reviews";
import { cfSolvedByTopic, lcSolvedByTopic } from "./core/topics";
import { scoreTopics } from "./core/weakness";
import { fetchCodeforcesCatalog, fetchCodeforcesUser } from "./sources/codeforces";
import { fetchLeetCodeProfile } from "./sources/leetcode";
import { TOPICS, type PracticePlan, type SourceIssue, type SourceResult, type Submission, type TopicStat } from "./types";

export type SourceSummary = {
  status: "ok" | "partial" | "unavailable" | "notConfigured";
  fetchedAt: string | null;
  issues: SourceIssue[];
};

export type AnalysisResult = PracticePlan & {
  asOf: string;
  sources: { cf: SourceSummary; lc: SourceSummary };
};

const defaultDeps = { fetchCodeforcesUser, fetchCodeforcesCatalog, fetchLeetCodeProfile };

async function fetchSource<T>(
  fetchSnapshot: () => Promise<SourceResult<T>>,
  scope: SourceIssue["scope"],
): Promise<SourceResult<T>> {
  try {
    return await fetchSnapshot();
  } catch {
    return { status: "unavailable", data: null, issues: [{ scope, code: "upstream" }] };
  }
}

function summarize<T>(
  result: SourceResult<T> | null,
  catalog?: Awaited<ReturnType<typeof fetchCodeforcesCatalog>> | null,
): SourceSummary {
  if (!result) return { status: "notConfigured", fetchedAt: null, issues: [] };
  const issues = [
    ...(result.status === "ok" ? [] : result.issues),
    ...(catalog && catalog.status !== "ok" ? catalog.issues : []),
  ];
  if (result.status === "unavailable") return { status: result.status, fetchedAt: null, issues };
  const status = catalog && catalog.status !== "ok" ? "partial" : result.status;
  return { status, fetchedAt: result.fetchedAt, issues };
}

export async function analyze(
  { cfHandle, lcHandle, asOf }: { cfHandle?: string; lcHandle?: string; asOf: string },
  deps = defaultDeps,
): Promise<AnalysisResult> {
  const cf = cfHandle?.trim();
  const lc = lcHandle?.trim();
  if (!cf && !lc) throw new Error("Provide at least one Codeforces or LeetCode handle.");

  const cutoff = Date.parse(asOf);
  const planDay = new Date(cutoff).toISOString().slice(0, 10);
  const [cfUser, cfCatalog, lcProfile] = await Promise.all([
    cf ? fetchSource(() => deps.fetchCodeforcesUser(cf), "profile") : null,
    cf ? fetchSource(() => deps.fetchCodeforcesCatalog(), "catalog") : null,
    lc ? fetchSource(() => deps.fetchLeetCodeProfile(lc), "profile") : null,
  ]);
  const sources = { cf: summarize(cfUser, cfCatalog), lc: summarize(lcProfile) };
  const history = cfUser?.data?.history;
  const topicCounts = lcProfile?.data?.topicCounts;
  const submissionsById = new Map<string, Submission>();
  for (const submission of [...(history?.submissions ?? []), ...(lcProfile?.data?.recentSubmissions ?? [])]) {
    if (Date.parse(submission.submittedAt) > cutoff) continue;
    const key = `${submission.source}:${submission.id}`;
    if (!submissionsById.has(key)) submissionsById.set(key, submission);
  }
  const submissions = [...submissionsById.values()];
  const cfSolved = history ? cfSolvedByTopic(submissions) : null;
  const lcSolved = topicCounts ? lcSolvedByTopic(topicCounts) : null;
  const reviews = reviewSchedule({ submissions, now: asOf });
  const stats: TopicStat[] = TOPICS.map(topic => ({
    topic,
    cfSolved: cfSolved?.[topic] ?? null,
    lcSolved: lcSolved?.[topic] ?? null,
    cfJudged: 0,
    cfFailed: 0,
    lastSolveDay: null,
    nextReviewDay: reviews[topic],
  }));
  const statsByTopic = new Map(stats.map(stat => [stat.topic, stat]));
  let observedTaggedJudged = 0;
  for (const submission of submissions) {
    const { source, outcome, topics, submittedAt } = submission;
    if (outcome === "unclassified") continue;
    if (topics.length) observedTaggedJudged++;
    const solveDay = outcome === "accepted" ? new Date(submittedAt).toISOString().slice(0, 10) : null;
    for (const topic of new Set(topics)) {
      const stat = statsByTopic.get(topic)!;
      if (source === "cf") {
        stat.cfJudged++;
        if (outcome === "failed") stat.cfFailed++;
      }
      if (solveDay && (!stat.lastSolveDay || solveDay > stat.lastSolveDay)) stat.lastSolveDay = solveDay;
    }
  }

  const cfHistoryComplete = history?.complete ?? false;
  const scores = scoreTopics({
    stats: cfHistoryComplete ? stats : stats.map(stat => ({ ...stat, cfSolved: null })),
    now: asOf,
    cfHistoryComplete,
    observedTaggedJudged,
  });
  const catalog = cfCatalog?.data?.problems ?? null;
  const plan = selectPlan({
    planDay,
    stats,
    scores,
    cfRating: cfUser?.data?.profile?.rating ?? null,
    cfHistory: history ? {
      complete: history.complete,
      stale: sources.cf.issues.some(issue => issue.scope === "history" && issue.code === "stale"),
      acceptedProblemKeys: acceptedCatalogKeys(submissions, catalog ?? [], cfCatalog?.data?.listedKeys),
    } : null,
    catalog,
  });
  return { ...plan, planDay, stats, scores, asOf, sources };
}
