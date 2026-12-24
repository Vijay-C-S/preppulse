import { expect, test } from "vitest";
import { selectPlan } from "../../src/lib/core/plan";
import { TOPICS, type CandidateProblem, type Topic, type TopicStat, type WeaknessScore } from "../../src/lib/types";

const planDay = "2026-12-13";
const history = { complete: true, stale: false, acceptedProblemKeys: new Set<string>() };

function problem(contest: number, topic: Topic, rating = 1400, index = "A"): CandidateProblem {
  return {
    key: JSON.stringify([contest, index]), name: `Problem ${contest}${index}`,
    url: `https://codeforces.com/problemset/problem/${contest}/${index}`, rating, topics: [topic],
  };
}

function review(topic: Topic, nextReviewDay: string): TopicStat {
  return { topic, nextReviewDay, cfSolved: 0, lcSolved: null, cfJudged: 0, cfFailed: 0, lastSolveDay: null };
}

function score(topic: Topic, score: number | null, confidence: WeaknessScore["confidence"] = "normal"): WeaknessScore {
  return { topic, score, confidence, deficit: null, recency: null, failure: null };
}

type Input = Parameters<typeof selectPlan>[0];

function plan(catalog: Input["catalog"], overrides: Partial<Input> = {}) {
  return selectPlan({ planDay, stats: [], scores: [], cfRating: 1400, cfHistory: history, catalog, ...overrides });
}

test.each([
  ["missing history", { cfHistory: null }, /Codeforces handle/i],
  ["incomplete history", { cfHistory: { ...history, complete: false } }, /complete.*fresh.*history/i],
  ["stale history", { cfHistory: { ...history, stale: true } }, /complete.*fresh.*history/i],
  ["missing catalog", { catalog: null }, /catalog/i],
] as const)("returns progress only for %s", (_, overrides, needed) => {
  expect(plan([problem(1, "dp")], overrides)).toEqual({
    status: "progressOnly", items: [], explanation: expect.stringMatching(needed),
  });
});

test("excludes solved keys before ranking and selects each duplicate key at most once", () => {
  const solved = problem(1, "dp");
  const unsolved = problem(2, "dp", 1500);
  const result = plan([solved, unsolved, { ...solved }, { ...unsolved }], {
    cfHistory: { ...history, acceptedProblemKeys: new Set([solved.key]) },
  });
  expect(result.items.map(item => item.problem)).toEqual([unsolved]);
  expect(result.explanation).toContain("1 unsolved problem");
});

test("returns a short plan with zero items when no entries are usable", () => {
  const base = problem(1, "dp");
  const invalidKeys = ["not JSON", "null", "{}", '[1]', '[1,"A",2]', '["set","A"]', '[2.5,"A"]', "[1,2]"];
  const result = plan([
    ...invalidKeys.map(key => ({ ...base, key })),
    { ...base, url: "" }, { ...problem(2, "math"), url: "  " }, { ...problem(3, "sorting"), topics: [] },
  ]);
  expect(result).toEqual({ status: "short", items: [], explanation: expect.stringMatching(/0 unsolved.*±400.*1400/) });
  expect(plan([])).toEqual(result);
});

test("includes both 200-point boundaries and stops at three without widening to 201", () => {
  const firstBand = [problem(2, "math", 1600), problem(1, "dp", 1200), problem(3, "trees")];
  const result = plan([...firstBand, problem(4, "bitwise", 1601), problem(5, "search", 1199)]);
  expect(result.status).toBe("ready");
  expect(result.items.map(item => item.problem)).toEqual(firstBand);
});

test("keeps the first two picks, widens through 400 inclusive and excludes 401", () => {
  const narrow = [problem(1, "math", 1600), problem(2, "trees", 1200)];
  const wider = [problem(3, "dp", 1199), problem(4, "graphs", 1800)];
  const result = plan([...wider, ...narrow, problem(5, "bitwise", 999), problem(6, "sorting", 1801)]);
  expect(result.status).toBe("ready");
  expect(result.items.map(item => item.problem)).toEqual([...narrow, ...wider]);
});

test.each([
  { cfRating: 1400, ratings: [1800], target: 1400 },
  { cfRating: null, ratings: [1800, 900, 1200], target: 1200 },
  { cfRating: null, ratings: [1900, 1301, 800, 1100], target: 1201 },
  { cfRating: null, ratings: [], target: 800 },
])("targets $target with CF rating $cfRating and accepted ratings $ratings", ({ cfRating, ratings, target }) => {
  const solved = ratings.map((rating, i) => ({ ...problem(i + 1, "dp", rating), topics: [] }));
  const acceptedProblemKeys = new Set([...solved.map(row => row.key), '[99,"B"]']);
  const best = problem(20, "dp", target);
  const result = plan([...solved, ...solved.slice(0, 1), problem(10, "dp", target + 100), best], {
    cfRating, cfHistory: { ...history, acceptedProblemKeys },
  });
  expect(result.items[0].problem).toEqual(best);
  expect(result.items[0].reason).toContain(`target ${target}`);
});

test("leaves room for the weakest topics in the 24 December review backlog", () => {
  const scores = [
    score("geometry", 100), score("combinatorics", 100), score("trees", 100), score("graphs", 100),
    score("dp", 59), score("implementation", 55), score("data-structures", 51), score("math", 48), score("search", 44),
  ];
  const result = plan(scores.map(({ topic }, i) => problem(i + 1, topic)), {
    planDay: "2026-12-24", scores,
    stats: [review("dp", "2026-12-23"), review("implementation", "2026-12-22"),
      review("data-structures", "2026-12-21"), review("math", "2026-12-20"), review("search", "2026-12-19")],
  });
  expect(result.items.map(item => item.primaryTopic)).toEqual(["search", "math", "data-structures", "graphs", "trees"]);
});

test("orders overdue days before today and breaks same-day ties by weakness", () => {
  const result = plan([
    problem(1, "math"), problem(2, "dp", 1300), problem(3, "graphs"), problem(4, "trees"), problem(5, "sorting"),
  ], {
    stats: [review("trees", planDay), { ...review("math", "2026-12-14"), cfSolved: 1 }, review("dp", "2026-12-09"),
      review("graphs", planDay)],
    scores: [score("dp", null), score("math", 97), score("trees", 55), score("graphs", 9), score("sorting", 99)],
  });
  expect(result.status).toBe("ready");
  expect(result.items.map(item => item.primaryTopic)).toEqual(["dp", "trees", "graphs", "sorting", "math"]);
  expect(result.items[0].reason).toContain("The DP topic is due for another try.");
  expect(result.items[1].reason).toContain("The Trees topic is due for another try.");
  expect(result.items[4].reason).toContain("Your weakness score for Math is 97/100.");
  for (const { problem, reason } of result.items) {
    expect(reason).toContain(`rated ${problem.rating} (target 1400).`);
  }
});

test.each([
  ["2026-12-13", "today"],
  ["2026-12-12", "yesterday"],
  ["2026-12-11", "2 days ago"],
  ["2026-11-30", "13 days ago"],
  ["2026-11-29", "2 weeks ago"],
  ["2026-10-15", "8 weeks ago"],
  ["2026-10-14", "2 months ago"],
  ["2026-09-02", "3 months ago"],
])("describes a due topic last solved on %s as %s", (lastSolveDay, elapsed) => {
  const result = plan([problem(1, "search", 800)], {
    cfRating: 800,
    stats: [{ ...review("search", planDay), lastSolveDay, cfSolved: 1 }],
  });
  expect(result.items[0].reason).toBe(
    `You last solved a Search problem ${elapsed}, so the topic is due for review. This one is rated 800 (target 800).`,
  );
});

const articleAndLabel: Record<Topic, string> = {
  implementation: "an Implementation", math: "a Math", greedy: "a Greedy", dp: "a DP",
  graphs: "a Graphs", trees: "a Trees", strings: "a Strings", search: "a Search", sorting: "a Sorting",
  "data-structures": "a Data Structures", "two-pointers": "a Two Pointers", bitwise: "a Bit Manipulation",
  combinatorics: "a Combinatorics", geometry: "a Geometry",
};

test.each(TOPICS)("uses the correct article for %s in a review reason", topic => {
  const result = plan([problem(1, topic)], {
    stats: [{ ...review(topic, planDay), lastSolveDay: "2026-09-02", cfSolved: 1 }],
  });
  expect(result.items[0].reason).toContain(`You last solved ${articleAndLabel[topic]} problem 3 months ago`);
});

test.each([
  [0, 0, true],
  [0, null, true],
  [null, 0, true],
  [null, null, false],
  [0, 1, false],
  [1, 0, false],
])("uses known solved counts (%s, %s) to decide whether to explain zero solves", (cfSolved, lcSolved, zero) => {
  const result = plan([problem(1, "graphs")], {
    stats: [{ ...review("graphs", "2026-12-14"), cfSolved, lcSolved }],
    scores: [score("graphs", 71.8)],
  });
  const explanation = zero
    ? "No solved problems were found in the Graphs topic yet."
    : "Your weakness score for Graphs is 72/100.";
  expect(result.items[0].reason).toBe(`${explanation} This one is rated 1400 (target 1400).`);
});

test("with two due topics, skips an out-of-band weak topic and picks the next weakest", () => {
  const result = plan([
    problem(1, "graphs", 1801), problem(2, "trees"), problem(3, "sorting"), problem(4, "dp"), problem(5, "math"),
  ], {
    stats: [review("dp", planDay), review("math", "2026-12-12")],
    scores: [score("graphs", 100), score("trees", 95), score("sorting", 80), score("dp", 30), score("math", 20)],
  });
  expect(result.items.map(item => item.primaryTopic)).toEqual(["math", "dp", "trees", "sorting"]);
});

test("a due topic beyond the first three can still win the next place on weakness", () => {
  const scores = [
    score("graphs", 100), score("trees", 90), score("dp", 60), score("math", 50), score("search", 40), score("sorting", 30),
  ];
  const result = plan(scores.map(({ topic }, i) => problem(i + 1, topic)), {
    stats: [review("sorting", "2026-12-08"), review("search", "2026-12-09"), review("math", "2026-12-10"),
      review("dp", "2026-12-11"), review("graphs", planDay)],
    scores,
  });
  expect(result.items.map(item => item.primaryTopic)).toEqual(["sorting", "search", "math", "graphs", "trees"]);
});

test("ranks unrounded scores, breaks ties by TOPICS order, and puts null below zero", () => {
  const result = plan([
    problem(1, "bitwise"), problem(2, "trees"), problem(3, "math"), problem(4, "dp"), problem(5, "strings"),
  ], {
    scores: [score("bitwise", null), score("trees", 62.4), score("math", 62.3), score("dp", 62.3), score("strings", 0)],
  });
  expect(result.items.map(item => item.primaryTopic)).toEqual(["trees", "math", "dp", "strings", "bitwise"]);
  expect(result.items[0].reason).toContain("Your weakness score for Trees is 62/100.");
  expect(result.items[4].reason).toContain("no weakness score");
});

test("one low-confidence score activates starter order, then ordinal topic IDs", () => {
  const result = plan([
    problem(1, "dp", 800), problem(2, "bitwise", 800), problem(3, "sorting", 800),
    problem(4, "math", 800), problem(5, "implementation", 800), problem(6, "graphs", 800),
  ], { scores: [score("graphs", 100), score("math", null, "low")], cfRating: null });
  expect(result.items.map(item => item.primaryTopic)).toEqual(["implementation", "math", "sorting", "bitwise", "dp"]);
  for (const { reason } of result.items) {
    expect(reason).toMatch(/^[^.!?]+\.$/);
    expect(reason).toContain("starter practice");
    expect(reason).toContain("rated 800");
    expect(reason).toContain("target 800");
  }
});

test("cold starts retain due priority and use starter order on the same due day", () => {
  const result = plan([problem(1, "dp"), problem(2, "math"), problem(3, "implementation"), problem(4, "trees")], {
    stats: [{ ...review("dp", planDay), lastSolveDay: "2026-12-12" },
      review("math", planDay), review("trees", "2026-12-08")],
    scores: [score("dp", 100, "low")],
  });
  expect(result.items.map(item => item.primaryTopic)).toEqual(["trees", "math", "dp", "implementation"]);
  expect(result.items[0].reason).toContain("The Trees topic is due for another try.");
  expect(result.items[2].reason).toContain("You last solved a DP problem yesterday");
  for (const { reason } of result.items) expect(reason).toContain("starter practice");
});

test("prefers distance, lower rating, numeric contest ID, then ordinal index", () => {
  const catalog = [
    problem(3, "dp", 1300), problem(2, "dp", 1500), problem(4, "dp", 1450),
    problem(10, "math"), problem(2, "math", 1400, "a"), problem(2, "math", 1400, "Z"),
  ];
  const result = plan(catalog);
  expect(result.items.map(item => item.problem.key)).toEqual(['[2,"Z"]', '[4,"A"]', '[2,"a"]', '[3,"A"]']);
});

test("visits topics in rounds and assigns a shared problem once to the first visitor", () => {
  const shared = { ...problem(1, "dp"), topics: ["dp", "math"] as Topic[] };
  const catalog = [shared, problem(2, "dp"), problem(3, "math"), problem(4, "dp"), problem(5, "trees"), problem(6, "graphs")];
  const result = plan(catalog, { scores: [score("math", 99), score("dp", 80)] });
  expect(result.items.map(item => item.primaryTopic)).toEqual(["math", "dp", "graphs", "trees", "math"]);
  expect(result.items.map(item => item.problem)).toEqual([shared, catalog[1], catalog[5], catalog[4], catalog[2]]);
});

test("keeps the two-per-topic cap across bands and explains a short plan", () => {
  const catalog = [problem(1, "dp"), problem(2, "dp", 1700), problem(3, "dp", 1800)];
  const result = plan(catalog);
  expect(result.status).toBe("short");
  expect(result.items.map(item => item.problem)).toEqual(catalog.slice(0, 2));
  expect(result.explanation).toMatch(/2 unsolved.*±400.*1400.*two per topic/);
});

test("widens to five while letting another topic pick a problem tagged with a capped topic", () => {
  const narrow = [problem(1, "dp"), problem(2, "dp", 1450)];
  const shared: CandidateProblem = { ...problem(3, "dp", 1100), topics: ["dp", "math"] };
  const graphs = problem(4, "graphs", 1700);
  const secondMath = problem(5, "math", 1800);
  const result = plan([...narrow, shared, graphs, secondMath, problem(6, "dp", 1650)]);
  expect(result.status).toBe("ready");
  expect(result.items.map(item => item.problem)).toEqual([...narrow, shared, graphs, secondMath]);
  expect(result.items.map(item => item.primaryTopic)).toEqual(["dp", "dp", "math", "graphs", "math"]);
});

test("shuffling a catalog with conflicting copies and overlapping topics gives the identical plan", () => {
  const shared = { ...problem(1, "dp"), topics: ["dp", "math"] as Topic[] };
  const copy = { ...shared, name: "Alternate name" };
  const other = problem(2, "math", 1200);
  const wide = problem(3, "dp", 1700);
  const catalog = Object.freeze([shared, copy, other, wide]);
  const result = plan(catalog);
  expect(result.items.map(item => item.problem.key)).toEqual([shared.key, other.key, wide.key]);
  expect(plan([wide, other, copy, shared])).toEqual(result);
});

test("breaks ties between equally rated, named and linked copies by their topic lists", () => {
  const dp = problem(1, "dp");
  const math = { ...dp, topics: ["math"] as Topic[] };
  for (const catalog of [[math, dp], [dp, math]]) {
    expect(plan(catalog).items.map(item => item.problem)).toEqual([dp]);
  }
});
