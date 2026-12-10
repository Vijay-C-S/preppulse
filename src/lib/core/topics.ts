import { TOPICS, type Platform, type Submission, type Topic } from "../types";

export function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase().replace(/[\s-]+/g, " ");
}

function indexAliases(aliases: Record<Topic, string[]>): ReadonlyMap<string, Topic> {
  const index = new Map<string, Topic>();
  for (const topic of TOPICS) {
    for (const alias of aliases[topic]) index.set(normalizeTag(alias), topic);
  }
  return index;
}

const aliasesByPlatform = {
  cf: indexAliases({
    implementation: ["implementation", "constructive algorithms", "brute force"],
    math: ["math", "number theory"],
    greedy: ["greedy"],
    dp: ["dp"],
    graphs: ["graphs", "dfs and similar", "shortest paths", "graph matchings"],
    trees: ["trees"],
    strings: ["strings", "string suffix structures"],
    search: ["binary search", "ternary search"],
    sorting: ["sortings"],
    "data-structures": ["data structures", "dsu"],
    "two-pointers": ["two pointers"],
    bitwise: ["bitmasks"],
    combinatorics: ["combinatorics", "probabilities"],
    geometry: ["geometry"],
  }),
  lc: indexAliases({
    implementation: ["array", "simulation", "enumeration"],
    math: ["math", "number-theory"],
    greedy: ["greedy"],
    dp: ["dynamic-programming"],
    graphs: ["graph", "graph-theory", "depth-first-search", "breadth-first-search", "shortest-path"],
    trees: ["tree", "binary-tree", "binary-search-tree"],
    strings: ["string", "string-matching", "suffix-array"],
    search: ["binary-search"],
    sorting: ["sorting"],
    "data-structures": ["hash-table", "stack", "queue", "heap-priority-queue", "segment-tree", "union-find"],
    "two-pointers": ["two-pointers", "sliding-window"],
    bitwise: ["bit-manipulation", "bitmask"],
    combinatorics: ["combinatorics", "probability-and-statistics"],
    geometry: ["geometry"],
  }),
};

export function mapTags(platform: Platform, tags: readonly string[]): { topics: Topic[]; unmapped: string[] } {
  const topics = new Set<Topic>();
  const unmapped = new Map<string, string>();
  for (const tag of tags) {
    const key = normalizeTag(tag);
    const topic = aliasesByPlatform[platform].get(key);
    if (topic) topics.add(topic);
    else if (!unmapped.has(key)) unmapped.set(key, tag);
  }
  return { topics: TOPICS.filter(topic => topics.has(topic)), unmapped: [...unmapped.values()] };
}

function zeroCounts(): Record<Topic, number> {
  return Object.fromEntries(TOPICS.map(topic => [topic, 0])) as Record<Topic, number>;
}

export function cfSolvedByTopic(submissions: readonly Submission[]): Record<Topic, number> {
  const solved = new Map(TOPICS.map(topic => [topic, new Set<string>()] as const));
  for (const submission of submissions) {
    if (submission.source !== "cf" || submission.outcome !== "accepted") continue;
    for (const topic of submission.topics) solved.get(topic)?.add(submission.problemKey);
  }

  const counts = zeroCounts();
  for (const [topic, problems] of solved) counts[topic] = problems.size;
  return counts;
}

export function lcSolvedByTopic(topicCounts: Readonly<Record<string, number>>): Record<Topic, number> {
  const counts = zeroCounts();
  for (const [slug, count] of Object.entries(topicCounts)) {
    const topic = aliasesByPlatform.lc.get(normalizeTag(slug));
    if (topic) counts[topic] = Math.max(counts[topic], count);
  }
  return counts;
}
