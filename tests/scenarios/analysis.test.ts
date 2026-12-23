import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { AnalysisResult } from "../../src/lib/analyze";
import { USER_SNAPSHOT_TTL_MS } from "../../src/lib/sources/cache";

const asOf = "2024-03-01T00:00:00.000Z";
const solveTime = Date.parse("2024-02-29T12:00:00Z") / 1000;

function problem(contestId: number, ...tags: string[]) {
  return { contestId, index: "A", name: `Problem ${contestId}`, rating: 800, tags };
}

const solved = problem(1, "math");
const shared = problem(2, "graphs", "dp");
const catalog = [
  solved, shared, shared, problem(3, "math"), problem(4, "math"), problem(5, "math"), problem(6, "sortings"),
];
const accepted = { id: 1, problem: solved, creationTimeSeconds: solveTime, verdict: "OK" };
const fetchMock = vi.fn<typeof fetch>();
let analyze: typeof import("../../src/lib/analyze").analyze;

function mockUpstreams({ history = [accepted], historyStatus = 200, cfStatus = 200, lcStatus = 200 }: {
  history?: unknown[]; historyStatus?: number; cfStatus?: number; lcStatus?: number;
} = {}) {
  fetchMock.mockImplementation(async (input, init) => {
    const url = new URL(String(input));
    if (url.href === "https://leetcode.com/graphql") {
      if (lcStatus !== 200) return new Response(null, { status: lcStatus });
      const { variables } = JSON.parse(String(init?.body));
      if (variables.titleSlug === "tree-path") {
        return Response.json({ data: { question: { topicTags: [{ slug: "binary-tree" }] } } });
      }
      return Response.json({ data: {
        matchedUser: { tagProblemCounts: { advanced: [], intermediate: [],
          fundamental: [{ tagSlug: "binary-tree", problemsSolved: 7 }] } },
        recentAcSubmissionList: [{ id: "1", titleSlug: "tree-path", timestamp: String(solveTime) }],
      } });
    }
    if (url.origin === "https://codeforces.com") {
      if (cfStatus !== 200) return new Response(null, { status: cfStatus });
      const ok = (result: unknown) => Response.json({ status: "OK", result });
      switch (url.pathname) {
        case "/api/user.info": return ok([{ handle: "coder" }]);
        case "/api/user.status": return historyStatus === 200 ? ok(history) : new Response(null, { status: historyStatus });
        case "/api/problemset.problems": return ok({ problems: catalog });
      }
    }
    throw new Error(`Unexpected fetch URL ${url}`);
  });
}

beforeEach(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(asOf));
  vi.resetModules();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  ({ analyze } = await import("../../src/lib/analyze"));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

async function run(handles: { cfHandle?: string; lcHandle?: string }) {
  const pending = analyze({ ...handles, asOf: new Date().toISOString() });
  await vi.runAllTimersAsync();
  return pending;
}

function expectFreshPlan(result: AnalysisResult) {
  expect(result.status).toBe("ready");
  // Four eligible picks remain after excluding the solve, duplicate and excess math candidate.
  expect(result.items).toHaveLength(4);
  const keys = result.items.map(item => item.problem.key);
  expect(keys).not.toContain('[1,"A"]');
  expect(new Set(keys).size).toBe(keys.length);
  const topics = result.items.map(item => item.primaryTopic);
  for (const topic of new Set(topics)) {
    expect(topics.filter(pick => pick === topic).length).toBeLessThanOrEqual(2);
  }
}

function expectCfProgress(result: AnalysisResult) {
  expect(result.stats.find(row => row.topic === "math")).toMatchObject({
    cfSolved: 1, cfJudged: 1, lastSolveDay: "2024-02-29", nextReviewDay: "2024-03-01",
  });
}

function expectLcProgress(result: AnalysisResult) {
  expect(result.stats.find(row => row.topic === "trees")).toMatchObject({
    lcSolved: 7, lastSolveDay: "2024-02-29", nextReviewDay: "2024-03-01",
  });
}

test.each([false, true])("builds a fresh CF plan with LeetCode configured = %s", async includeLc => {
  mockUpstreams();
  const result = await run({ cfHandle: "coder", lcHandle: includeLc ? "learner" : undefined });
  expect(result.sources).toMatchObject({ cf: { status: "ok" }, lc: { status: includeLc ? "ok" : "notConfigured" } });
  expectCfProgress(result);
  if (includeLc) expectLcProgress(result);
  expectFreshPlan(result);
});

test("LC alone returns progress from counts and enriched recent activity", async () => {
  mockUpstreams();
  const result = await run({ lcHandle: "learner" });
  expect(result).toMatchObject({
    status: "progressOnly", items: [], sources: { cf: { status: "notConfigured" }, lc: { status: "ok" } },
  });
  expectLcProgress(result);
});

test("a complete empty CF history produces starter practice", async () => {
  mockUpstreams({ history: [] });
  const result = await run({ cfHandle: "coder" });
  expect(result).toMatchObject({ status: "ready", sources: { cf: { status: "ok" } } });
  expect(result.stats.every(row => row.cfSolved === 0 && row.nextReviewDay === null)).toBe(true);
  expect(result.scores.every(row => row.confidence === "low")).toBe(true);
  expect(result.items[0]).toMatchObject({ primaryTopic: "math", problem: { key: '[1,"A"]' }, reason: expect.stringContaining("starter practice") });
});

test("CF exhausts both retries for each throttled request and preserves LC progress", async () => {
  mockUpstreams({ cfStatus: 429 });
  const result = await run({ cfHandle: "coder", lcHandle: "learner" });
  const paths = fetchMock.mock.calls.map(([url]) => new URL(String(url)).pathname);
  for (const path of ["/api/user.info", "/api/problemset.problems"]) {
    expect(paths.filter(request => request === path)).toHaveLength(3);
  }
  expect(result).toMatchObject({ status: "progressOnly", items: [], sources: {
    cf: { status: "unavailable", issues: expect.arrayContaining([{ scope: "profile", code: "rateLimited" }]) },
    lc: { status: "ok" },
  } });
  expectLcProgress(result);
});

test("LC throttling preserves the fresh CF plan", async () => {
  mockUpstreams({ lcStatus: 429 });
  const result = await run({ cfHandle: "coder", lcHandle: "learner" });
  expect(result.sources.lc).toMatchObject({ status: "unavailable", issues: [{ scope: "profile", code: "rateLimited" }] });
  expectFreshPlan(result);
});

test("a failed refresh after expiry keeps cached progress and suppresses the plan", async () => {
  mockUpstreams();
  const fresh = await run({ cfHandle: "coder" });
  expectFreshPlan(fresh);
  await vi.advanceTimersByTimeAsync(USER_SNAPSHOT_TTL_MS);
  mockUpstreams({ historyStatus: 503 });
  const stale = await run({ cfHandle: "coder" });
  expect(stale).toMatchObject({ status: "progressOnly", items: [], sources: { cf: {
    status: "partial", fetchedAt: fresh.sources.cf.fetchedAt,
    issues: expect.arrayContaining([{ scope: "history", code: "upstream" }, expect.objectContaining({ scope: "history", code: "stale" })]),
  } } });
  expectCfProgress(stale);
});

test("one malformed CF row disables planning while retaining the valid solve", async () => {
  mockUpstreams({ history: [accepted, null] });
  const result = await run({ cfHandle: "coder" });
  expect(result).toMatchObject({ status: "progressOnly", items: [], sources: {
    cf: { status: "partial", issues: [{ scope: "history", code: "incomplete" }] },
  } });
  expectCfProgress(result);
});
