import { TOPICS, type Submission, type Topic } from "../types";

const DAY_MS = 86_400_000;
const INTERVALS = [1, 3, 7, 14] as const;
type DailyOutcome = "accepted" | "failed";

function nextReviewDay(days: ReadonlyMap<number, DailyOutcome>): string | null {
  let due: number | null = null;
  let nextIntervalIndex = 0;
  for (const [day, outcome] of [...days].sort(([a], [b]) => a - b)) {
    if (outcome === "failed") {
      due = day + 1;
      nextIntervalIndex = 0;
    } else if (due === null || day >= due) {
      due = day + INTERVALS[nextIntervalIndex];
      nextIntervalIndex = Math.min(nextIntervalIndex + 1, INTERVALS.length - 1);
    }
  }
  return due === null ? null : new Date(due * DAY_MS).toISOString().slice(0, 10);
}

export function reviewSchedule({ submissions, now }: {
  submissions: readonly Submission[];
  now: string;
}): Record<Topic, string | null> {
  const cutoff = Date.parse(now);
  const daysByTopic = new Map(TOPICS.map(topic => [topic, new Map<number, DailyOutcome>()] as const));
  for (const { source, submittedAt, outcome, topics } of submissions) {
    if (outcome === "unclassified" || (source === "lc" && outcome === "failed")) continue;
    const instant = Date.parse(submittedAt);
    if (instant > cutoff) continue;

    const day = Math.floor(instant / DAY_MS);
    for (const topic of topics) {
      const days = daysByTopic.get(topic)!;
      if (outcome === "accepted" || !days.has(day)) days.set(day, outcome);
    }
  }

  return Object.fromEntries(
    Array.from(daysByTopic, ([topic, days]) => [topic, nextReviewDay(days)]),
  ) as Record<Topic, string | null>;
}
