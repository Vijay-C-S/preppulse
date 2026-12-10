import { expect, test } from "vitest";
import { cfSolvedByTopic, lcSolvedByTopic, mapTags, normalizeTag } from "../../src/lib/core/topics";
import { TOPICS, type Submission } from "../../src/lib/types";

const aliases = [
  { topic: "implementation", cf: ["implementation", "constructive algorithms", "brute force"], lc: ["array", "simulation", "enumeration"] },
  { topic: "math", cf: ["math", "number theory"], lc: ["math", "number-theory"] },
  { topic: "greedy", cf: ["greedy"], lc: ["greedy"] },
  { topic: "dp", cf: ["dp"], lc: ["dynamic-programming"] },
  { topic: "graphs", cf: ["graphs", "dfs and similar", "shortest paths", "graph matchings"], lc: ["graph", "graph-theory", "depth-first-search", "breadth-first-search", "shortest-path"] },
  { topic: "trees", cf: ["trees"], lc: ["tree", "binary-tree", "binary-search-tree"] },
  { topic: "strings", cf: ["strings", "string suffix structures"], lc: ["string", "string-matching", "suffix-array"] },
  { topic: "search", cf: ["binary search", "ternary search"], lc: ["binary-search"] },
  { topic: "sorting", cf: ["sortings"], lc: ["sorting"] },
  { topic: "data-structures", cf: ["data structures", "dsu"], lc: ["hash-table", "stack", "queue", "heap-priority-queue", "segment-tree", "union-find"] },
  { topic: "two-pointers", cf: ["two pointers"], lc: ["two-pointers", "sliding-window"] },
  { topic: "bitwise", cf: ["bitmasks"], lc: ["bit-manipulation", "bitmask"] },
  { topic: "combinatorics", cf: ["combinatorics", "probabilities"], lc: ["combinatorics", "probability-and-statistics"] },
  { topic: "geometry", cf: ["geometry"], lc: ["geometry"] },
] as const;

for (const platform of ["cf", "lc"] as const) {
  const cases = aliases.flatMap(({ topic, ...row }) => row[platform].map(tag => ({ tag, topic })));
  test.each(cases)(platform + " maps $tag to $topic", ({ tag, topic }) => {
    expect(mapTags(platform, [tag])).toEqual({ topics: [topic], unmapped: [] });
  });
}

test("normalizes case, padding and runs of hyphens or whitespace", () => {
  expect(normalizeTag("  Dynamic-Programming ")).toBe("dynamic programming");
  expect(normalizeTag("dfs  and similar")).toBe("dfs and similar");
  expect(mapTags("lc", ["Dynamic-Programming"]).topics).toEqual(["dp"]);
  expect(mapTags("cf", ["DFS -- and similar"]).topics).toEqual(["graphs"]);
});

test("orders unique topics and preserves the first spelling of unknown tags", () => {
  expect(mapTags("cf", ["dsu", "binary trees", "math", "number theory", "BINARY-TREES", "array"])).toEqual({
    topics: ["math", "data-structures"], unmapped: ["binary trees", "array"],
  });
  expect(mapTags("lc", ["dsu"])).toEqual({ topics: [], unmapped: ["dsu"] });
});

test("credits each accepted CF problem once for every topic it covers", () => {
  const accepted: Submission = {
    id: "1", source: "cf", submittedAt: "2026-12-01T00:00:00Z",
    problemKey: "A", outcome: "accepted", topics: ["math", "dp"],
  };
  const counts = cfSolvedByTopic([
    accepted,
    { ...accepted, id: "2", topics: ["math", "graphs"] },
    { ...accepted, id: "3", problemKey: "B", topics: ["dp"] },
    { ...accepted, id: "4", problemKey: "C", outcome: "failed" },
    { ...accepted, id: "5", problemKey: "D", outcome: "unclassified" },
    { ...accepted, id: "6", problemKey: "E", source: "lc" },
  ]);
  expect(counts).toMatchObject({ math: 1, dp: 2, graphs: 1 });
});

test("takes the maximum LC count per topic and ignores unrecognized slugs", () => {
  expect(lcSolvedByTopic({ tree: 5, "binary-tree": 8, "binary-search-tree": 3, stack: 4, unknown: 99 }))
    .toEqual({ ...lcSolvedByTopic({}), trees: 8, "data-structures": 4 });
});

test("empty sources return all 14 topics with zero counts", () => {
  const zeros = Object.fromEntries(TOPICS.map(topic => [topic, 0]));
  expect(Object.keys(zeros)).toHaveLength(14);
  expect(cfSolvedByTopic([])).toEqual(zeros);
  expect(lcSolvedByTopic({})).toEqual(zeros);
});
