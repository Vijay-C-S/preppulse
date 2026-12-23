import { expect, test } from "vitest";
import { reviewSchedule } from "../../src/lib/core/reviews";
import { TOPICS, type Submission } from "../../src/lib/types";

const now = "2027-02-01T00:00:00Z";

function submission(day: string, overrides: Partial<Submission> = {}): Submission {
  return {
    source: "cf", id: day, problemKey: "cf:1:A", submittedAt: day + "T12:00:00Z",
    topics: ["dp"], outcome: "accepted", ...overrides,
  };
}

test("reconstructs the architecture example and keeps each due date through missing days", () => {
  const submissions = [
    submission("2026-12-01"), submission("2026-12-02"), submission("2026-12-05"),
    submission("2026-12-08", { outcome: "failed" }),
  ];
  const dueDates = submissions.map((_, i) => reviewSchedule({ submissions: submissions.slice(0, i + 1), now }).dp);
  expect(dueDates).toEqual(["2026-12-02", "2026-12-05", "2026-12-12", "2026-12-09"]);
});

test("an LC acceptance wins over a CF failure for their shared topic in either input order", () => {
  const first = submission("2026-12-01");
  const accept = submission("2026-12-02", { source: "lc" });
  const fail = submission("2026-12-02", { outcome: "failed", topics: ["dp", "graphs"] });
  for (const submissions of [[first, fail, accept], [accept, fail, first]]) {
    expect(reviewSchedule({ submissions, now })).toMatchObject({ dp: "2026-12-05", graphs: "2026-12-03" });
  }
});

test("several accepts on a due day advance the interval once", () => {
  const submissions = [
    submission("2026-12-01"), submission("2026-12-02"),
    submission("2026-12-02", { id: "later", submittedAt: "2026-12-02T21:00:00Z" }),
  ];
  expect(reviewSchedule({ submissions, now }).dp).toBe("2026-12-05");
});

test("an early solve preserves the due date and a late solve anchors the next interval to its own day", () => {
  const submissions = [submission("2026-12-01"), submission("2026-12-02"), submission("2026-12-04")];
  expect(reviewSchedule({ submissions, now }).dp).toBe("2026-12-05");
  expect(reviewSchedule({ submissions: [...submissions, submission("2026-12-07")], now }).dp).toBe("2026-12-14");
});

test("the next success after a failure restarts at one day", () => {
  const submissions = [
    submission("2026-12-01"), submission("2026-12-02"),
    submission("2026-12-04", { outcome: "failed" }), submission("2026-12-05"),
  ];
  expect(reviewSchedule({ submissions, now }).dp).toBe("2026-12-06");
  expect(reviewSchedule({ submissions: [...submissions, submission("2026-12-06")], now }).dp).toBe("2026-12-09");
});

test("on-time successes keep a 14-day interval after reaching the cap", () => {
  const submissions = ["2026-12-01", "2026-12-02", "2026-12-05", "2026-12-12", "2026-12-26", "2027-01-09"]
    .map(day => submission(day));
  expect(reviewSchedule({ submissions, now }).dp).toBe("2027-01-23");
});

test("includes events at the cutoff and drops later events before combining daily outcomes", () => {
  const cutoff = "2026-12-02T12:00:00Z";
  const submissions = [
    submission("2026-12-01"), submission("2026-12-02", { outcome: "failed" }),
    submission("2026-12-02", { submittedAt: "2026-12-02T12:00:00.001Z" }), submission("2026-12-03"),
  ];
  expect(reviewSchedule({ submissions, now: cutoff }).dp).toBe("2026-12-03");
});

test("orders unsorted events by UTC day across midnight", () => {
  const submissions = [
    submission("2026-12-02", { submittedAt: "2026-12-02T00:01:00Z" }),
    submission("2026-12-01", { submittedAt: "2026-12-01T23:59:00Z" }),
  ];
  expect(reviewSchedule({ submissions, now }).dp).toBe("2026-12-05");
});

test.each([
  ["2024-02-29T00:30:00+01:00", "2024-02-29"],
  ["2024-02-29T23:59:59Z", "2024-03-01"],
  ["2026-12-31T19:00:00-04:00", "2027-01-01"],
])("schedules the next UTC day after %s", (submittedAt, due) => {
  expect(reviewSchedule({ submissions: [submission("fixture", { submittedAt })], now: submittedAt }).dp).toBe(due);
});

test("attributes a solve to every tagged topic and leaves unobserved topics null", () => {
  const submissions = [
    submission("2026-12-01", { source: "lc", topics: ["trees", "math"] }),
    submission("2026-12-02", { topics: ["math"] }),
    submission("2026-12-03", { outcome: "unclassified", topics: ["math", "dp"] }),
    submission("2026-12-04", { source: "lc", outcome: "failed", topics: ["math", "graphs"] }),
  ];
  expect(reviewSchedule({ submissions, now })).toMatchObject({
    trees: "2026-12-02", math: "2026-12-05", dp: null, graphs: null, geometry: null,
  });
});

test("empty input returns all 14 topics with null due dates", () => {
  const schedule = reviewSchedule({ submissions: [], now });
  expect(Object.keys(schedule)).toHaveLength(14);
  expect(schedule).toEqual(Object.fromEntries(TOPICS.map(topic => [topic, null])));
});
