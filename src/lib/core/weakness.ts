import { TOPICS, type TopicStat, type WeaknessScore } from "../types";

function utcDay(value: string): number {
  return Math.floor(Date.parse(value) / 86_400_000);
}

function weightedScore(deficit: number | null, recency: number | null, failure: number | null) {
  let weightedSum = 0;
  let totalWeight = 0;
  for (const [term, weight] of [[deficit, 0.45], [recency, 0.35], [failure, 0.20]] as const) {
    if (term !== null) {
      weightedSum += term * weight;
      totalWeight += weight;
    }
  }
  return totalWeight === 0 ? null : 100 * weightedSum / totalWeight;
}

export function scoreTopics({ stats, now, cfHistoryComplete, observedTaggedJudged }: {
  stats: TopicStat[];
  now: string;
  cfHistoryComplete: boolean;
  observedTaggedJudged: number;
}): WeaknessScore[] {
  const useCfCounts = stats.every(stat => stat.cfSolved !== null);
  const useLcCounts = stats.every(stat => stat.lcSolved !== null);
  const byTopic = new Map(stats.map(stat => {
    const solved = (useCfCounts ? stat.cfSolved! : 0) + (useLcCounts ? stat.lcSolved! : 0);
    return [stat.topic, { stat, solved }] as const;
  }));
  const meanSolved = Array.from(byTopic.values()).reduce((sum, row) => sum + row.solved, 0) / TOPICS.length;
  const analysisDay = utcDay(now);
  const confidence = observedTaggedJudged < 5 ? "low" : "normal";

  return TOPICS.map(topic => {
    const { stat, solved } = byTopic.get(topic)!;
    const deficit = meanSolved === 0 ? null : Math.max(0, 1 - solved / meanSolved);
    const recency = stat.lastSolveDay === null ? null
      : Math.min(1, Math.max(0, analysisDay - utcDay(stat.lastSolveDay)) / 14);
    const failure = cfHistoryComplete && stat.cfJudged > 0 ? stat.cfFailed / stat.cfJudged : null;
    return { topic, deficit, recency, failure, score: weightedScore(deficit, recency, failure), confidence };
  });
}
