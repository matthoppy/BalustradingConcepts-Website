import { brands, models, type UnitModel } from "../data/models";

export interface Match {
  code: string;
  unit: UnitModel;
}

export interface MatchResult {
  matches: Match[];
  /** They typed the number off the indoor half; these are the outdoor units that normally go with it. */
  fromIndoor: boolean;
}

const squash = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

/** Indoor unit prefixes and the outdoor unit each is normally sold with. */
const INDOOR: [RegExp, string][] = [
  [/^MSZ/, "MUZ"],
  [/^MFZ/, "MUFZ"],
  [/^FTXV/, "RXV"],
  [/^FTXM/, "RXM"],
  [/^CSZ/, "CUZ"],
  [/^CSRZ/, "CURZ"],
  [/^ASTG/, "AOTG"],
];

const brandWords = new Set(
  [...models.flatMap((m) => m.brand.split(" ")), "general", "mhi", "heat", "pump", "model", "outdoor", "unit"].map((w) => w.toUpperCase()),
);

const index: (Match & { key: string })[] = models.flatMap((unit) => unit.codes.map((code) => ({ code, unit, key: squash(code) })));

function search(pool: typeof index, q: string, limit: number): Match[] {
  const score = (key: string) => {
    if (key === q) return 4;
    if (key.startsWith(q)) return 3;
    // Labels add region or revision letters on the end: MUZ-AP50VG-A1.
    if (q.startsWith(key)) return 3;
    if (key.includes(q)) return 2;
    return 0;
  };
  return pool
    .map((e) => ({ e, s: score(e.key) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map(({ e }) => ({ code: e.code, unit: e.unit }));
}

/** Finds outdoor units from a full or part model number, typed any old way. */
export function findModels(query: string, limit = 8): MatchResult {
  const words = query.toUpperCase().split(/[\s,/]+/).filter(Boolean);
  // "Mitsubishi" alone means either of the two; "Mitsubishi Heavy" only the one.
  const named = brands.map((name) => ({ name, hits: name.toUpperCase().split(" ").filter((w) => w.length > 3 && words.includes(w)).length }));
  const most = Math.max(...named.map((b) => b.hits));
  const wanted = most ? named.filter((b) => b.hits === most).map((b) => b.name) : [];
  let q = squash(words.filter((w) => !brandWords.has(w)).join(""));
  let fromIndoor = false;
  for (const [pattern, outdoor] of INDOOR) {
    if (pattern.test(q)) {
      q = q.replace(pattern, outdoor);
      fromIndoor = true;
      break;
    }
  }
  const pool = most ? index.filter((e) => wanted.includes(e.unit.brand)) : index;
  if (q.length < 3) return { matches: most && !q ? pool.slice(0, limit) : [], fromIndoor: false };

  let matches = search(pool, q, limit);
  // Indoor halves have their own letters on the end (MSZ-LN25VG2W), so go by the family and size.
  const stem = /^[A-Z]+\d{2,3}/.exec(q)?.[0];
  if (fromIndoor && !matches.length && stem) matches = search(pool, stem, limit);
  return { matches, fromIndoor: fromIndoor && matches.length > 0 };
}
