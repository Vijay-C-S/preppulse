import { describe, expect, it, vi } from "vitest";
import { analyze } from "../src/lib/analyze";
import { TOPICS, type CandidateProblem, type Submission } from "../src/lib/types";

const asOf = "2026-12-14T00:00:00.000Z";
const fetchedAt = "2026-12-14T00:01:00.000Z";
const input = { cfHandle: " cf-user ", lcHandle: " lc-user ", asOf };

const catalog: CandidateProblem[] = TOPICS.slice(0, 5).map((topic, index) => ({
  key: JSON.stringify([100, String.fromCharCode(65 + index)]),
  name: topic,
  url: `https://codeforces.com/contest/100/problem/${String.fromCharCode(65 + index)}`,
  rating: 1000,
  topics: [topic],
}));
const cfSolve: Submission = {
  source: "cf",
  id: "1",
  problemKey: catalog[0].key,
  submittedAt: "2026-12-12T12:00:00.000Z",
  outcome: "accepted",
  topics: ["implementation", "math"],
};
const cfFail: Submission = { ...cfSolve, id: "2", outcome: "failed" };
const lcSolve: Submission = {
  source: "lc",
  id: "1",
  problemKey: "two-sum",
  submittedAt: "2026-12-13T14:00:00.000Z",
  outcome: "accepted",
  topics: ["implementation"],
};

function fakeAdapters(
  cfSubmissions: Submission[] = [cfSolve, cfFail],
  lcSubmissions: Submission[] = [lcSolve],
) {
  const user = {
    profile: { handle: "cf-user", rating: 1000 },
    history: {
      complete: true,
      submissions: cfSubmissions,
      acceptedProblemKeys: new Set(cfSubmissions.filter(row => row.outcome === "accepted").map(row => row.problemKey)),
    },
  };
  const deps: Parameters<typeof analyze>[1] = {
    fetchCodeforcesUser: async () => ({ status: "ok", data: user, fetchedAt }),
    fetchCodeforcesCatalog: async () => ({ status: "ok", data: { problems: catalog }, fetchedAt }),
    fetchLeetCodeProfile: async () => ({
      status: "ok",
      data: { topicCounts: { array: 4, simulation: 3 }, recentSubmissions: lcSubmissions },
      fetchedAt,
    }),
  };
  return { deps, user };
}

describe("analyze", () => {
  it("combines both sources into ordered topic stats and a ready plan", async () => {
    const { deps } = fakeAdapters();
    const fetchUser = vi.spyOn(deps, "fetchCodeforcesUser");
    const fetchProfile = vi.spyOn(deps, "fetchLeetCodeProfile");
    const result = await analyze(input, deps);

    expect(fetchUser).toHaveBeenCalledWith("cf-user");
    expect(fetchProfile).toHaveBeenCalledWith("lc-user");
    expect(result.status).toBe("ready");
    expect(result.asOf).toBe(asOf);
    expect(result.items.map(item => item.problem.key)).toEqual(expect.arrayContaining(catalog.slice(1).map(row => row.key)));
    expect(result.items).toHaveLength(4);
    expect(result.stats.map(row => row.topic)).toEqual(TOPICS);
    expect(result.stats[0]).toEqual({
      topic: "implementation", cfSolved: 1, lcSolved: 4, cfJudged: 2, cfFailed: 1,
      lastSolveDay: "2026-12-13", nextReviewDay: "2026-12-16",
    });
    expect(result.scores[0].failure).toBe(0.5);
    expect(result.sources).toEqual({
      cf: { status: "ok", fetchedAt, issues: [] },
      lc: { status: "ok", fetchedAt, issues: [] },
    });
  });

  it("returns LeetCode progress and asks for Codeforces history when Codeforces is unavailable", async () => {
    const { deps } = fakeAdapters();
    const issue = { scope: "profile", code: "unknownHandle" } as const;
    vi.spyOn(deps, "fetchCodeforcesUser").mockResolvedValue({ status: "unavailable", data: null, issues: [issue] });
    const result = await analyze(input, deps);

    expect(result.sources.cf).toEqual({ status: "unavailable", fetchedAt: null, issues: [issue] });
    expect(result.stats[0]).toMatchObject({ cfSolved: null, lcSolved: 4 });
    expect(result.status).toBe("progressOnly");
    expect(result.explanation).toMatch(/Codeforces handle with accessible history/);
  });

  it("plans from Codeforces when LeetCode is unavailable", async () => {
    const { deps } = fakeAdapters();
    vi.spyOn(deps, "fetchLeetCodeProfile").mockResolvedValue({
      status: "unavailable", data: null, issues: [{ scope: "profile", code: "privateProfile" }],
    });
    const result = await analyze(input, deps);

    expect(result.sources.lc.status).toBe("unavailable");
    expect(result.status).toBe("ready");
    expect(result.stats[0]).toMatchObject({ cfSolved: 1, lcSolved: null, lastSolveDay: "2026-12-12" });
  });

  it("returns LeetCode-only progress without fetching either Codeforces adapter", async () => {
    const { deps } = fakeAdapters();
    const fetchUser = vi.spyOn(deps, "fetchCodeforcesUser");
    const fetchCatalog = vi.spyOn(deps, "fetchCodeforcesCatalog");
    const result = await analyze({ ...input, cfHandle: "  " }, deps);

    expect(fetchUser).not.toHaveBeenCalled();
    expect(fetchCatalog).not.toHaveBeenCalled();
    expect(result.sources.cf).toEqual({ status: "notConfigured", fetchedAt: null, issues: [] });
    expect(result.stats[0]).toMatchObject({ cfSolved: null, lcSolved: 4, lastSolveDay: "2026-12-13" });
    expect(result.status).toBe("progressOnly");
  });

  it.each([false, true])("uses LeetCode recency with incomplete counts and stale fallback %s", async (stale) => {
    const { deps } = fakeAdapters();
    vi.spyOn(deps, "fetchLeetCodeProfile").mockResolvedValue({
      status: "partial",
      data: { recentSubmissions: [lcSolve], ...(stale ? { topicCounts: { array: 4 } } : {}) },
      fetchedAt,
      issues: [
        { scope: "topicCounts", code: "incomplete" },
        ...(stale ? [{ scope: "topicCounts", code: "stale" } as const] : []),
      ],
    });
    const result = await analyze({ lcHandle: input.lcHandle, asOf }, deps);

    expect(result.stats[0]).toMatchObject({
      lcSolved: stale ? 4 : null, lastSolveDay: "2026-12-13", nextReviewDay: "2026-12-14",
    });
    expect(result.scores[0]).toMatchObject({ deficit: stale ? 0 : null, recency: 1 / 14 });
    if (!stale) expect(result.stats.every(stat => stat.lcSolved === null)).toBe(true);
  });

  it("shows stale Codeforces history counts and returns progress only", async () => {
    const { deps, user } = fakeAdapters();
    const issue = { scope: "history", code: "stale" } as const;
    vi.spyOn(deps, "fetchCodeforcesUser").mockResolvedValue({ status: "partial", data: user, fetchedAt, issues: [issue] });
    const result = await analyze(input, deps);

    expect(result.sources.cf).toEqual({ status: "partial", fetchedAt, issues: [issue] });
    expect(result.stats[0].cfSolved).toBe(1);
    expect(result.status).toBe("progressOnly");
    expect(result.explanation).toMatch(/fresh Codeforces history/);
  });

  it("uses a stale catalog for planning and includes the catalog issue", async () => {
    const { deps } = fakeAdapters();
    const issue = { scope: "catalog", code: "stale" } as const;
    vi.spyOn(deps, "fetchCodeforcesCatalog").mockResolvedValue({
      status: "partial", data: { problems: catalog }, fetchedAt: "2026-12-11T00:00:00.000Z", issues: [issue],
    });
    const result = await analyze(input, deps);

    expect(result.sources.cf).toEqual({ status: "partial", fetchedAt, issues: [issue] });
    expect(result.status).toBe("ready");
  });

  it("isolates a thrown adapter error and starts all requests before any resolve", async () => {
    const { deps } = fakeAdapters();
    const snapshot = await deps.fetchCodeforcesCatalog();
    const { promise, resolve } = Promise.withResolvers<typeof snapshot>();
    const fetchCatalog = vi.spyOn(deps, "fetchCodeforcesCatalog").mockReturnValue(promise);
    const fetchProfile = vi.spyOn(deps, "fetchLeetCodeProfile");
    vi.spyOn(deps, "fetchCodeforcesUser").mockImplementation(() => { throw new Error("adapter broke"); });
    const pending = analyze(input, deps);

    expect(fetchCatalog).toHaveBeenCalledOnce();
    expect(fetchProfile).toHaveBeenCalledOnce();
    resolve(snapshot);
    const result = await pending;
    expect(result.sources.cf).toEqual({
      status: "unavailable", fetchedAt: null, issues: [{ scope: "profile", code: "upstream" }],
    });
    expect(result.stats[0].lcSolved).toBe(4);
    expect(result.status).toBe("progressOnly");
  });

  it("rejects when neither handle is configured", async () => {
    await expect(analyze({ lcHandle: " ", asOf }, fakeAdapters().deps)).rejects.toThrow(/at least one/);
  });

  it("deduplicates attempts by platform and ID before computing counts and confidence", async () => {
    const lcExtra = { ...lcSolve, id: "3", outcome: "failed" } as const;
    const unclassified = { ...cfFail, id: "4", outcome: "unclassified" } as const;
    const cfUntagged = { ...cfFail, id: "5", topics: [] };
    const cfSubmissions = [cfSolve, cfFail, cfFail, unclassified, cfUntagged];
    const lcSubmissions = [lcSolve, lcSolve, lcExtra];
    const result = await analyze(input, fakeAdapters(cfSubmissions, lcSubmissions).deps);

    expect(result.stats[0]).toMatchObject({ cfSolved: 1, cfJudged: 2, cfFailed: 1, lastSolveDay: "2026-12-13" });
    expect(result.scores[0].confidence).toBe("low");
    const fifth = { ...lcSolve, id: "2" };
    const withFifth = await analyze(input, fakeAdapters(cfSubmissions, [...lcSubmissions, fifth]).deps);
    expect(withFifth.scores[0].confidence).toBe("normal");
  });

  it("ignores events after asOf in progress, reviews and candidate exclusion", async () => {
    const futureCf: Submission = {
      ...cfSolve, id: "6", problemKey: catalog[1].key, topics: ["math"],
      submittedAt: "2026-12-14T00:00:00.001Z",
    };
    const futureLc = { ...lcSolve, id: "6", submittedAt: futureCf.submittedAt };
    const { deps } = fakeAdapters([futureCf], [futureLc]);
    const result = await analyze(input, deps);

    expect(result.stats[0]).toMatchObject({ lcSolved: 4, lastSolveDay: null, nextReviewDay: null });
    expect(result.stats[1]).toMatchObject({ cfSolved: 0, cfJudged: 0, lastSolveDay: null, nextReviewDay: null });
    expect(result.items.some(item => item.problem.key === futureCf.problemKey)).toBe(true);
  });

  it("changes planDay at UTC midnight and includes a submission at the cutoff", async () => {
    const { deps } = fakeAdapters([], [{ ...lcSolve, submittedAt: asOf }]);
    const before = await analyze({ ...input, asOf: "2026-12-14T05:29:59.999+05:30" }, deps);
    const midnight = await analyze({ ...input, asOf: "2026-12-14T05:30:00.000+05:30" }, deps);

    expect(before.planDay).toBe("2026-12-13");
    expect(before.stats[0].lastSolveDay).toBeNull();
    expect(midnight.planDay).toBe("2026-12-14");
    expect(midnight.stats[0]).toMatchObject({ lastSolveDay: "2026-12-14", nextReviewDay: "2026-12-15" });
  });

  it("returns the same result for the same inputs and snapshots", async () => {
    const { deps } = fakeAdapters();
    const first = await analyze(input, deps);
    expect(await analyze(input, deps)).toEqual(first);
  });
});
