import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  CF_CATALOG_MAX_AGE_MS,
  CF_CATALOG_TTL_MS,
  createSourceCache,
  LC_PROBLEM_TOPICS_TTL_MS,
  USER_SNAPSHOT_MAX_AGE_MS,
  USER_SNAPSHOT_TTL_MS,
} from "../../src/lib/sources/cache";

const DAY_MS = 86_400_000;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(0);
});

afterEach(() => vi.useRealTimers());

test.each([
  ["user snapshot", USER_SNAPSHOT_TTL_MS, 900_000],
  ["CF catalog", CF_CATALOG_TTL_MS, DAY_MS],
  ["LC problem topics", LC_PROBLEM_TOPICS_TTL_MS, 7 * DAY_MS],
])("refreshes the %s at its TTL boundary", async (key, ttlMs, expectedTtlMs) => {
  const cache = createSourceCache(Date.now);
  const refresh = vi.fn().mockResolvedValueOnce("first").mockResolvedValueOnce("second");

  expect(await cache.getOrRefresh(key, ttlMs, refresh)).toBe("first");
  vi.advanceTimersByTime(expectedTtlMs - 1);
  expect(await cache.getOrRefresh(key, ttlMs, refresh)).toBe("first");
  expect(refresh).toHaveBeenCalledTimes(1);

  vi.advanceTimersByTime(1);
  expect(await cache.getOrRefresh(key, ttlMs, refresh)).toBe("second");
  expect(refresh).toHaveBeenCalledTimes(2);
});

test("coalesces concurrent misses by key and starts the TTL upon success", async () => {
  const cache = createSourceCache(Date.now);
  const refresh = vi.fn(() => new Promise<string>((resolve) => {
    setTimeout(() => resolve("snapshot"), 250);
  }));
  const first = cache.getOrRefresh("cf:alice:v1", 100, refresh);
  const second = cache.getOrRefresh("cf:alice:v1", 100, refresh);
  const third = cache.getOrRefresh("cf:alice:v1", 100, refresh);

  expect(await cache.getOrRefresh("cf:bob:v1", 100, async () => "other")).toBe("other");
  expect(refresh).toHaveBeenCalledTimes(1);
  expect(first).toBe(second);
  expect(first).toBe(third);

  await vi.advanceTimersByTimeAsync(250);
  expect(await Promise.all([first, second, third])).toEqual(["snapshot", "snapshot", "snapshot"]);
  expect(cache.getLastGood("cf:alice:v1")).toEqual({ value: "snapshot", ageMs: 0 });
  expect(await cache.getOrRefresh("cf:alice:v1", 100, refresh)).toBe("snapshot");
  expect(refresh).toHaveBeenCalledTimes(1);
});

test("clears a failed miss so it can be retried", async () => {
  const cache = createSourceCache(Date.now);
  const failure = new Error("upstream failure");
  const refresh = vi.fn<() => Promise<string>>()
    .mockImplementationOnce(() => { throw failure; })
    .mockResolvedValueOnce("recovered");

  const first = cache.getOrRefresh("snapshot", USER_SNAPSHOT_TTL_MS, refresh);
  const second = cache.getOrRefresh("snapshot", USER_SNAPSHOT_TTL_MS, refresh);
  expect(first).toBe(second);
  await expect(first).rejects.toBe(failure);
  expect(cache.getLastGood("snapshot")).toBeUndefined();

  await expect(cache.getOrRefresh("snapshot", USER_SNAPSHOT_TTL_MS, refresh)).resolves.toBe("recovered");
  expect(refresh).toHaveBeenCalledTimes(2);
});

test.each([
  ["snapshot", USER_SNAPSHOT_TTL_MS, USER_SNAPSHOT_MAX_AGE_MS, DAY_MS],
  ["catalog", CF_CATALOG_TTL_MS, CF_CATALOG_MAX_AGE_MS, 7 * DAY_MS],
])("retains the last good %s and its total age after a failed refresh", async (key, ttlMs, maxAgeMs, expectedAgeMs) => {
  const cache = createSourceCache(Date.now);
  const failure = new Error("upstream failure");
  await cache.getOrRefresh(key, ttlMs, async () => "last good");

  vi.advanceTimersByTime(expectedAgeMs);
  const pending = cache.getOrRefresh(key, ttlMs, async () => { throw failure; });
  expect(cache.getLastGood(key)).toEqual({ value: "last good", ageMs: maxAgeMs });
  await expect(pending).rejects.toBe(failure);

  vi.advanceTimersByTime(1);
  expect(cache.getLastGood(key)).toEqual({ value: "last good", ageMs: maxAgeMs + 1 });
  await expect(cache.getOrRefresh(key, ttlMs, async () => "new value")).resolves.toBe("new value");
  expect(cache.getLastGood(key)).toEqual({ value: "new value", ageMs: 0 });
});
