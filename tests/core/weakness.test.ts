import { expect, test } from "vitest";
import { scoreTopics } from "../../src/lib/core/weakness";
import { TOPICS, type Topic, type TopicStat } from "../../src/lib/types";

function topicStats(overrides: (topic: Topic) => Partial<TopicStat> = () => ({})): TopicStat[] {
  return TOPICS.map(topic => ({
    topic, cfSolved: null, lcSolved: null, cfJudged: 0, cfFailed: 0,
    lastSolveDay: null, nextReviewDay: null, ...overrides(topic),
  }));
}

const analysis = { now: "2026-04-15T00:01:00Z", cfHistoryComplete: true, observedTaggedJudged: 5 };

function exampleCount(topic: Topic) {
  if (topic === "dp") return 2;
  if (topic === "math") return 6;
  return 4;
}

test("scores the CF worked example and returns all topics in canonical order", () => {
  const stats = topicStats(topic => ({
    cfSolved: exampleCount(topic),
    ...(topic === "dp" && { cfJudged: 5, cfFailed: 3, lastSolveDay: "2026-04-08" }),
  })).reverse();
  const scores = scoreTopics({ ...analysis, stats });
  expect(scores.map(row => row.topic)).toEqual(TOPICS);
  const dp = scores.find(row => row.topic === "dp")!;
  expect(dp).toMatchObject({ deficit: 0.5, recency: 0.5, failure: 0.6 });
  expect(dp.score).toBeCloseTo(52);
  expect(scores.find(row => row.topic === "math")?.deficit).toBe(0);
});

test("renormalizes the LC-only example and uses only deficit without a tagged solve", () => {
  const stats = topicStats(topic => ({
    lcSolved: exampleCount(topic), lastSolveDay: topic === "dp" ? "2026-04-08" : null,
  }));
  const scores = scoreTopics({ ...analysis, stats });
  const dp = scores.find(row => row.topic === "dp")!;
  expect(dp).toMatchObject({ deficit: 0.5, recency: 0.5, failure: null });
  expect(dp.score).toBeCloseTo(50);
  const untagged = scoreTopics({ ...analysis, stats: topicStats(t => ({ lcSolved: exampleCount(t) })) });
  expect(untagged.find(row => row.topic === "dp")).toMatchObject({
    deficit: 0.5, recency: null, failure: null, score: 50,
  });
});

test.each(["cfSolved", "lcSolved"] as const)("drops an incomplete %s source for every topic", source => {
  const stats = topicStats(topic => ({
    cfSolved: exampleCount(topic), lcSolved: exampleCount(topic), [source]: topic === "math" ? null : 100,
  }));
  expect(scoreTopics({ ...analysis, stats }).find(row => row.topic === "dp")?.deficit).toBe(0.5);
});

test("adds both complete sources before computing the mean", () => {
  const stats = topicStats(topic => ({ cfSolved: exampleCount(topic), lcSolved: 4 }));
  expect(scoreTopics({ ...analysis, stats }).find(row => row.topic === "dp")?.deficit).toBe(0.25);
});

test("returns null scores when all terms are missing", () => {
  for (const row of scoreTopics({ ...analysis, stats: topicStats() })) {
    expect(row).toMatchObject({ deficit: null, recency: null, failure: null, score: null });
  }
});

test("scores a topic from failures alone when solve counts and dates are missing", () => {
  const stats = topicStats(topic => topic === "dp" ? { cfFailed: 1, cfJudged: 4 } : {});
  const dp = scoreTopics({ ...analysis, stats }).find(row => row.topic === "dp");
  expect(dp).toMatchObject({ deficit: null, recency: null, failure: 0.25, score: 25 });
});

test.each([
  ["2026-04-14T23:59:00Z", 1 / 14],
  ["2026-04-01", 1],
  ["2026-03-30", 1],
  ["2026-04-16", 0],
] as const)("uses UTC calendar days and bounds recency for %s", (lastSolveDay, expected) => {
  const stats = topicStats(() => ({ cfSolved: 0, lastSolveDay }));
  const [row] = scoreTopics({ ...analysis, stats });
  expect(row).toMatchObject({ deficit: null, recency: expected, failure: null });
  expect(row.score).toBeCloseTo(100 * expected, 12);
});

test("omits failures across all topics with incomplete CF history", () => {
  const stats = topicStats(() => ({ cfJudged: 5, cfFailed: 3, lastSolveDay: "2026-04-08" }));
  for (const row of scoreTopics({ ...analysis, stats, cfHistoryComplete: false })) {
    expect(row).toMatchObject({ failure: null, recency: 0.5, score: 50 });
  }
});

test.each([[4, "low"], [5, "normal"]] as const)("labels confidence at %i observations", (count, confidence) => {
  const stats = topicStats(() => ({ lcSolved: 50 }));
  for (const row of scoreTopics({ ...analysis, stats, observedTaggedJudged: count })) {
    expect(row.confidence).toBe(confidence);
  }
});
