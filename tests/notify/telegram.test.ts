import { describe, expect, it, vi } from "vitest";
import type { AnalysisResult } from "../../src/lib/analyze";
import { formatDigest, sendTelegram } from "../../src/lib/notify/telegram";

const item: AnalysisResult["items"][number] = {
  problem: {
    key: "cf:123:A",
    name: "Practice problem",
    rating: 800,
    url: "https://codeforces.com/problemset/problem/123/A",
    topics: ["math"],
  },
  primaryTopic: "math",
  reason: "Math is due today.",
};

const ready: AnalysisResult = {
  asOf: "2026-12-22T07:00:00.000Z",
  planDay: "2026-12-22",
  status: "ready",
  explanation: "Practice three problems.",
  scores: [],
  stats: [],
  items: [item, item, item],
  sources: {
    cf: { status: "ok", fetchedAt: "2026-12-22T07:00:00.000Z", issues: [] },
    lc: { status: "notConfigured", fetchedAt: null, issues: [] },
  },
};

describe("formatDigest", () => {
  it.each(["ready", "short"] as const)("lists the %s plan with ratings, links and reasons", status => {
    const items = status === "ready" ? ready.items : [item];
    const explanation = "Only one unsolved problem fits.";
    expect(formatDigest({ ...ready, status, items, explanation }).split("\n")).toEqual([
      "PrepPulse daily plan · 2026-12-22",
      ...(status === "short" ? [explanation] : []),
      ...items.map((_, index) =>
        `${index + 1}. Practice problem (800) ${item.problem.url} — Math is due today.`,
      ),
      "Codeforces: ok",
    ]);
  });

  it("explains a short plan with zero problems", () => {
    const explanation = "No unsolved problems fit.";
    expect(formatDigest({ ...ready, status: "short", items: [], explanation }).split("\n")).toEqual([
      "PrepPulse daily plan · 2026-12-22",
      explanation,
      "Codeforces: ok",
    ]);
  });

  it("fits a long short-plan explanation alongside problem links and the footer", () => {
    const explanation = "Only one problem fits. " + "🧩".repeat(4096);
    const items = [{ ...item, reason: "Practice math. ".repeat(4096) }];
    const digest = formatDigest({ ...ready, status: "short", items, explanation });
    expect(digest.length).toBeLessThan(4096);
    expect(digest.split("\n")[1]).toMatch(/^Only one problem fits\..*…$/u);
    expect(digest.split("\n")[2]).toContain(item.problem.url);
    expect(digest.endsWith("Codeforces: ok")).toBe(true);
  });

  it("explains progress-only plans and lists issues for configured sources", () => {
    const result: AnalysisResult = {
      ...ready,
      status: "progressOnly",
      explanation: "A complete Codeforces history is required.",
      items: [],
      sources: {
        cf: { status: "partial", fetchedAt: ready.asOf, issues: [{ scope: "history", code: "incomplete" }] },
        lc: { status: "unavailable", fetchedAt: null, issues: [{ scope: "profile", code: "timeout" }] },
      },
    };
    expect(formatDigest(result).split("\n")).toEqual([
      "PrepPulse daily plan · 2026-12-22",
      result.explanation,
      "Codeforces: partial (incomplete)",
      "LeetCode: unavailable (timeout)",
    ]);
  });

  it("keeps long problem text under the limit while preserving every link and the footer", () => {
    const items = Array.from({ length: 5 }, () => ({
      ...item,
      problem: { ...item.problem, name: "🧩".repeat(4096) },
      reason: "Practice math. ".repeat(4096),
    }));
    const digest = formatDigest({ ...ready, items });
    expect(digest.length).toBeLessThan(4096);
    expect(digest.split("\n").slice(1, 6).every(line => line.includes(item.problem.url))).toBe(true);
    expect(digest.endsWith("Codeforces: ok")).toBe(true);
  });

  it("limits long progress-only explanations", () => {
    const digest = formatDigest({ ...ready, status: "progressOnly", items: [], explanation: "x".repeat(5000) });
    expect(digest.length).toBeLessThan(4096);
    expect(digest.endsWith("Codeforces: ok")).toBe(true);
  });
});

const message = { token: "test-bot-token", chatId: "test-chat-id", text: "Daily plan" };

describe("sendTelegram", () => {
  it("posts one plain-text message with a ten-second timeout", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    try {
      const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ ok: true }));
      await expect(sendTelegram(message, fetchImpl)).resolves.toBe("accepted");
      expect(fetchImpl).toHaveBeenCalledOnce();
      expect(fetchImpl).toHaveBeenCalledWith(
        `https://api.telegram.org/bot${message.token}/sendMessage`,
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: message.chatId, text: message.text }),
          signal: expect.any(AbortSignal),
        }),
      );
      expect(timeout).toHaveBeenCalledWith(10_000);
    } finally {
      timeout.mockRestore();
    }
  });

  it.each([
    [200, JSON.stringify({ ok: false, description: message.token }), "rejected"],
    [429, JSON.stringify({ ok: true }), "rejected"],
    [500, JSON.stringify({ ok: false }), "rejected"],
    [500, message.chatId, "unconfirmed"],
    [502, JSON.stringify({ ok: true }), "unconfirmed"],
    [503, JSON.stringify({}), "unconfirmed"],
    [200, `${message.token} ${message.chatId}`, "unconfirmed"],
    [201, JSON.stringify({ ok: true }), "unconfirmed"],
  ])("classifies HTTP %s with body %s as %s", async (status, body, expected) => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response(body, { status }));
    await expect(sendTelegram(message, fetchImpl)).resolves.toBe(expected);
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it.each(["TimeoutError", "TypeError"])("redacts %s failures and sends only once", async name => {
    const fetchImpl = vi.fn<typeof fetch>().mockRejectedValue(
      new DOMException(`${message.token} ${message.chatId}`, name),
    );
    await expect(sendTelegram(message, fetchImpl)).resolves.toBe("unconfirmed");
    expect(fetchImpl).toHaveBeenCalledOnce();
  });
});
