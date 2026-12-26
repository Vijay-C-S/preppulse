import { analyze, type AnalysisResult } from "../src/lib/analyze";
import { fetchCodeforcesCatalog } from "../src/lib/sources/codeforces";
import type { CandidateProblem, LcProfilePayload, Submission, Topic } from "../src/lib/types";

const asOf = "2026-12-26T06:00:00Z";
const dayMs = 86_400_000;

type Practice = {
  count: number;
  ratingRange: readonly [number, number];
  firstDayAgo: number;
  topic?: Topic;
  attemptsPerProblem?: number;
};

type Scenario = {
  persona: string;
  rating: number;
  gaps: readonly Topic[];
  regularPractice: readonly Practice[];
  gapPractice: readonly Practice[];
  leetCode?: LcProfilePayload;
};

const scenarios: readonly Scenario[] = [
  {
    persona: "Second-year beginner",
    rating: 900,
    gaps: ["trees", "graphs"],
    regularPractice: [
      { topic: "implementation", count: 12, ratingRange: [800, 1000], firstDayAgo: 0 },
      { topic: "math", count: 10, ratingRange: [800, 1000], firstDayAgo: 1 },
      { topic: "strings", count: 4, ratingRange: [800, 1000], firstDayAgo: 2 },
      { topic: "sorting", count: 4, ratingRange: [800, 1000], firstDayAgo: 3 },
    ],
    gapPractice: [],
  },
  {
    persona: "Final-year placement candidate",
    rating: 1300,
    gaps: ["dp"],
    regularPractice: [{ count: 58, ratingRange: [1000, 1400], firstDayAgo: 0 }],
    gapPractice: [
      { topic: "dp", count: 2, ratingRange: [1100, 1400], firstDayAgo: 60 },
      { topic: "dp", count: 6, ratingRange: [1200, 1500], firstDayAgo: 7, attemptsPerProblem: 3 },
    ],
    leetCode: {
      topicCounts: {
        array: 26, string: 18, sorting: 11, "hash-table": 14, "binary-search": 9,
        "two-pointers": 10, "binary-tree": 12, graph: 7, greedy: 8, "dynamic-programming": 1,
      },
      recentSubmissions: [
        { source: "lc", id: "1", problemKey: "synthetic-lc-tree", submittedAt: "2026-12-24T06:00:00Z", outcome: "accepted", topics: ["trees"] },
        { source: "lc", id: "2", problemKey: "synthetic-lc-search", submittedAt: "2026-12-22T06:00:00Z", outcome: "accepted", topics: ["search", "implementation"] },
      ],
    },
  },
  {
    persona: "Competitive programming (CP) enthusiast",
    rating: 1700,
    gaps: ["graphs"],
    regularPractice: [{ count: 126, ratingRange: [1300, 1900], firstDayAgo: 0 }],
    gapPractice: [{ topic: "graphs", count: 24, ratingRange: [1400, 1900], firstDayAgo: 90 }],
  },
];

export function buildProfiles(catalog: readonly CandidateProblem[]) {
  const ordered = [...catalog].sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
  return scenarios.map(({ persona, rating, gaps, regularPractice, gapPractice, leetCode }) => {
    const submissions: Submission[] = [];
    const used = new Set<string>();
    const acceptedProblemKeys = new Set<string>();

    function addPractice(practice: Practice, pool: readonly CandidateProblem[]) {
      const { count, ratingRange: [min, max], firstDayAgo, topic, attemptsPerProblem } = practice;
      let selected = 0;
      for (const problem of pool) {
        if (selected === count) break;
        if (used.has(problem.key) || problem.rating < min || problem.rating > max) continue;
        if (topic && !problem.topics.includes(topic)) continue;
        used.add(problem.key);
        const outcome = attemptsPerProblem ? "failed" : "accepted";
        if (outcome === "accepted") acceptedProblemKeys.add(problem.key);
        for (let attempt = 0; attempt < (attemptsPerProblem ?? 1); attempt++) {
          const daysAgo = firstDayAgo + Math.floor(selected / 3);
          const submittedAt = new Date(Date.parse(asOf) - daysAgo * dayMs - attempt * 60_000).toISOString();
          submissions.push({
            source: "cf", id: String(submissions.length + 1), problemKey: problem.key,
            problemName: problem.name, submittedAt, outcome, topics: problem.topics,
          });
        }
        selected++;
      }
    }

    // Exclude every gap tag, including secondary tags and tags on duplicate catalog rows.
    const gapKeys = new Set(ordered.filter(problem => gaps.some(gap => problem.topics.includes(gap))).map(problem => problem.key));
    const regularPool = ordered.filter(problem => problem.topics.length && !gapKeys.has(problem.key));
    for (const practice of regularPractice) addPractice(practice, regularPool);
    for (const practice of gapPractice) addPractice(practice, ordered);

    return {
      persona, rating, gaps, leetCode,
      codeforces: { profile: { handle: "synthetic", rating }, history: { complete: true, submissions, acceptedProblemKeys } },
    };
  });
}

type Profile = ReturnType<typeof buildProfiles>[number];

function rankedScores(scores: AnalysisResult["scores"]) {
  return scores.flatMap(({ topic, score }) => score === null ? [] : [{ topic, score }])
    .sort((a, b) => b.score - a.score);
}

export function checkProfile(
  { scores, items }: Pick<AnalysisResult, "scores" | "items">,
  { gaps, rating, codeforces }: Pick<Profile, "gaps" | "rating" | "codeforces">,
) {
  const ranked = rankedScores(scores);
  const cutoff = ranked[4]?.score ?? -Infinity;
  return {
    gapsInTopFive: gaps.every(gap => ranked.some(row => row.topic === gap && row.score >= cutoff)),
    gapInPlan: items.some(item => gaps.includes(item.primaryTopic)),
    allUnsolved: items.every(item => !codeforces.history.acceptedProblemKeys.has(item.problem.key)),
    allWithinRatingBand: items.every(item => Math.abs(item.problem.rating - rating) <= 200),
  };
}

function reportProfile(profile: Profile, result: AnalysisResult): string[] {
  const { persona, rating, gaps, codeforces: { history }, leetCode } = profile;
  const checks = checkProfile(result, profile);
  const verdict = (passed: boolean) => passed ? "PASS" : "FAIL";
  const lastActivity = history.submissions.map(row => row.submittedAt.slice(0, 10)).sort().at(-1);
  const cfCounts = result.stats.filter(row => row.cfSolved).map(row => `${row.topic} ${row.cfSolved}`);
  const ranked = rankedScores(result.scores);
  const top = ranked.slice(0, 5);
  const tiedAtFifth = ranked.slice(5).filter(row => row.score === top[4]?.score);
  return [
    "",
    `## ${persona}`,
    "",
    `- Codeforces rating ${rating}, ${history.acceptedProblemKeys.size} accepted problems, ${history.submissions.filter(row => row.outcome === "failed").length} failed attempts. Latest activity ${lastActivity ?? "none"}.`,
    `- Codeforces accepted counts by topic (${cfCounts.join(", ") || "none"}).`,
    leetCode
      ? `- LeetCode accepted counts by tag (${Object.entries(leetCode.topicCounts).map(([tag, count]) => `${tag} ${count}`).join(", ")}). ${leetCode.recentSubmissions.length} recent accepted submissions.`
      : "- LeetCode history absent.",
    ...gaps.map(gap => {
      const stat = result.stats.find(row => row.topic === gap)!;
      return `- Planted gap **${gap}**. Codeforces solves ${stat.cfSolved}, Codeforces failed attempts ${stat.cfFailed}, latest solve across platforms ${stat.lastSolveDay ?? "never"}.`;
    }),
    "",
    "### Top five weakness scores",
    "",
    ...(top.length ? top.map(({ topic, score }) => `- ${topic} — ${score.toFixed(2)}`) : ["No numeric weakness scores."]),
    ...(tiedAtFifth.length ? [`- Also tied at fifth: ${tiedAtFifth.map(row => row.topic).join(", ")}.`] : []),
    "",
    "### Planned problems",
    "",
    ...(result.items.length ? result.items.map(({ problem, primaryTopic, reason }) =>
      `- [${problem.name.replace(/[\\[\]]/g, "\\$&")}](${problem.url}) — ${primaryTopic}, rating ${problem.rating}. ${reason}`
    ) : [result.explanation]),
    "",
    "### Checks",
    "",
    `- ${verdict(checks.gapsInTopFive)} — Every planted gap ranks in the top five weakness scores, including ties at fifth.`,
    `- ${verdict(checks.gapInPlan)} — At least one planned problem has a planted gap as its primary topic.`,
    `- ${verdict(checks.allUnsolved)} — No planned problem was already solved.`,
    `- ${verdict(checks.allWithinRatingBand)} — Every planned problem is within 200 rating points.`,
  ];
}

export async function runSimulation(loadCatalog = fetchCodeforcesCatalog): Promise<number> {
  const catalog = await loadCatalog().catch(() => null);
  if (!catalog?.data?.problems) {
    console.error("Codeforces problem catalog unavailable.");
    return 1;
  }

  const lines = [
    "These profiles are invented. This is not user feedback.",
    "",
    `Analysis as of ${asOf}. Catalog provided by Codeforces.`,
  ];
  for (const profile of buildProfiles(catalog.data.problems)) {
    const { codeforces, leetCode } = profile;
    const result = await analyze({
      cfHandle: "synthetic", lcHandle: leetCode ? "synthetic" : undefined, asOf,
    }, {
      fetchCodeforcesCatalog: async () => catalog,
      fetchCodeforcesUser: async () => ({ status: "ok", data: codeforces, fetchedAt: asOf }),
      fetchLeetCodeProfile: async () => leetCode
        ? { status: "ok", data: leetCode, fetchedAt: asOf }
        : { status: "unavailable", data: null, issues: [{ scope: "profile", code: "notConfigured" }] },
    });
    lines.push(...reportProfile(profile, result));
  }
  console.log(lines.join("\n"));
  return 0;
}

if (typeof require !== "undefined" && require.main === module) {
  void runSimulation().then(code => { process.exitCode = code; });
}
