import { expect, test, vi } from "vitest";
import { buildProfiles, checkProfile, runSimulation } from "../../scripts/simulate-profiles";
import type { CandidateProblem, PlanItem, Topic, WeaknessScore } from "../../src/lib/types";

function problem(id: number, rating: number, ...topics: Topic[]): CandidateProblem {
  return { key: JSON.stringify([id, "A"]), name: `Problem ${id}`, url: `https://codeforces.com/contest/${id}/problem/A`, rating, topics };
}

const easy = problem(1, 900, "implementation");
const easyTree = problem(2, 900, "implementation", "trees");
const dp = problem(3, 1300, "math", "dp");
const dp2 = problem(4, 1300, "dp");
const dp3 = problem(5, 1300, "dp");
const graph = problem(6, 1700, "graphs", "greedy");
const recent = problem(7, 1700, "greedy");
const catalog = [easy, easyTree, dp, dp2, dp3, graph, recent];

test("builds repeatable histories and keeps secondary gap tags out of regular practice", () => {
  const profiles = buildProfiles(catalog);
  expect(buildProfiles([...catalog].reverse())).toEqual(profiles);
  const [beginner, placement, enthusiast] = profiles;
  expect(beginner.gaps).toEqual(["trees", "graphs"]);
  expect(beginner.codeforces.history.acceptedProblemKeys).toEqual(new Set([easy.key]));
  expect(placement.leetCode?.topicCounts["dynamic-programming"]).toBe(1);
  const placementDp = placement.codeforces.history.submissions.filter(row => row.topics.includes("dp"));
  expect(placementDp.map(row => [row.outcome, row.submittedAt.slice(0, 10)])).toEqual([
    ["accepted", "2026-10-27"], ["accepted", "2026-10-27"],
    ["failed", "2026-12-19"], ["failed", "2026-12-19"], ["failed", "2026-12-19"],
  ]);
  const enthusiastHistory = enthusiast.codeforces.history.submissions;
  expect(enthusiastHistory.filter(row => row.topics.includes("graphs"))).toMatchObject([
    { problemKey: graph.key, submittedAt: "2026-09-27T06:00:00.000Z", outcome: "accepted" },
  ]);
  expect(enthusiastHistory.find(row => row.problemKey === recent.key)?.submittedAt).toBe("2026-12-25T06:00:00.000Z");
});

test("checks fifth-place ties, primary topic, solved keys and the inclusive rating band", () => {
  const [profile] = buildProfiles(catalog);
  const scores: WeaknessScore[] = (["dp", "greedy", "math", "search", "strings", "trees", "graphs"] as const)
    .map<WeaknessScore>((topic, index) => ({
      topic, score: Math.max(50, 90 - index * 10), deficit: null, recency: null, failure: null, confidence: "normal",
    })).reverse();
  const eligible: PlanItem = { problem: { ...easyTree, rating: 1100 }, primaryTopic: "trees", reason: "" };
  expect(checkProfile({ scores, items: [eligible] }, profile)).toEqual({
    gapsInTopFive: true, gapInPlan: true, allUnsolved: true, allWithinRatingBand: true,
  });
  const missingScore = scores.map(row => row.topic === "graphs" ? { ...row, score: null } : row);
  const items: PlanItem[] = [
    { ...eligible, primaryTopic: "implementation", problem: { ...eligible.problem, rating: 1101 } },
    { problem: easy, primaryTopic: "implementation", reason: "" },
  ];
  expect(checkProfile({ scores: missingScore, items }, profile)).toEqual({
    gapsInTopFive: false, gapInPlan: false, allUnsolved: false, allWithinRatingBand: false,
  });
});

test("runs analysis with one catalog load and reports failed checks without failing the command", async () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  const loadCatalog = vi.fn(async () => ({
    status: "ok" as const, data: { problems: catalog }, fetchedAt: "2026-12-26T06:00:00Z",
  }));
  try {
    expect(await runSimulation(loadCatalog)).toBe(0);
    expect(loadCatalog).toHaveBeenCalledTimes(1);
    const report = log.mock.calls[0][0];
    expect(report).toMatch(/^These profiles are invented\. This is not user feedback\./);
    expect(report).toContain("2026-12-26T06:00:00Z");
    expect(report).toContain("FAIL");
    expect(report.match(/### Checks/g)).toHaveLength(3);
    expect(await runSimulation(async () => ({ status: "unavailable", data: null, issues: [] }))).toBe(1);
    expect(error).toHaveBeenCalledWith("Codeforces problem catalog unavailable.");
  } finally {
    log.mockRestore();
    error.mockRestore();
  }
});
