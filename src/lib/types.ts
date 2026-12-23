export type Platform = "cf" | "lc";

export const TOPICS = [
  "implementation",
  "math",
  "greedy",
  "dp",
  "graphs",
  "trees",
  "strings",
  "search",
  "sorting",
  "data-structures",
  "two-pointers",
  "bitwise",
  "combinatorics",
  "geometry",
] as const;

export type Topic = (typeof TOPICS)[number];

export type SourceIssue = {
  scope: "profile" | "history" | "topicCounts" | "recent" | "catalog" | "tags";
  code: "unknownHandle" | "privateProfile" | "rateLimited" | "timeout"
    | "upstream" | "hiddenOrMissing" | "incomplete" | "stale" | "notConfigured";
  /** ISO 8601 UTC instant. */
  retryAt?: string;
};

export type SourceResult<T> =
  | {
      status: "ok";
      data: T;
      /** ISO 8601 UTC instant. */
      fetchedAt: string;
    }
  | {
      status: "partial";
      data: Partial<T>;
      /** ISO 8601 UTC instant. */
      fetchedAt: string;
      issues: SourceIssue[];
    }
  | { status: "unavailable"; data: null; issues: SourceIssue[] };

export type Submission = {
  source: Platform;
  id: string;
  problemKey: string;
  problemName?: string;
  /** ISO 8601 UTC instant. */
  submittedAt: string;
  outcome: "accepted" | "failed" | "unclassified";
  topics: Topic[];
};

export type TopicStat = {
  topic: Topic;
  cfSolved: number | null;
  lcSolved: number | null;
  cfJudged: number;
  cfFailed: number;
  /** UTC calendar date (YYYY-MM-DD). */
  lastSolveDay: string | null;
  /** UTC calendar date (YYYY-MM-DD). */
  nextReviewDay: string | null;
};

export type WeaknessScore = {
  topic: Topic;
  deficit: number | null;
  recency: number | null;
  failure: number | null;
  score: number | null;
  confidence: "low" | "normal";
};

export type CandidateProblem = {
  key: string;
  name: string;
  url: string;
  rating: number;
  topics: Topic[];
};

export type PlanItem = { problem: CandidateProblem; primaryTopic: Topic; reason: string };

export type PracticePlan = {
  /** UTC calendar date (YYYY-MM-DD). */
  planDay: string;
  stats: TopicStat[];
  scores: WeaknessScore[];
  items: PlanItem[];
  status: "ready" | "short" | "progressOnly";
  explanation: string;
};

export type CfHistoryPayload = {
  complete: boolean;
  submissions: Submission[];
  acceptedProblemKeys: ReadonlySet<string>;
};

export type LcProfilePayload = {
  topicCounts: Record<string, number>;
  recentSubmissions: Submission[];
};

export type CfCatalogPayload = {
  problems: CandidateProblem[];
  /** Includes keys for unrated entries that cannot be recommended. */
  listedKeys?: ReadonlySet<string>;
};
