import type { CandidateProblem, Submission } from "../types";

// Groups with at least one nonconsecutive pair. Sources and update guidance are in docs/ARCHITECTURE.md.
const contestGroups = [
  [77, 80], [163, 169], [164, 174], [176, 181], [187, 189], [234, 240], [247, 250], [293, 299], [324, 331],
  [326, 335], [419, 420, 421], [501, 504], [510, 512], [524, 529], [562, 566], [627, 634, 635],
  [639, 657, 658], [640, 661], [641, 668, 669], [643, 673, 674], [645, 655], [729, 737, 738],
  [771, 790, 791], [772, 800, 801], [773, 806, 807], [774, 795], [870, 871, 872], [923, 947, 948],
  [924, 956, 957], [925, 966, 967], [926, 953], [1030, 1053, 1058], [1031, 1071, 1072], [1032, 1078, 1079],
  [1034, 1047], [1044, 1074, 1075], [1085, 1086, 1087], [1109, 1113], [1147, 1161, 1162],
  [1210, 1229, 1230, 1231], [1223, 1240, 1241], [1225, 1246, 1247], [1227, 1261, 1262], [1239, 1248],
  [1259, 1276, 1277], [1310, 1314, 1315], [1411, 1464, 1465], [1413, 1434, 1435], [1415, 1456, 1457],
  [1441, 1442, 1443], [1558, 1561, 1563], [1583, 1586], [1584, 1588, 1589], [1784, 1785, 1786],
  [1883, 1887, 1888], [1967, 1972], [2302, 2303, 2304],
];

const partners = new Map<number, number[]>();
for (const group of contestGroups) {
  for (const contest of group) partners.set(contest, group.filter(id => id !== contest));
}

export function parseKey(key: string) {
  try {
    const parts: unknown = JSON.parse(key);
    if (Array.isArray(parts) && parts.length === 2 && Number.isInteger(parts[0]) && typeof parts[1] === "string") {
      return { contestId: parts[0] as number, index: parts[1] };
    }
  } catch {
    // Ignore malformed keys without discarding the rest of the catalog.
  }
}

export function acceptedCatalogKeys(
  submissions: readonly Submission[],
  catalog: readonly CandidateProblem[],
  listedKeys: ReadonlySet<string> = new Set(catalog.map(problem => problem.key)),
) {
  const accepted = new Set<string>();
  const partnerIdsByTitle = new Map<string, Set<number>>();
  for (const { source, outcome, problemKey, problemName } of submissions) {
    if (source !== "cf" || outcome !== "accepted") continue;
    accepted.add(problemKey);
    if (listedKeys.has(problemKey) || !problemName?.trim()) continue;
    const key = parseKey(problemKey);
    if (!key) continue;
    const ids = partnerIdsByTitle.get(problemName) ?? new Set<number>();
    ids.add(key.contestId - 1);
    ids.add(key.contestId + 1);
    for (const id of partners.get(key.contestId) ?? []) ids.add(id);
    partnerIdsByTitle.set(problemName, ids);
  }
  for (const problem of catalog) {
    const ids = partnerIdsByTitle.get(problem.name);
    if (!ids) continue;
    const key = parseKey(problem.key);
    if (key && ids.has(key.contestId)) accepted.add(problem.key);
  }
  return accepted;
}
