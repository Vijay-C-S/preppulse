import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "../../src/app/api/analyze/route";
import { analyze, type AnalysisResult } from "../../src/lib/analyze";

vi.mock("../../src/lib/analyze", () => ({ analyze: vi.fn() }));

const analyzeMock = vi.mocked(analyze);
const result: AnalysisResult = {
  asOf: "2026-12-16T12:00:00.000Z",
  planDay: "2026-12-16",
  stats: [],
  scores: [],
  items: [],
  status: "progressOnly",
  explanation: "Progress is available.",
  sources: {
    cf: { status: "unavailable", fetchedAt: null, issues: [{ scope: "profile", code: "upstream" }] },
    lc: { status: "ok", fetchedAt: "2026-12-16T12:00:00.000Z", issues: [] },
  },
};

function post(body: string) {
  return POST(new Request("http://localhost/api/analyze", { method: "POST", body }));
}

describe("POST /api/analyze", () => {
  beforeEach(() => {
    analyzeMock.mockReset();
    analyzeMock.mockResolvedValue(result);
  });

  it("returns the analysis and calls analyze once with trimmed handles and an ISO instant", async () => {
    const response = await post(JSON.stringify({ cfHandle: " cf.User ", lcHandle: " lc-user_1 " }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(result);
    expect(analyzeMock).toHaveBeenCalledTimes(1);
    const [input] = analyzeMock.mock.calls[0];
    expect(input).toEqual({
      cfHandle: "cf.User",
      lcHandle: "lc-user_1",
      asOf: expect.any(String),
    });
    expect(new Date(input.asOf).toISOString()).toBe(input.asOf);
  });

  it.each([{}, { cfHandle: "  " }])("accepts LeetCode alone with %j", async (otherHandles) => {
    const response = await post(JSON.stringify({ ...otherHandles, lcHandle: " lc-user " }));

    expect(response.status).toBe(200);
    expect(analyzeMock.mock.calls).toEqual([[{ lcHandle: "lc-user", asOf: expect.any(String) }]]);
  });

  it.each([
    ["whitespace-only handles", JSON.stringify({ cfHandle: " ", lcHandle: "\t" })],
    ["missing handles", "{}"],
    ["invalid JSON", "{"],
    ["null", "null"],
    ["an array", "[]"],
    ["a primitive", '"user"'],
    ["a non-string Codeforces handle", JSON.stringify({ cfHandle: 123, lcHandle: "valid" })],
    ["a null LeetCode handle", JSON.stringify({ cfHandle: "valid", lcHandle: null })],
    ["invalid characters", JSON.stringify({ cfHandle: "a/b" })],
    ["a long handle", JSON.stringify({ lcHandle: "a".repeat(65) })],
  ])("returns 400 for %s", async (_label, body) => {
    const response = await post(body);

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: expect.any(String) });
    expect(analyzeMock).not.toHaveBeenCalled();
  });

  it("returns a generic 502 when analyze throws", async () => {
    analyzeMock.mockRejectedValue(new Error("Internal details"));
    const response = await post(JSON.stringify({ cfHandle: "cf-user" }));

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "Analysis failed. Please try again." });
  });
});
