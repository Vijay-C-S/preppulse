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
const question = (...slugs: string[]) => Response.json({
  data: { question: { topicTags: slugs.map((slug) => ({ slug })) } },
});

const requestedSlugs = () => fetchMock.mock.calls.map(([, init]) =>
  JSON.parse(String(init?.body)).variables.titleSlug,
).filter(Boolean);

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
  fetchMock.mockResolvedValueOnce(success([recent, { titleSlug: "valid-anagram", timestamp: recent.timestamp }]))
    .mockResolvedValueOnce(question())
    .mockResolvedValueOnce(question());

  expect(await fetchLeetCodeProfile(" Lee215 ")).toEqual({
    status: "ok",
    fetchedAt: new Date(startTime).toISOString(),
    data: {
      topicCounts: { graph: 3, "hash-table": 5, array: 12 },
      recentSubmissions: [accepted, { ...accepted, id: `valid-anagram:${recent.timestamp}`, problemKey: "valid-anagram" }],
    },
  });
  expect(fetchMock).toHaveBeenNthCalledWith(1, "https://leetcode.com/graphql", expect.objectContaining({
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
  { field: "matchedUser", scope: "topicCounts", code: "incomplete", data: { recentSubmissions: [accepted] } },
  {
    field: "recentAcSubmissionList", scope: "recent", code: "upstream",
    data: { topicCounts: { graph: 3, "hash-table": 5, array: 12 } },
  },
])("keeps the other field when $field has a GraphQL error", async ({ field, scope, code, data }) => {
  fetchMock.mockResolvedValueOnce(Response.json({
    data: { matchedUser, recentAcSubmissionList: field === "matchedUser" ? [recent] : null },
    errors: [{ message: "Field failed", path: [field] }],
  }));
  if (field === "matchedUser") fetchMock.mockResolvedValueOnce(question());

  expect(await fetchLeetCodeProfile("lee215")).toEqual({
    status: "partial",
    data,
    fetchedAt: new Date(startTime).toISOString(),
    issues: [{ scope, code }],
  });
});

test.each([
  null,
  { tagSlug: " ", problemsSolved: 1 },
  { tagSlug: "graph", problemsSolved: "1" },
  { tagSlug: "graph", problemsSolved: -1 },
  { tagSlug: "graph", problemsSolved: 1.5 },
])("omits all counts when one topic row is malformed (%j)", async (row) => {
  fetchMock.mockResolvedValueOnce(Response.json({
    data: {
      matchedUser: {
        tagProblemCounts: {
          ...matchedUser.tagProblemCounts,
          fundamental: [...matchedUser.tagProblemCounts.fundamental, row],
        },
      },
      recentAcSubmissionList: [recent],
    },
  })).mockResolvedValueOnce(question("array"));

  expect(await fetchLeetCodeProfile("lee215")).toEqual({
    status: "partial",
    data: { recentSubmissions: [{ ...accepted, topics: ["implementation"] }] },
    fetchedAt: new Date(startTime).toISOString(),
    issues: [{ scope: "topicCounts", code: "incomplete" }],
  });
});

test("classifies an explicit unknown handle even with a stale snapshot available", async () => {
  fetchMock.mockResolvedValueOnce(success([])).mockResolvedValueOnce(Response.json({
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
  fetchMock.mockResolvedValueOnce(success([]));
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
  fetchMock.mockResolvedValueOnce(success([]));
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
  ])).mockResolvedValueOnce(question());
  expect(await fetchLeetCodeProfile("lee215")).toMatchObject({ status: "ok", data: { recentSubmissions: [accepted] } });
});

test("preserves counts when recent activity is an object instead of a list", async () => {
  fetchMock.mockResolvedValueOnce(Response.json({ data: { matchedUser, recentAcSubmissionList: recent } }));
  expect(await fetchLeetCodeProfile("lee215")).toEqual({
    status: "partial",
    fetchedAt: new Date(startTime).toISOString(),
    data: { topicCounts: { graph: 3, "hash-table": 5, array: 12 } },
    issues: [{ scope: "recent", code: "hiddenOrMissing" }],
  });
});

test("coalesces concurrent calls and caches by normalized handle", async () => {
  fetchMock.mockResolvedValueOnce(success()).mockResolvedValueOnce(question("array"));
  const first = fetchLeetCodeProfile(" Lee215 ");
  const second = fetchLeetCodeProfile("lee215");
  const snapshot = await first;
  expect(await second).toEqual(snapshot);
  vi.setSystemTime(startTime + USER_SNAPSHOT_TTL_MS - 1);
  expect(await fetchLeetCodeProfile("LEE215")).toEqual(snapshot);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test("fills only missing fields from the last good snapshot until its maximum age", async () => {
  fetchMock.mockResolvedValueOnce(success()).mockResolvedValueOnce(question("array")).mockResolvedValueOnce(Response.json({
    data: { matchedUser, recentAcSubmissionList: [] },
    errors: [{ message: "Field failed", path: ["matchedUser", "tagProblemCounts"] }],
  })).mockRejectedValue(new Error("Network failed"));
  const snapshot = await fetchLeetCodeProfile("lee215");
  vi.setSystemTime(startTime + USER_SNAPSHOT_TTL_MS);
  expect(await fetchLeetCodeProfile("lee215")).toEqual({
    status: "partial",
    data: { topicCounts: snapshot.data?.topicCounts, recentSubmissions: [] },
    fetchedAt: new Date(startTime).toISOString(),
    issues: [
      { scope: "topicCounts", code: "incomplete" },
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

test("maps multiple tags and aliases, drops unmapped tags, and looks up duplicate slugs once", async () => {
  fetchMock.mockResolvedValueOnce(success([recent, { ...recent, id: "43" }]))
    .mockResolvedValueOnce(question("array", "simulation", "hash-table", "unknown-tag"));

  expect(await fetchLeetCodeProfile("lee215")).toMatchObject({
    status: "ok",
    data: {
      recentSubmissions: [
        { ...accepted, topics: ["implementation", "data-structures"] },
        { ...accepted, id: "43", topics: ["implementation", "data-structures"] },
      ],
    },
  });
  expect(requestedSlugs()).toEqual(["two-sum"]);
  const { query, variables } = JSON.parse(String(fetchMock.mock.calls[1][1]?.body));
  expect(variables).toEqual({ titleSlug: "two-sum" });
  expect(query).toContain("question(titleSlug: $titleSlug)");
  expect(query).toContain("topicTags { slug }");
});

test("reuses question topics across profile refreshes until seven days have elapsed", async () => {
  fetchMock.mockResolvedValueOnce(success()).mockResolvedValueOnce(question("array"));
  await fetchLeetCodeProfile("lee215");

  const sevenDaysMs = 7 * 24 * 60 * 60 * 1_000;
  vi.setSystemTime(startTime + sevenDaysMs - 1);
  fetchMock.mockResolvedValueOnce(success());
  expect(await fetchLeetCodeProfile("lee215")).toMatchObject({
    status: "ok", data: { recentSubmissions: [{ ...accepted, topics: ["implementation"] }] },
  });
  expect(requestedSlugs()).toEqual(["two-sum"]);

  vi.setSystemTime(startTime + sevenDaysMs);
  fetchMock.mockResolvedValueOnce(question("hash-table"));
  expect(await fetchLeetCodeProfile("lee215")).toMatchObject({
    status: "ok", data: { recentSubmissions: [{ ...accepted, topics: ["data-structures"] }] },
  });
  expect(requestedSlugs()).toEqual(["two-sum", "two-sum"]);
});

test.each([
  ["HTTP error", () => new Response(null, { status: 503 })],
  ["invalid JSON", () => new Response("<html>Request failed</html>")],
  ["null question", () => Response.json({ data: { question: null } })],
  ["malformed tag", () => Response.json({ data: { question: { topicTags: [{ slug: 42 }] } } })],
] as const)("keeps the other activity and retries after a tag lookup returns %s", async (_name, failure) => {
  const other = { ...recent, id: "43", titleSlug: "valid-anagram" };
  const taggedOther = { ...accepted, id: "43", problemKey: "valid-anagram", topics: ["strings"] };
  const topicCounts = { graph: 3, "hash-table": 5, array: 12 };
  const fetchedAt = new Date(startTime).toISOString();
  fetchMock.mockResolvedValueOnce(success([recent, other]))
    .mockResolvedValueOnce(failure())
    .mockResolvedValueOnce(question("string"))
    .mockResolvedValueOnce(question("array"));

  expect(await fetchLeetCodeProfile("lee215")).toEqual({
    status: "partial",
    fetchedAt,
    data: { topicCounts, recentSubmissions: [accepted, taggedOther] },
    issues: [{ scope: "tags", code: "upstream" }],
  });
  expect(await fetchLeetCodeProfile("lee215")).toEqual({
    status: "ok",
    fetchedAt,
    data: { topicCounts, recentSubmissions: [{ ...accepted, topics: ["implementation"] }, taggedOther] },
  });
  expect(requestedSlugs()).toEqual(["two-sum", "valid-anagram", "two-sum"]);
  expect(fetchMock).toHaveBeenCalledTimes(4);
});

test("uses the shared cooldown for tag requests and reports one tags issue", async () => {
  const other = { ...recent, id: "43", titleSlug: "valid-anagram" };
  fetchMock.mockResolvedValueOnce(success([recent, other]))
    .mockResolvedValueOnce(new Response(null, { status: 429, headers: { "Retry-After": "30" } }));

  const blocked = await fetchLeetCodeProfile("lee215");
  expect(blocked).toMatchObject({
    status: "partial",
    data: { recentSubmissions: [accepted, { ...accepted, id: "43", problemKey: "valid-anagram" }] },
    issues: [{ scope: "tags", code: "rateLimited", retryAt: "2026-12-05T00:00:30.000Z" }],
  });
  expect(await fetchLeetCodeProfile("lee215")).toEqual(blocked);
  expect((await fetchLeetCodeProfile("other-user")).status).toBe("unavailable");
  expect(requestedSlugs()).toEqual(["two-sum"]);
  expect(fetchMock).toHaveBeenCalledTimes(2);

  vi.setSystemTime(startTime + 30_000);
  fetchMock.mockResolvedValueOnce(question("array")).mockResolvedValueOnce(question("string"));
  expect((await fetchLeetCodeProfile("lee215")).status).toBe("ok");
  expect(requestedSlugs()).toEqual(["two-sum", "two-sum", "valid-anagram"]);
});

test("keeps completed tags cached when the remaining batch times out", async () => {
  const other = { ...recent, id: "43", titleSlug: "other" };
  fetchMock.mockResolvedValueOnce(success([recent, other]))
    .mockImplementationOnce(() => new Promise(resolve => setTimeout(() => resolve(question("array")), 6_000)))
    .mockImplementationOnce((_input, init) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => reject(init.signal?.reason), { once: true });
    }));
  const result = fetchLeetCodeProfile("lee215");
  await vi.advanceTimersByTimeAsync(8_000);

  expect(await result).toMatchObject({
    status: "partial",
    data: { recentSubmissions: [
      { ...accepted, topics: ["implementation"] }, { ...accepted, id: "43", problemKey: "other" },
    ] },
    issues: [{ scope: "tags", code: "timeout" }],
  });
  fetchMock.mockResolvedValueOnce(question("math"));
  expect((await fetchLeetCodeProfile("lee215")).status).toBe("ok");
  expect(requestedSlugs()).toEqual(["two-sum", "other", "other"]);
});

test("caps enrichment at twenty distinct slugs even for an oversized recent list", async () => {
  const rows = Array.from({ length: 21 }, (_, i) => ({ ...recent, id: String(i), titleSlug: `q-${i}` }));
  fetchMock.mockResolvedValueOnce(success([rows[0], ...rows])).mockImplementation(async () => question("math"));
  const result = await fetchLeetCodeProfile("lee215");
  expect(requestedSlugs()).toEqual(rows.slice(0, 20).map(row => row.titleSlug));
  expect(result.data?.recentSubmissions).toHaveLength(22);
  expect(result.data?.recentSubmissions?.at(-1)?.topics).toEqual([]);
});
