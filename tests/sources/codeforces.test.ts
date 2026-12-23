import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CF_CATALOG_MAX_AGE_MS, CF_CATALOG_TTL_MS, USER_SNAPSHOT_MAX_AGE_MS, USER_SNAPSHOT_TTL_MS } from "../../src/lib/sources/cache";

const startTime = Date.parse("2026-12-05T00:00:00Z");
const fetchMock = vi.fn<typeof fetch>();
let fetchCodeforcesCatalog: typeof import("../../src/lib/sources/codeforces").fetchCodeforcesCatalog;
let fetchCodeforcesUser: typeof import("../../src/lib/sources/codeforces").fetchCodeforcesUser;

const ok = (result: unknown) => Response.json({ status: "OK", result });
const failed = (comment: string, init?: ResponseInit) => Response.json({ status: "FAILED", comment }, init);
const problem = { contestId: 4, index: "A", name: "Watermelon", rating: 800, tags: ["number theory", "math", "*special", "binary search"] };
const catalog = (...problems: unknown[]) => Response.json({ status: "OK", result: { problems } });
const profile = { handle: "Tourist", rating: 3900 };
const accepted = {
  id: 1,
  creationTimeSeconds: 1_795_320_440,
  verdict: "OK",
  problem: { contestId: 4, index: "A" },
};
const acceptedKey = JSON.stringify([4, "A"]);
const replacementKey = JSON.stringify([9, "B"]);

beforeEach(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(startTime);
  vi.resetModules();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  ({ fetchCodeforcesCatalog, fetchCodeforcesUser } = await import("../../src/lib/sources/codeforces"));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

async function finish<T>(result: Promise<T>): Promise<T> {
  await vi.runAllTimersAsync();
  return result;
}

test("coalesces normalized handles and caches an unrated profile with a confirmed empty full history", async () => {
  const unratedProfile = { handle: profile.handle };
  fetchMock.mockResolvedValueOnce(ok([unratedProfile])).mockResolvedValueOnce(ok([]));
  const first = fetchCodeforcesUser(" Tourist ");
  const second = fetchCodeforcesUser("tourist");

  await vi.advanceTimersByTimeAsync(1_999);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const result = await finish(first);
  expect(result).toEqual({
    status: "ok",
    data: {
      profile: unratedProfile,
      history: { complete: true, submissions: [], acceptedProblemKeys: new Set() },
    },
    fetchedAt: new Date(startTime + 2_000).toISOString(),
  });
  expect(await second).toEqual(result);
  await vi.advanceTimersByTimeAsync(USER_SNAPSHOT_TTL_MS - 1);
  expect(await fetchCodeforcesUser("TOURIST")).toEqual(result);
  expect(fetchMock.mock.calls.map(([url]) => String(url))).toEqual([
    "https://codeforces.com/api/user.info?handles=Tourist",
    "https://codeforces.com/api/user.status?handle=Tourist",
  ]);
});

test("preserves accepted keys without tags and normalizes known tags and outcomes", async () => {
  const custom = { problemsetName: "custom", index: "B", tags: [] };
  fetchMock.mockResolvedValueOnce(ok([profile])).mockResolvedValueOnce(ok([
    accepted,
    { ...accepted, id: 2, problem: custom },
    { ...accepted, id: 3 },
    {
      ...accepted,
      id: 4,
      verdict: "WRONG_ANSWER",
      problem: { ...accepted.problem, tags: [" MATH ", "number-theory", "dfs and similar", "*special"] },
    },
    { ...accepted, id: 5, verdict: "FAILED" },
    { ...accepted, id: 6, verdict: "INPUT_PREPARATION_CRASHED" },
  ]));

  const result = await finish(fetchCodeforcesUser("tourist"));
  expect(result.status).toBe("ok");
  expect(result.data?.history?.acceptedProblemKeys).toEqual(new Set([acceptedKey, JSON.stringify(["custom", "B"])]));
  expect(result.data?.history?.submissions[0]).toEqual({
    source: "cf",
    id: "1",
    problemKey: acceptedKey,
    submittedAt: new Date(accepted.creationTimeSeconds * 1_000).toISOString(),
    outcome: "accepted",
    topics: [],
  });
  expect(result.data?.history?.submissions.map(({ outcome, topics }) => [outcome, topics])).toEqual([
    ["accepted", []], ["accepted", []], ["accepted", []],
    ["failed", ["math", "graphs"]], ["unclassified", []], ["unclassified", []],
  ]);
});

test("marks malformed history rows as incomplete and retains usable rows and accepted keys", async () => {
  fetchMock.mockResolvedValueOnce(ok([profile])).mockResolvedValueOnce(ok([
    accepted,
    { ...accepted, id: "invalid", problem: { contestId: 9, index: "B" } },
    null,
  ]));

  const result = await finish(fetchCodeforcesUser("tourist"));
  expect(result).toMatchObject({
    status: "partial",
    data: { profile, history: { complete: false, acceptedProblemKeys: new Set([acceptedKey, replacementKey]) } },
    issues: [{ scope: "history", code: "incomplete" }],
  });
  expect(result.data?.history?.submissions).toHaveLength(1);
});

test("reports an explicit unknown handle from an HTTP error envelope", async () => {
  fetchMock.mockResolvedValueOnce(failed("handles: User with handle missing not found", { status: 400 }));
  expect(await finish(fetchCodeforcesUser("missing"))).toEqual({
    status: "unavailable", data: null, issues: [{ scope: "profile", code: "unknownHandle" }],
  });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("aborts history body reads after ten seconds from the scheduled request start", async () => {
  let signal: AbortSignal | null | undefined;
  fetchMock.mockResolvedValueOnce(ok([profile])).mockImplementationOnce(async (_, init) => {
    signal = init?.signal;
    const response = ok([]);
    response.json = () => new Promise((_, reject) => {
      signal?.addEventListener("abort", () => reject(signal?.reason), { once: true });
    });
    return response;
  });

  const result = fetchCodeforcesUser("tourist");
  await vi.advanceTimersByTimeAsync(11_999);
  expect(signal?.aborted).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  expect(signal?.aborted).toBe(true);
  expect(await result).toEqual({
    status: "partial",
    data: { profile },
    fetchedAt: new Date(startTime + 12_000).toISOString(),
    issues: [{ scope: "history", code: "timeout" }],
  });
});

test.each(["HTTP 429", "FAILED envelope"])("retries throttled history through the limiter for %s", async (failure) => {
  const starts: number[] = [];
  fetchMock.mockResolvedValueOnce(ok([profile])).mockImplementation(async () => {
    starts.push(Date.now() - startTime);
    return failure === "HTTP 429"
      ? new Response(null, { status: 429, headers: { "Retry-After": "3" } })
      : failed("Call limit exceeded");
  });

  expect(await finish(fetchCodeforcesUser("tourist"))).toMatchObject({
    status: "partial", data: { profile }, issues: [{ scope: "history", code: "rateLimited" }],
  });
  expect(starts).toEqual(failure === "HTTP 429" ? [2_000, 5_000, 8_000] : [2_000, 4_000, 8_000]);
});

test.each([USER_SNAPSHOT_MAX_AGE_MS - 1, USER_SNAPSHOT_MAX_AGE_MS, USER_SNAPSHOT_MAX_AGE_MS + 1])(
  "preserves the last complete snapshot after incomplete refreshes up to the age limit (%i ms)",
  async (ageMs) => {
    fetchMock.mockResolvedValueOnce(ok([profile])).mockResolvedValueOnce(ok([accepted]));
    const first = await finish(fetchCodeforcesUser("tourist"));
    expect(first.status).toBe("ok");
    if (first.status !== "ok") throw new Error("Expected a complete initial snapshot");
    const cachedAt = Date.parse(first.fetchedAt);

    const updatedProfile = { ...profile, rating: 4000 };
    const replacement = { ...accepted, problem: { contestId: 9, index: "B" } };
    const queueIncompleteRefresh = () => {
      fetchMock.mockResolvedValueOnce(ok([updatedProfile])).mockResolvedValueOnce(ok([replacement, {}]));
    };
    vi.setSystemTime(cachedAt + USER_SNAPSHOT_TTL_MS);
    queueIncompleteRefresh();
    expect(await finish(fetchCodeforcesUser("tourist"))).toMatchObject({
      status: "partial",
      data: { profile: updatedProfile, history: first.data.history },
      fetchedAt: first.fetchedAt,
      issues: [
        { scope: "history", code: "incomplete" },
        { scope: "history", code: "stale", ageMs: USER_SNAPSHOT_TTL_MS + 2_000 },
      ],
    });

    vi.setSystemTime(cachedAt + ageMs - 2_000);
    queueIncompleteRefresh();
    const result = await finish(fetchCodeforcesUser("tourist"));
    if (ageMs <= USER_SNAPSHOT_MAX_AGE_MS) {
      expect(result).toMatchObject({
        status: "partial",
        data: { profile: updatedProfile, history: first.data.history },
        fetchedAt: first.fetchedAt,
        issues: [{ scope: "history", code: "incomplete" }, { scope: "history", code: "stale", ageMs }],
      });
    } else {
      expect(result).toMatchObject({
        status: "partial",
        data: {
          profile: updatedProfile,
          history: { complete: false, acceptedProblemKeys: new Set([replacementKey]) },
        },
        issues: [{ scope: "history", code: "incomplete" }],
      });
    }

    fetchMock.mockResolvedValueOnce(ok([updatedProfile])).mockResolvedValueOnce(ok([replacement]));
    expect(await finish(fetchCodeforcesUser("tourist"))).toMatchObject({
      status: "ok",
      data: { profile: updatedProfile, history: { complete: true, acceptedProblemKeys: new Set([replacementKey]) } },
    });
  },
);

test("labels both parts of a stale snapshot when the profile refresh fails", async () => {
  fetchMock.mockResolvedValueOnce(ok([profile])).mockResolvedValueOnce(ok([accepted]));
  const first = await finish(fetchCodeforcesUser("tourist"));
  await vi.advanceTimersByTimeAsync(USER_SNAPSHOT_TTL_MS);
  fetchMock.mockResolvedValueOnce(new Response("unavailable", { status: 503 }));

  expect(await finish(fetchCodeforcesUser("tourist"))).toMatchObject({
    status: "partial",
    data: first.data,
    issues: [
      { scope: "profile", code: "upstream" },
      { scope: "profile", code: "stale", ageMs: USER_SNAPSHOT_TTL_MS },
      { scope: "history", code: "stale", ageMs: USER_SNAPSHOT_TTL_MS },
    ],
  });
  expect(fetchMock).toHaveBeenCalledTimes(3);
});

test("maps invalid history responses to upstream and leaves history unknown", async () => {
  fetchMock.mockResolvedValueOnce(ok([profile])).mockResolvedValueOnce(ok(null));
  expect(await finish(fetchCodeforcesUser("tourist"))).toMatchObject({
    status: "partial",
    data: { profile },
    issues: [{ scope: "history", code: "upstream" }],
  });
});

test("shares the catalog across concurrent callers and refreshes at 24 hours", async () => {
  fetchMock.mockResolvedValueOnce(catalog(problem)).mockResolvedValueOnce(catalog({ ...problem, rating: 900 }));
  const [first, second] = await Promise.all([fetchCodeforcesCatalog(), fetchCodeforcesCatalog()]);
  expect(first).toMatchObject({
    status: "ok",
    data: { problems: [{
      key: '[4,"A"]', name: "Watermelon", rating: 800, topics: ["math", "search"],
      url: "https://codeforces.com/problemset/problem/4/A",
    }] },
  });
  expect(second).toEqual(first);
  await vi.advanceTimersByTimeAsync(CF_CATALOG_TTL_MS - 1);
  expect(await fetchCodeforcesCatalog()).toEqual(first);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock).toHaveBeenCalledWith("https://codeforces.com/api/problemset.problems?lang=en", expect.any(Object));

  await vi.advanceTimersByTimeAsync(1);
  const refreshed = await Promise.all([fetchCodeforcesCatalog(), fetchCodeforcesCatalog()]);
  expect(refreshed[0]).toMatchObject({ status: "ok", data: { problems: [{ rating: 900 }] } });
  expect(refreshed[1]).toEqual(refreshed[0]);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test.each([3 * CF_CATALOG_TTL_MS, CF_CATALOG_MAX_AGE_MS])("returns stale catalog data at age %i ms", async (ageMs) => {
  fetchMock.mockResolvedValueOnce(catalog(problem)).mockResolvedValueOnce(new Response(null, { status: 503 }));
  const first = await fetchCodeforcesCatalog();
  await vi.advanceTimersByTimeAsync(ageMs);

  expect(await fetchCodeforcesCatalog()).toEqual({
    ...first,
    status: "partial",
    issues: [{ scope: "catalog", code: "stale", ageMs }],
  });
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test("reports upstream failure after the seven-day stale window", async () => {
  fetchMock.mockResolvedValueOnce(catalog(problem)).mockRejectedValueOnce(new Error("Network failure"));
  await fetchCodeforcesCatalog();
  await vi.advanceTimersByTimeAsync(CF_CATALOG_MAX_AGE_MS + 1);

  expect(await fetchCodeforcesCatalog()).toEqual({
    status: "unavailable", data: null, issues: [{ scope: "catalog", code: "upstream" }],
  });
});

test("a long cooldown keeps the eligible stale catalog and applies to later calls", async () => {
  fetchMock.mockResolvedValueOnce(catalog(problem))
    .mockResolvedValueOnce(new Response(null, { status: 429, headers: { "Retry-After": "600" } }));
  const fresh = await fetchCodeforcesCatalog();
  await vi.advanceTimersByTimeAsync(CF_CATALOG_TTL_MS);
  const retryAt = new Date(Date.now() + 600_000).toISOString();
  expect(await fetchCodeforcesCatalog()).toEqual({
    ...fresh, status: "partial", issues: [
      { scope: "catalog", code: "rateLimited", retryAt },
      { scope: "catalog", code: "stale", ageMs: CF_CATALOG_TTL_MS },
    ],
  });
  await vi.advanceTimersByTimeAsync(60_000);
  expect(await fetchCodeforcesUser("tourist")).toMatchObject({
    status: "unavailable", issues: [{ scope: "profile", code: "rateLimited", retryAt }],
  });
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test("keeps unrated catalog keys for solve matching while returning rated candidates", async () => {
  fetchMock.mockResolvedValueOnce(catalog(problem, { ...problem, index: "B", rating: undefined }));
  expect(await fetchCodeforcesCatalog()).toMatchObject({
    status: "ok", data: { listedKeys: new Set(['[4,"A"]', '[4,"B"]']), problems: [{ key: '[4,"A"]', rating: 800 }] },
  });
});

test("returns an empty catalog when every problem is unrated", async () => {
  fetchMock.mockResolvedValueOnce(catalog({ ...problem, rating: undefined }));
  expect(await fetchCodeforcesCatalog()).toMatchObject({
    status: "ok", data: { problems: [] },
  });
});

test.each([
  ["missing problems array", {}],
  ["all malformed rows", { problems: [null, { ...problem, index: "" }, { ...problem, tags: [42] }] }],
])("reports an unusable catalog for %s", async (_, result) => {
  fetchMock.mockResolvedValueOnce(ok(result));
  expect(await fetchCodeforcesCatalog()).toEqual({
    status: "unavailable", data: null, issues: [{ scope: "catalog", code: "upstream" }],
  });
});
