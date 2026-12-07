import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { USER_SNAPSHOT_MAX_AGE_MS, USER_SNAPSHOT_TTL_MS } from "../../src/lib/sources/cache";

const startTime = Date.parse("2026-12-05T00:00:00Z");
const fetchMock = vi.fn<typeof fetch>();
let fetchLeetCodeProfile: typeof import("../../src/lib/sources/leetcode").fetchLeetCodeProfile;

const matchedUser = {
  tagProblemCounts: {
    advanced: [{ tagSlug: "graph", problemsSolved: 3 }],
    intermediate: [{ tagSlug: "hash-table", problemsSolved: 5 }],
    fundamental: [{ tagSlug: "array", problemsSolved: 12 }],
  },
};
const recent = { id: "42", titleSlug: "two-sum", timestamp: "1796428800" };
const accepted = {
  source: "lc",
  outcome: "accepted",
  topics: [],
  problemKey: "two-sum",
  id: "42",
  submittedAt: "2026-12-05T00:00:00.000Z",
};
const success = (rows: unknown[] = [recent]) => Response.json({
  data: { matchedUser, recentAcSubmissionList: rows },
});

beforeEach(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(startTime);
  vi.resetModules();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  ({ fetchLeetCodeProfile } = await import("../../src/lib/sources/leetcode"));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test("fetches both fields in one POST and merges all three tag groups", async () => {
  fetchMock.mockResolvedValueOnce(success([recent, { titleSlug: "valid-anagram", timestamp: recent.timestamp }]));

  expect(await fetchLeetCodeProfile(" Lee215 ")).toEqual({
    status: "ok",
    fetchedAt: new Date(startTime).toISOString(),
    data: {
      topicCounts: { graph: 3, "hash-table": 5, array: 12 },
      recentSubmissions: [accepted, { ...accepted, id: `valid-anagram:${recent.timestamp}`, problemKey: "valid-anagram" }],
    },
  });
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith("https://leetcode.com/graphql", expect.objectContaining({
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: expect.any(AbortSignal),
  }));
  const { query, variables } = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
  expect(variables).toEqual({ username: "Lee215", limit: 20 });
  expect(query).toContain("matchedUser(username: $username)");
  expect(query).toContain("tagProblemCounts");
  expect(query).toContain("recentAcSubmissionList(username: $username, limit: $limit)");
});

test.each([
  { field: "matchedUser", scope: "topicCounts", data: { recentSubmissions: [accepted] } },
  { field: "recentAcSubmissionList", scope: "recent", data: { topicCounts: { graph: 3, "hash-table": 5, array: 12 } } },
])("keeps the other field when $field has a GraphQL error", async ({ field, scope, data }) => {
  fetchMock.mockResolvedValueOnce(Response.json({
    data: { matchedUser, recentAcSubmissionList: [recent], [field]: null },
    errors: [{ message: "Field failed", path: [field] }],
  }));

  expect(await fetchLeetCodeProfile("lee215")).toEqual({
    status: "partial",
    data,
    fetchedAt: new Date(startTime).toISOString(),
    issues: [{ scope, code: "upstream" }],
  });
});

test("classifies an explicit unknown handle even with a stale snapshot available", async () => {
  fetchMock.mockResolvedValueOnce(success()).mockResolvedValueOnce(Response.json({
    data: { matchedUser: null, recentAcSubmissionList: [] },
    errors: [{ message: "That user does not exist.", path: ["matchedUser"] }],
  }));
  await fetchLeetCodeProfile("lee215");
  vi.setSystemTime(startTime + USER_SNAPSHOT_TTL_MS);

  expect(await fetchLeetCodeProfile("lee215")).toEqual({
    status: "unavailable",
    data: null,
    issues: [{ scope: "profile", code: "unknownHandle" }],
  });
});

test.each(["30", "Sat, 05 Dec 2026 00:00:30 GMT"])("honors Retry-After %s", async (header) => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 429, headers: { "Retry-After": header } }));
  const expected = {
    status: "unavailable",
    data: null,
    issues: [{ scope: "profile", code: "rateLimited", retryAt: "2026-12-05T00:00:30.000Z" }],
  };
  expect(await fetchLeetCodeProfile("lee215")).toEqual(expected);
  expect(await fetchLeetCodeProfile("other-user")).toEqual(expected);
  expect(fetchMock).toHaveBeenCalledTimes(1);

  vi.setSystemTime(startTime + 30_000);
  fetchMock.mockResolvedValueOnce(success());
  expect((await fetchLeetCodeProfile("lee215")).status).toBe("ok");
});

test("backs off after a 429 without Retry-After", async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 429 }));
  const expected = {
    status: "unavailable",
    data: null,
    issues: [{ scope: "profile", code: "rateLimited" }],
  };
  expect(await fetchLeetCodeProfile("lee215")).toEqual(expected);
  expect(await fetchLeetCodeProfile("lee215")).toEqual(expected);
  expect(fetchMock).toHaveBeenCalledTimes(1);

  vi.setSystemTime(startTime + 2_000);
  fetchMock.mockResolvedValueOnce(success());
  expect((await fetchLeetCodeProfile("lee215")).status).toBe("ok");
});

test("aborts the request after ten seconds", async () => {
  fetchMock.mockImplementationOnce((_input, init) => new Promise((_resolve, reject) => {
    init?.signal?.addEventListener("abort", () => reject(init.signal?.reason), { once: true });
  }));
  const result = fetchLeetCodeProfile("lee215");
  await vi.advanceTimersByTimeAsync(9_999);
  expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(false);
  await vi.advanceTimersByTimeAsync(1);

  expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
  expect(await result).toEqual({
    status: "unavailable",
    data: null,
    issues: [{ scope: "profile", code: "timeout" }],
  });
});

test.each([200, 403, 503])("classifies an HTML response (HTTP %i) as upstream", async (status) => {
  fetchMock.mockResolvedValueOnce(new Response("<html>Request failed</html>", { status }));
  expect(await fetchLeetCodeProfile("lee215")).toEqual({
    status: "unavailable",
    data: null,
    issues: [{ scope: "profile", code: "upstream" }],
  });
});

test("accepts an empty recent list", async () => {
  fetchMock.mockResolvedValueOnce(success([]));
  expect(await fetchLeetCodeProfile("lee215")).toMatchObject({ status: "ok", data: { recentSubmissions: [] } });
});

test("classifies a missing field without an explicit error as hidden or missing", async () => {
  fetchMock.mockResolvedValueOnce(Response.json({ data: { matchedUser: null, recentAcSubmissionList: [] } }));
  expect(await fetchLeetCodeProfile("lee215")).toMatchObject({
    status: "partial",
    data: { recentSubmissions: [] },
    issues: [{ scope: "topicCounts", code: "hiddenOrMissing" }],
  });
});

test("skips malformed recent rows", async () => {
  fetchMock.mockResolvedValueOnce(success([
    null,
    { ...recent, titleSlug: " " },
    { ...recent, timestamp: Number(recent.timestamp) },
    { ...recent, timestamp: "2e9" },
    { ...recent, timestamp: "999999999999999999999" },
    { ...recent, id: {} },
    { ...recent, id: 42 },
  ]));
  expect(await fetchLeetCodeProfile("lee215")).toMatchObject({ status: "ok", data: { recentSubmissions: [accepted] } });
});

test("coalesces concurrent calls and caches by normalized handle", async () => {
  fetchMock.mockResolvedValueOnce(success());
  const first = fetchLeetCodeProfile(" Lee215 ");
  const second = fetchLeetCodeProfile("lee215");
  const snapshot = await first;
  expect(await second).toEqual(snapshot);
  vi.setSystemTime(startTime + USER_SNAPSHOT_TTL_MS - 1);
  expect(await fetchLeetCodeProfile("LEE215")).toEqual(snapshot);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("fills only missing fields from the last good snapshot until its maximum age", async () => {
  fetchMock.mockResolvedValueOnce(success()).mockResolvedValueOnce(Response.json({
    data: { matchedUser: null, recentAcSubmissionList: [] },
    errors: [{ message: "Field failed", path: ["matchedUser", "tagProblemCounts"] }],
  })).mockRejectedValue(new Error("Network failed"));
  const snapshot = await fetchLeetCodeProfile("lee215");
  vi.setSystemTime(startTime + USER_SNAPSHOT_TTL_MS);
  expect(await fetchLeetCodeProfile("lee215")).toEqual({
    status: "partial",
    data: { topicCounts: snapshot.data?.topicCounts, recentSubmissions: [] },
    fetchedAt: new Date(startTime).toISOString(),
    issues: [
      { scope: "topicCounts", code: "upstream" },
      { scope: "topicCounts", code: "stale", ageMs: USER_SNAPSHOT_TTL_MS },
    ],
  });

  vi.setSystemTime(startTime + USER_SNAPSHOT_MAX_AGE_MS);
  expect(await fetchLeetCodeProfile("lee215")).toEqual({
    ...snapshot,
    status: "partial",
    issues: [
      { scope: "profile", code: "upstream" },
      { scope: "topicCounts", code: "stale", ageMs: USER_SNAPSHOT_MAX_AGE_MS },
      { scope: "recent", code: "stale", ageMs: USER_SNAPSHOT_MAX_AGE_MS },
    ],
  });

  vi.setSystemTime(startTime + USER_SNAPSHOT_MAX_AGE_MS + 1);
  expect(await fetchLeetCodeProfile("lee215")).toEqual({
    status: "unavailable",
    data: null,
    issues: [{ scope: "profile", code: "upstream" }],
  });
});
