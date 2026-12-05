const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

export const USER_SNAPSHOT_TTL_MS = 15 * MINUTE_MS;
export const CF_CATALOG_TTL_MS = DAY_MS;
export const LC_PROBLEM_TOPICS_TTL_MS = 7 * DAY_MS;

export const USER_SNAPSHOT_MAX_AGE_MS = DAY_MS;
export const CF_CATALOG_MAX_AGE_MS = 7 * DAY_MS;

type CacheEntry = {
  value: unknown;
  cachedAt: number;
  ttlMs: number;
};

export function createSourceCache(now: () => number = () => Date.now()) {
  const entries = new Map<string, CacheEntry>();
  const inFlight = new Map<string, Promise<unknown>>();

  // A key identifies one value type and includes the source and schema version.
  function getOrRefresh<T>(key: string, ttlMs: number, refresh: () => Promise<T>): Promise<T> {
    const entry = entries.get(key);
    if (entry && now() - entry.cachedAt < entry.ttlMs) {
      return Promise.resolve(entry.value as T);
    }

    const pending = inFlight.get(key);
    if (pending) {
      return pending as Promise<T>;
    }

    // Register the promise before invoking the loader, including loaders that throw synchronously.
    const refreshed = Promise.resolve()
      .then(refresh)
      .then((value) => {
        entries.set(key, { value, cachedAt: now(), ttlMs });
        return value;
      })
      .finally(() => inFlight.delete(key));

    inFlight.set(key, refreshed);
    return refreshed;
  }

  function getLastGood<T>(key: string): { value: T; ageMs: number } | undefined {
    const entry = entries.get(key);
    if (entry) {
      return { value: entry.value as T, ageMs: Math.max(0, now() - entry.cachedAt) };
    }
  }

  return { getOrRefresh, getLastGood };
}

export const sourceCache = createSourceCache();
