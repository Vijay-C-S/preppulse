import { afterEach, describe, expect, it, vi } from "vitest";
import { runDigest } from "../../scripts/daily-digest";
import type { AnalysisResult } from "../../src/lib/analyze";

const env = {
  CF_HANDLE: "cf-student",
  LC_HANDLE: "lc-student",
  TELEGRAM_BOT_TOKEN: "private-bot-token",
  TELEGRAM_CHAT_ID: "private-chat-id",
};
const asOf = "2026-12-22T23:59:59.999Z";
const result: AnalysisResult = {
  asOf,
  planDay: "2026-12-22",
  status: "progressOnly",
  explanation: "A complete Codeforces history is required.",
  items: [],
  scores: [],
  stats: [],
  sources: {
    cf: { status: "unavailable", fetchedAt: null, issues: [{ scope: "profile", code: "timeout" }] },
    lc: { status: "ok", fetchedAt: asOf, issues: [] },
  },
};

function dependencies() {
  return {
    analyze: vi.fn().mockResolvedValue(result),
    sendTelegram: vi.fn().mockResolvedValue("accepted"),
    now: vi.fn(() => new Date(asOf)),
  };
}

afterEach(() => vi.restoreAllMocks());

describe("runDigest", () => {
  it.each([
    [{ ...env, TELEGRAM_BOT_TOKEN: undefined }, ["TELEGRAM_BOT_TOKEN"]],
    [{ ...env, TELEGRAM_CHAT_ID: " " }, ["TELEGRAM_CHAT_ID"]],
    [{ ...env, CF_HANDLE: undefined, LC_HANDLE: " " }, ["CF_HANDLE", "LC_HANDLE"]],
    [{}, ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID", "CF_HANDLE", "LC_HANDLE"]],
  ] satisfies [Parameters<typeof runDigest>[0], string[]][])("reports missing configuration before doing any work", async (config, names) => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const deps = dependencies();

    await expect(runDigest(config, deps)).resolves.toBe(2);
    expect(deps.analyze).not.toHaveBeenCalled();
    expect(deps.sendTelegram).not.toHaveBeenCalled();
    expect(deps.now).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledOnce();
    const message = error.mock.calls[0][0];
    for (const name of names) expect(message).toContain(name);
    expect(message).not.toContain(env.TELEGRAM_BOT_TOKEN);
    expect(message).not.toContain(env.TELEGRAM_CHAT_ID);
  });

  it.each([
    ["accepted", 0],
    ["rejected", 1],
    ["unconfirmed", 1],
  ])("logs one redacted result for %s delivery and exits %s", async (delivery, code) => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const deps = dependencies();
    deps.sendTelegram.mockResolvedValue(delivery);

    await expect(runDigest(env, deps)).resolves.toBe(code);
    expect(deps.now).toHaveBeenCalledOnce();
    expect(deps.analyze).toHaveBeenCalledExactlyOnceWith({
      cfHandle: env.CF_HANDLE,
      lcHandle: env.LC_HANDLE,
      asOf,
    });
    expect(deps.sendTelegram).toHaveBeenCalledExactlyOnceWith({
      token: env.TELEGRAM_BOT_TOKEN,
      chatId: env.TELEGRAM_CHAT_ID,
      text: expect.stringContaining(result.explanation),
    });
    expect(log).toHaveBeenCalledExactlyOnceWith(
      `planDay=2026-12-22 status=progressOnly items=0 cf=unavailable lc=ok delivery=${delivery}`,
    );
    expect(log.mock.calls[0][0]).not.toContain(env.TELEGRAM_BOT_TOKEN);
    expect(log.mock.calls[0][0]).not.toContain(env.TELEGRAM_CHAT_ID);
  });

  it("accepts a single configured handle", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const deps = dependencies();
    await expect(runDigest({ ...env, CF_HANDLE: undefined }, deps)).resolves.toBe(0);
    expect(deps.analyze).toHaveBeenCalledExactlyOnceWith({ cfHandle: undefined, lcHandle: env.LC_HANDLE, asOf });
  });

  it("redacts unexpected errors from dependencies", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const deps = dependencies();
    deps.sendTelegram.mockRejectedValue(new Error(`${env.TELEGRAM_BOT_TOKEN} ${env.TELEGRAM_CHAT_ID}`));

    await expect(runDigest(env, deps)).resolves.toBe(1);
    expect(error).toHaveBeenCalledExactlyOnceWith("Daily digest failed.");
    expect(deps.sendTelegram).toHaveBeenCalledOnce();
  });
});
