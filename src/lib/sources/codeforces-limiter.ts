const MIN_START_INTERVAL_MS = 2_000;
const INITIAL_BACKOFF_MS = 2_000;
const MAX_BACKOFF_MS = 60_000;
const MAX_WAIT_MS = 20_000;

export class CodeforcesThrottleError extends Error {
  retryAt?: string;

  constructor(readonly retryAfter: string | null = null) {
    super("Codeforces request was throttled");
    this.name = "CodeforcesThrottleError";
  }
}

function retryAfterMs(header: string | null, now: number): number | undefined {
  const value = header?.trim() ?? "";
  if (/^\d+$/.test(value)) {
    const delayMs = Number(value) * 1_000;
    return Number.isFinite(new Date(now + delayMs).getTime()) ? delayMs : undefined;
  }

  // HTTP dates begin with a weekday. Date.parse also accepts invalid delta-seconds as dates.
  if (/^[a-z]{3}/i.test(value)) {
    const date = Date.parse(value);
    if (Number.isFinite(date)) {
      return Math.max(0, date - now);
    }
  }
}

type LimiterOptions = {
  now?: () => number;
  sleep?: (delayMs: number) => Promise<void>;
  maxRetries?: number;
};

export function createCodeforcesLimiter({
  now = () => Date.now(),
  sleep = (delayMs) => new Promise((resolve) => setTimeout(resolve, delayMs)),
  maxRetries = 2,
}: LimiterOptions = {}) {
  let tail = Promise.resolve();
  let nextStartAt = Number.NEGATIVE_INFINITY;
  let backoffMs = INITIAL_BACKOFF_MS;

  function limited(): CodeforcesThrottleError {
    const error = new CodeforcesThrottleError();
    error.retryAt = new Date(Math.max(nextStartAt, now())).toISOString();
    return error;
  }

  function enqueue<T>(request: () => Promise<T>, deadline: number): Promise<T> {
    if (nextStartAt > deadline || now() > deadline) return Promise.reject(limited());

    let expired = false;
    let queueTimer: ReturnType<typeof setTimeout>;
    const queueTimeout = new Promise<never>((_, reject) => {
      queueTimer = setTimeout(() => {
        expired = true;
        reject(limited());
      }, deadline - now());
    });
    const attempt = tail.then(async () => {
      clearTimeout(queueTimer);
      if (expired || nextStartAt > deadline) throw limited();
      let delayMs = nextStartAt - now();
      while (delayMs > 0) {
        await sleep(delayMs);
        delayMs = nextStartAt - now();
      }

      if (now() > deadline) throw limited();
      nextStartAt = now() + MIN_START_INTERVAL_MS;
      try {
        const result = await request();
        backoffMs = INITIAL_BACKOFF_MS;
        return result;
      } catch (error) {
        if (error instanceof CodeforcesThrottleError) {
          const throttledAt = now();
          const cooldownMs = retryAfterMs(error.retryAfter, throttledAt) ?? backoffMs;
          nextStartAt = Math.max(nextStartAt, throttledAt + cooldownMs);
          error.retryAt = new Date(nextStartAt).toISOString();
          backoffMs = Math.min(backoffMs * 2, MAX_BACKOFF_MS);
        }
        throw error;
      }
    });

    tail = attempt.then(() => undefined, () => undefined);
    return Promise.race([attempt, queueTimeout]);
  }

  return async function schedule<T>(request: () => Promise<T>): Promise<T> {
    const deadline = now() + MAX_WAIT_MS;
    for (let retries = 0; ; retries += 1) {
      try {
        return await enqueue(request, deadline);
      } catch (error) {
        if (!(error instanceof CodeforcesThrottleError) || retries >= maxRetries ||
          now() >= deadline || nextStartAt > deadline) {
          throw error;
        }
      }
    }
  };
}

export const scheduleCodeforcesRequest = createCodeforcesLimiter();
