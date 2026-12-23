import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  CodeforcesThrottleError,
  createCodeforcesLimiter,
  scheduleCodeforcesRequest,
} from "../../src/lib/sources/codeforces-limiter";

const startTime = Date.parse("2026-12-05T00:00:00Z");
const elapsed = () => Date.now() - startTime;
const sleep = (delayMs: number) => new Promise<void>((resolve) => setTimeout(resolve, delayMs));

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(startTime);
});

afterEach(() => vi.useRealTimers());

test("serializes concurrent calls and spaces starts on the shared queue", async () => {
  const starts: number[] = [];
  const requests = [3_000, 500, 100, 0].map((duration) => scheduleCodeforcesRequest(async () => {
    starts.push(elapsed());
    await sleep(duration);
    return duration;
  }));

  await vi.advanceTimersByTimeAsync(2_999);
  expect(starts).toEqual([0]);

  await vi.runAllTimersAsync();
  expect(starts).toEqual([0, 3_000, 5_000, 7_000]);
  expect(await Promise.all(requests)).toEqual([3_000, 500, 100, 0]);
});

test("applies cooldown to pending requests and puts retries at the back of the queue", async () => {
  const schedule = createCodeforcesLimiter({ now: Date.now, sleep });
  const firstStarts: number[] = [];
  const pendingStarts: number[] = [];
  const first = schedule(async () => {
    firstStarts.push(elapsed());
    if (firstStarts.length === 1) {
      await sleep(500);
      throw new CodeforcesThrottleError();
    }
    return "retried";
  });
  const pending = schedule(async () => {
    pendingStarts.push(elapsed());
    return "pending";
  });

  await vi.runAllTimersAsync();
  expect(pendingStarts).toEqual([2_500]);
  expect(firstStarts).toEqual([0, 4_500]);
  expect(await Promise.all([first, pending])).toEqual(["retried", "pending"]);
});

test.each([
  ["20", 20_000],
  [new Date(startTime + 10_000).toUTCString(), 10_000],
  ["0", 2_000],
  ["-1", 2_000],
])("honors Retry-After %s while enforcing start spacing", async (retryAfter, delayMs) => {
  const schedule = createCodeforcesLimiter({ now: Date.now, sleep });
  const starts: number[] = [];
  const request = schedule(async () => {
    starts.push(elapsed());
    if (starts.length === 1) {
      throw new CodeforcesThrottleError(retryAfter);
    }
    return "retried";
  });

  await vi.runAllTimersAsync();
  expect(starts).toEqual([0, delayMs]);
  await expect(request).resolves.toBe("retried");
});

test("counts backoff across retries against one deadline and resets it after success", async () => {
  const schedule = createCodeforcesLimiter({ now: Date.now, sleep, maxRetries: 8 });
  const starts: number[] = [];
  const request = expect(schedule(async () => {
    starts.push(elapsed());
    throw new CodeforcesThrottleError();
  })).rejects.toMatchObject({ retryAt: new Date(startTime + 30_000).toISOString() });

  await vi.runAllTimersAsync();
  await request;
  expect(starts).toEqual([0, 2_000, 6_000, 14_000]);
  expect(elapsed()).toBe(14_000);
  const duringCooldown = schedule(async () => elapsed());
  await vi.runAllTimersAsync();
  expect(await duringCooldown).toBe(30_000);

  const nextStarts: number[] = [];
  const next = schedule(async () => {
    nextStarts.push(elapsed());
    if (nextStarts.length === 1) {
      throw new CodeforcesThrottleError();
    }
  });

  await vi.runAllTimersAsync();
  await next;
  expect(nextStarts).toEqual([32_000, 34_000]);
});

test("expires queued work even while the preceding request is still running", async () => {
  const schedule = createCodeforcesLimiter();
  const busy = schedule(() => sleep(25_000));
  const queued = vi.fn();
  const expired = expect(schedule(queued)).rejects.toMatchObject({
    retryAt: new Date(startTime + 20_000).toISOString(),
  });
  await vi.advanceTimersByTimeAsync(20_000);
  await expired;
  await vi.runAllTimersAsync();
  await busy;
  expect(queued).not.toHaveBeenCalled();
});

test("stops retrying at the retry limit and preserves the final cooldown", async () => {
  const schedule = createCodeforcesLimiter({ now: Date.now, sleep });
  const failure = new CodeforcesThrottleError();
  const throttled = vi.fn().mockRejectedValue(failure);
  const result = expect(schedule(throttled)).rejects.toBe(failure);

  await vi.runAllTimersAsync();
  await result;
  expect(throttled).toHaveBeenCalledTimes(3);

  const next = schedule(async () => elapsed());
  await vi.runAllTimersAsync();
  await expect(next).resolves.toBe(14_000);
});

test("propagates ordinary errors without retrying or blocking subsequent calls", async () => {
  const schedule = createCodeforcesLimiter({ now: Date.now, sleep });
  const failure = new Error("upstream failure");
  const request = vi.fn().mockRejectedValue(failure);
  const failed = expect(schedule(request)).rejects.toBe(failure);
  const next = schedule(async () => elapsed());

  await vi.runAllTimersAsync();
  await failed;
  expect(request).toHaveBeenCalledTimes(1);
  await expect(next).resolves.toBe(2_000);
});
