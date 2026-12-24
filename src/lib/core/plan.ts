import { parseKey } from "./codeforces-problems";
import {
  TOPICS, type CandidateProblem, type PlanItem, type PracticePlan, type Topic,
  type TopicStat, type WeaknessScore,
} from "../types";

type PlanInput = {
  planDay: string;
  stats: readonly TopicStat[];
  scores: readonly WeaknessScore[];
  cfRating: number | null;
  cfHistory: { complete: boolean; stale: boolean; acceptedProblemKeys: ReadonlySet<string> } | null;
  catalog: readonly CandidateProblem[] | null;
};

const labels: Record<Topic, string> = {
  implementation: "Implementation", math: "Math", greedy: "Greedy", dp: "DP",
  graphs: "Graphs", trees: "Trees", strings: "Strings", search: "Search", sorting: "Sorting",
  "data-structures": "Data Structures", "two-pointers": "Two Pointers", bitwise: "Bit Manipulation",
  combinatorics: "Combinatorics", geometry: "Geometry",
};
const starterOrder = new Map<Topic, number>([["implementation", 0], ["math", 1], ["sorting", 2]]);

function ordinal(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function medianOrDefault(ratings: number[]) {
  if (!ratings.length) return 800;
  ratings.sort((a, b) => a - b);
  const middle = Math.floor(ratings.length / 2);
  return ratings.length % 2 ? ratings[middle] : Math.round((ratings[middle - 1] + ratings[middle]) / 2);
}

function rankProblems(catalog: readonly CandidateProblem[], accepted: ReadonlySet<string>, rating: number | null) {
  const solved = new Map<string, number>();
  const unsolved = new Map<string, CandidateProblem>();
  for (const problem of catalog) {
    const { key, url, topics } = problem;
    if (accepted.has(key)) {
      // Even accepted problems without mapped topics inform the rating target.
      solved.set(key, Math.min(solved.get(key) ?? problem.rating, problem.rating));
      continue;
    }
    if (!url.trim() || !topics.length) continue;
    const previous = unsolved.get(key);
    // Resolve conflicting copies independently of catalog order.
    if (!previous || compareCopies(problem, previous) < 0) unsolved.set(key, problem);
  }

  const target = rating ?? medianOrDefault([...solved.values()]);
  const candidates = [];
  for (const problem of unsolved.values()) {
    const distance = Math.abs(problem.rating - target);
    if (distance > 400) continue;
    const key = parseKey(problem.key);
    if (key) candidates.push({ problem, distance, ...key });
  }
  candidates.sort((a, b) => a.distance - b.distance || a.problem.rating - b.problem.rating
    || a.contestId - b.contestId || ordinal(a.index, b.index) || ordinal(a.problem.key, b.problem.key));
  return { candidates, target };
}

function compareCopies(a: CandidateProblem, b: CandidateProblem) {
  return a.rating - b.rating || ordinal(a.name, b.name) || ordinal(a.url, b.url)
    || ordinal(a.topics.join(","), b.topics.join(","));
}

type TopicPriority = { topic: Topic; due: string | null; score: number | null };

function rankTopics({ planDay, stats, scores }: PlanInput, cold: boolean) {
  const reviews = new Map(stats.map(row => [row.topic, row.nextReviewDay]));
  const weakness = new Map(scores.map(row => [row.topic, row.score]));
  const topics = TOPICS.map(topic => {
    const review = reviews.get(topic);
    const due = review && review <= planDay ? review : null;
    return { topic, due, score: weakness.get(topic) ?? null, picks: 0 };
  });

  function byWeakness(a: TopicPriority, b: TopicPriority) {
    return (b.score ?? -1) - (a.score ?? -1) || TOPICS.indexOf(a.topic) - TOPICS.indexOf(b.topic);
  }

  topics.sort((a, b) => {
    if (a.due && b.due && a.due !== b.due) return ordinal(a.due, b.due);
    if (a.due !== b.due) return a.due ? -1 : 1;
    if (!cold) return byWeakness(a, b);
    return (starterOrder.get(a.topic) ?? starterOrder.size) - (starterOrder.get(b.topic) ?? starterOrder.size)
      || ordinal(a.topic, b.topic);
  });
  if (cold) return topics;

  const firstReviews = topics.slice(0, 3).filter(row => row.due);
  return [...firstReviews, ...topics.slice(firstReviews.length).sort(byWeakness)];
}

function timeSinceSolve(planDay: string, lastSolveDay: string): string {
  const days = (Date.parse(planDay) - Date.parse(lastSolveDay)) / 86_400_000;
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 14) return `${days} days ago`;
  if (days < 60) return `${Math.floor(days / 7)} weeks ago`;
  return `${Math.floor(days / 30)} months ago`;
}

function reason(
  { topic, due, score }: TopicPriority, stat: TopicStat | undefined, planDay: string,
  cold: boolean, rating: number, target: number,
) {
  const ratings = `rated ${rating} (target ${target}).`;
  const label = labels[topic];
  if (due) {
    const article = topic === "implementation" ? "an" : "a";
    const review = stat?.lastSolveDay
      ? `You last solved ${article} ${label} problem ${timeSinceSolve(planDay, stat.lastSolveDay)}, so the topic is due for review.`
      : `The ${label} topic is due for another try.`;
    return `${review} This ${cold ? "starter practice problem" : "one"} is ${ratings}`;
  }
  if (cold) return `This ${label} problem is starter practice, ${ratings}`;
  const counts = [stat?.cfSolved, stat?.lcSolved].filter(count => count != null);
  if (counts.length > 0 && counts.every(count => count === 0)) {
    return `No solved problems were found in the ${label} topic yet. This one is ${ratings}`;
  }
  const weakness = score === null
    ? `There is no weakness score for ${label} yet.`
    : `Your weakness score for ${label} is ${Math.round(score)}/100.`;
  return `${weakness} This one is ${ratings}`;
}

export function selectPlan(input: PlanInput): Pick<PracticePlan, "items" | "status" | "explanation"> {
  const { cfHistory, catalog, cfRating, scores, planDay } = input;
  if (!cfHistory) {
    return { status: "progressOnly", items: [], explanation: "A Codeforces handle with accessible history is needed." };
  }
  if (!cfHistory.complete || cfHistory.stale) {
    return { status: "progressOnly", items: [], explanation: "A complete, fresh Codeforces history is needed." };
  }
  if (!catalog) {
    return { status: "progressOnly", items: [], explanation: "The Codeforces problem catalog is needed." };
  }

  const { candidates, target } = rankProblems(catalog, cfHistory.acceptedProblemKeys, cfRating);
  const cold = scores.some(row => row.confidence === "low");
  const topics = rankTopics(input, cold);
  const statsByTopic = new Map(input.stats.map(stat => [stat.topic, stat]));
  const selected = new Set<string>();
  const items: PlanItem[] = [];

  function fill(band: number) {
    while (items.length < 5) {
      const before = items.length;
      for (const row of topics) {
        if (row.picks === 2) continue;
        const match = candidates.find(({ problem, distance }) =>
          distance <= band && !selected.has(problem.key) && problem.topics.includes(row.topic));
        if (!match) continue;
        const { problem } = match;
        selected.add(problem.key);
        row.picks++;
        items.push({
          problem, primaryTopic: row.topic,
          reason: reason(row, statsByTopic.get(row.topic), planDay, cold, problem.rating, target),
        });
        if (items.length === 5) return;
      }
      if (items.length === before) return;
    }
  }

  fill(200);
  if (items.length < 3) fill(400);
  const count = items.length;
  if (count < 3) {
    const quantity = count === 1 ? "1 unsolved problem fits" : `${count} unsolved problems fit`;
    return {
      items, status: "short",
      explanation: `Only ${quantity} within ±400 of ${target} with a limit of two per topic.`,
    };
  }
  return { items, status: "ready", explanation: `Selected ${count} unsolved problems for a target rating of ${target}.` };
}
