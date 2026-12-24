import { describe, expect, it } from "vitest";
import {
  analysisSummary, formatScore, issueText, parseStoredHandles, serializeStoredHandles, snapshotAgeText,
  sortTopicProgress, sourceStatusText,
} from "../../src/app/components/view";
import type { SourceSummary } from "../../src/lib/analyze";
import type { PlanItem, SourceIssue, TopicStat, WeaknessScore } from "../../src/lib/types";

const practiceItem: PlanItem = {
  problem: { key: "cf:1:A", name: "Practice", url: "https://codeforces.com/problemset/problem/1/A", rating: 1000, topics: ["math"] },
  primaryTopic: "math",
  reason: "Math is due today.",
};

it.each([
  [3, "ok", "unavailable", "Analysis complete. 3 practice problems. LeetCode unavailable."],
  [1, "partial", "notConfigured", "Analysis complete. 1 practice problem. Codeforces data is partial."],
  [0, "unavailable", "partial", "Analysis complete. 0 practice problems. Codeforces unavailable. LeetCode data is partial."],
] as const)("summarizes a result with %i practice problems", (count, cf, lc, expected) => {
  expect(analysisSummary({
    items: Array.from({ length: count }, () => practiceItem),
    sources: {
      cf: { status: cf, fetchedAt: null, issues: [] },
      lc: { status: lc, fetchedAt: null, issues: [] },
    },
  })).toBe(expected);
});

describe("stored handles", () => {
  it("round-trips the handle strings", () => {
    const handles = { cfHandle: "cf-user", lcHandle: " lc_user " };
    expect(parseStoredHandles(serializeStoredHandles(handles))).toEqual(handles);
  });

  it("restores a single handle", () => {
    expect(parseStoredHandles('{"lcHandle":"lc-user"}')).toEqual({ cfHandle: "", lcHandle: "lc-user" });
  });

  it.each([null, "", "{", "null", "[]", "42", '"user"', '{"cfHandle":42}', '{"lcHandle":null}'])(
    "ignores invalid storage %j",
    (value) => expect(parseStoredHandles(value)).toBeNull(),
  );
});

describe("snapshot age", () => {
  const asOf = "2026-12-16T12:00:00.000Z";

  it.each([
    [null, "no snapshot"],
    ["invalid", "snapshot age unknown"],
    ["2026-12-16T12:01:00.000Z", "updated just now"],
    ["2026-12-16T11:59:01.000Z", "updated just now"],
    ["2026-12-16T11:59:00.000Z", "updated 1 min ago"],
    ["2026-12-16T11:00:01.000Z", "updated 59 min ago"],
    ["2026-12-16T11:00:00.000Z", "updated 1 h ago"],
    ["2026-12-16T09:00:00.000Z", "updated 3 h ago"],
    ["2026-12-15T12:00:01.000Z", "updated 23 h ago"],
    ["2026-12-15T12:00:00.000Z", "updated 1 d ago"],
  ])("formats snapshot %j relative to asOf", (fetchedAt, expected) => {
    expect(snapshotAgeText(fetchedAt, asOf)).toBe(expected);
  });
});

const statuses: [SourceSummary["status"], string][] = [
  ["ok", "OK"],
  ["partial", "Partial"],
  ["unavailable", "Unavailable"],
  ["notConfigured", "Not configured"],
];

it.each(statuses)("formats source status %s", (status, expected) => {
  expect(sourceStatusText(status)).toBe(expected);
});

const issues: [SourceIssue["scope"], SourceIssue["code"], string][] = [
  ["profile", "unknownHandle", "Profile — handle not found"],
  ["profile", "privateProfile", "Profile — profile is private"],
  ["history", "stale", "Submission history — using older cached data"],
  ["topicCounts", "hiddenOrMissing", "Topic counts — data is hidden or missing"],
  ["recent", "rateLimited", "Recent submissions — request limit reached"],
  ["catalog", "upstream", "Problem catalog — platform request failed"],
  ["tags", "incomplete", "Problem tags — data is incomplete"],
  ["history", "timeout", "Submission history — request timed out"],
  ["profile", "notConfigured", "Profile — not configured"],
];

it.each(issues)("describes %s issue %s", (scope, code, expected) => {
  expect(issueText({ scope, code })).toBe(expected);
});

it.each([[null, "—"], [0, "0/100"], [52.7, "53/100"], [100, "100/100"]])(
  "formats weakness score %j",
  (score, expected) => expect(formatScore(score)).toBe(expected),
);

it("sorts topic cards by unrounded score, then TOPICS order, without mutating the input", () => {
  const stats = Object.freeze(
    (["sorting", "dp", "math", "trees", "implementation", "graphs"] as const).map((topic): TopicStat => ({
      topic, cfSolved: null, lcSolved: null, cfJudged: 0, cfFailed: 0, lastSolveDay: null, nextReviewDay: null,
    })),
  );
  const scores = new Map(stats.slice(0, 5).map(({ topic }, index) => {
    const score: WeaknessScore = {
      topic, score: [null, 62.3, 62.3, 62.4, 0][index], confidence: "normal",
      deficit: null, recency: null, failure: null,
    };
    return [topic, score] as const;
  }));

  expect(sortTopicProgress(stats, scores)).toEqual([stats[3], stats[2], stats[1], stats[4], stats[5], stats[0]]);
});
