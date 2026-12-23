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

function mockUpstreams({ history = [accepted], problems = catalog, historyStatus = 200, cfStatus = 200, lcStatus = 200 }: {
  history?: unknown[]; problems?: unknown[]; historyStatus?: number; cfStatus?: number; lcStatus?: number;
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
        case "/api/problemset.problems": return ok({ problems });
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

test.each([[211, 212], [212, 211]])("a Cowboys solve in %i excludes its copy in %i", async (submitted, listed) => {
  const cowboys = { ...problem(submitted, "math"), index: "C", name: "Cowboys" };
  const unrelated = { ...cowboys, contestId: 999 };
  mockUpstreams({
    history: [{ ...accepted, problem: cowboys }],
    problems: [{ ...cowboys, contestId: listed }, unrelated],
  });

  const result = await run({ cfHandle: "coder" });
  expect(result.items.map(item => item.problem.key)).toEqual(['[999,"C"]']);
});

test("a listed unrated solve leaves a same-title neighbour eligible", async () => {
  const easy = { ...problem(505, "math"), name: "Same title", rating: undefined };
  const hard = { ...problem(506, "math"), name: easy.name, index: "E" };
  mockUpstreams({ history: [{ ...accepted, problem: easy }], problems: [easy, hard] });

  const result = await run({ cfHandle: "coder" });
  expect(result.items.map(item => item.problem.key)).toEqual(['[506,"E"]']);
});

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

test("CF retries within the shared cooldown and preserves LC progress", async () => {
  mockUpstreams({ cfStatus: 429 });
  const result = await run({ cfHandle: "coder", lcHandle: "learner" });
  const paths = fetchMock.mock.calls.map(([url]) => new URL(String(url)).pathname);
  expect(paths.filter(request => request === "/api/user.info")).toHaveLength(2);
  expect(paths.filter(request => request === "/api/problemset.problems")).toHaveLength(2);
  expect(result).toMatchObject({ status: "progressOnly", items: [], sources: {
    cf: { status: "unavailable", issues: expect.arrayContaining([expect.objectContaining({ scope: "profile", code: "rateLimited" })]) },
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

test("a ten-minute CF cooldown returns LC progress immediately", async () => {
  mockUpstreams();
  const healthy = fetchMock.getMockImplementation()!;
  const throttled = vi.fn(() => new Response(null, { status: 429, headers: { "Retry-After": "600" } }));
  fetchMock.mockImplementation(async (url, init) =>
    String(url).startsWith("https://codeforces.com/") ? throttled() : healthy(url, init));

  const result = await run({ cfHandle: "coder", lcHandle: "learner" });
  expect(Date.now()).toBe(Date.parse(asOf));
  expect(throttled).toHaveBeenCalledTimes(1);
  const retryAt = new Date(Date.parse(asOf) + 600_000).toISOString();
  expect(result.sources.cf.issues).toEqual([
    { scope: "profile", code: "rateLimited", retryAt },
    { scope: "catalog", code: "rateLimited", retryAt },
  ]);
  expectLcProgress(result);
});

test("twenty hanging LC tag lookups return CF progress within eight seconds", async () => {
  mockUpstreams();
  const healthy = fetchMock.getMockImplementation()!;
  const signals: AbortSignal[] = [];
  fetchMock.mockImplementation(async (url, init) => {
    if (!String(url).includes("leetcode.com")) return healthy(url, init);
    if (JSON.parse(String(init?.body)).variables.titleSlug) {
      const signal = init!.signal!;
      signals.push(signal);
      return new Promise<Response>((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
    }
    const body = await (await healthy(url, init)).json();
    body.data.recentAcSubmissionList = Array.from({ length: 20 }, (_, i) => ({
      id: String(i), titleSlug: `problem-${i}`, timestamp: String(solveTime),
    }));
    return Response.json(body);
  });

  const result = await run({ cfHandle: "coder", lcHandle: "learner" });
  expect(Date.now() - Date.parse(asOf)).toBe(8_000);
  expect(signals).toHaveLength(1);
  expect(signals[0].aborted).toBe(true);
  expectCfProgress(result);
  expectFreshPlan(result);
  expect(result.sources.lc.issues).toEqual([{ scope: "tags", code: "timeout" }]);
  expect(result.stats.find(row => row.topic === "trees")?.lcSolved).toBe(7);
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
