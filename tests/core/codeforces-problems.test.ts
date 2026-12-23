import { expect, test } from "vitest";
import { acceptedCatalogKeys } from "../../src/lib/core/codeforces-problems";
import type { Submission } from "../../src/lib/types";

const solve: Submission = {
  source: "cf", id: "1", submittedAt: "2024-01-01T00:00:00Z", outcome: "accepted",
  problemKey: '[77,"A"]', problemName: "Shared title", topics: [],
};
const candidate = { key: '[80,"C"]', name: "Shared title", rating: 800, url: "", topics: [] };

test("a catalogued 505A solve keeps the separately listed 506E eligible", () => {
  const name = "Mr. Kitayuta's Gift";
  const easy = { ...candidate, key: '[505,"A"]', name, rating: 1100 };
  const hard = { ...candidate, key: '[506,"E"]', name, rating: 3000 };
  expect(acceptedCatalogKeys([{ ...solve, problemKey: easy.key, problemName: name }], [easy, hard]))
    .toEqual(new Set([easy.key]));
});

test.each([[865, 866], [866, 865]])("an unlisted solve in %i excludes its shared copy in %i", (from, to) => {
  const problemKey = JSON.stringify([from, "A"]);
  const copy = { ...candidate, key: JSON.stringify([to, "C"]) };
  expect(acceptedCatalogKeys([{ ...solve, problemKey }], [copy])).toEqual(new Set([problemKey, copy.key]));
});

test("matches a changed index in a partner division and keeps unrelated keys distinct", () => {
  const catalog = [
    candidate,
    { ...candidate, key: '[79,"C"]' },
    { ...candidate, key: '[77,"B"]' },
    { ...candidate, key: '[80,"D"]', name: "Different title" },
    { ...candidate, key: "invalid" },
  ];
  expect(acceptedCatalogKeys([solve], catalog)).toEqual(new Set([solve.problemKey, candidate.key]));
});

test("only accepted CF submissions establish solves", () => {
  expect(acceptedCatalogKeys([{ ...solve, outcome: "failed" }, { ...solve, source: "lc" }], [candidate]))
    .toEqual(new Set());
});

test.each([
  { problemKey: solve.problemKey, problemName: undefined },
  { problemKey: solve.problemKey, problemName: " " },
  { problemKey: '["custom","A"]', problemName: candidate.name },
  { problemKey: '[78,"A"]', problemName: candidate.name },
  { problemKey: "invalid", problemName: candidate.name },
])("preserves the exact key when a solve has no usable partner identity ($problemKey, $problemName)", fields => {
  expect(acceptedCatalogKeys([{ ...solve, ...fields }], [candidate])).toEqual(new Set([fields.problemKey]));
});
