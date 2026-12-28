/** The design in words: the customer's summary, and the fields the office gets with the enquiry. */
import { metresText, type Design } from "./design";
import { describeSide, layout, postCount, type Layout } from "./layout";
import { GLASS_TYPES, SURFACES } from "./styles";

const PROJECT_NAME = { balustrade: "Balustrade", pool: "Pool fence" } as const;
const FIXING_NAME = { top: "On top", side: "On the side" } as const;
export const REST_NAME = { wall: "House or wall", fence: "Another fence" } as const;
export const CORNER_WORDS: Record<number, string> = { 90: "outside corner", [-90]: "inside corner", 45: "outside 45° corner", [-45]: "inside 45° corner", 0: "carries on straight" };

export const totalMm = (d: Design) => d.sides.reduce((t, s) => t + s.lengthMm, 0);
/** Along the slope, one rail. */
export const stairSlopeMm = (s: { steps: number; riseMm: number; goingMm: number }) => Math.round((s.steps - 1) * Math.hypot(s.riseMm, s.goingMm));

export function hasGlass(d: Design, l: Layout = layout(d)) {
  return l.style.group === "Glass";
}

export function summaryRows(d: Design): [string, string][] {
  const l = layout(d);
  const rows: [string, string][] = [["Style", `${l.style.name}, ${l.style.kind.toLowerCase()}`]];
  const each = d.sides.map((s, i) => `${String.fromCharCode(65 + i)} ${metresText(s.lengthMm)}`);
  rows.push(["Length", `${metresText(totalMm(d))}${each.length > 1 ? ` (${each.join(", ")})` : ""}`]);
  const stairs = [d.stairStart, d.stairEnd].filter((s) => !!s);
  if (stairs.length) rows.push(["Stairs", stairs.map((s) => `${s!.steps} steps up, ${metresText(s!.widthMm)} wide, balustrade on ${s!.both ? "both sides" : "one side"}`).join(" and ") + (l.style.stairs ? "" : ". We'll work these out with you")]);
  const gates = l.sides.filter((s) => s.gate).length;
  if (d.project === "pool") {
    rows.push(["Gates", gates ? `${gates}, self-closing and self-latching` : "None yet"]);
    if (l.missMm) rows.push(["Joins up", `No, there's a ${Math.round(l.missMm)} mm gap`]);
    if (!l.closed) rows.push(["The rest", d.rest ? REST_NAME[d.rest] : "Not sure yet what closes it off"]);
  }
  rows.push(["Height", `${d.heightMm} mm`]);
  rows.push(["Colour", d.colour]);
  if (hasGlass(d, l)) rows.push(["Glass", GLASS_TYPES.find((g) => g.id === d.glass)!.name]);
  if (l.style.rail === "optional") rows.push(["Top rail", d.rail ? "Slim rail on the glass" : "No rail"]);
  rows.push([d.project === "pool" ? "Ground" : "Deck", SURFACES[d.project].find((s) => s.id === d.surface)!.name]);
  if (d.project === "balustrade") rows.push(["Fixing", FIXING_NAME[d.fixing]]);
  return rows;
}

/** Side by side, with what stands on each. */
export function setOutLines(d: Design): string[] {
  const l = layout(d);
  const lines = l.sides.map((s) => {
    if (s.stair) {
      const { steps, riseMm, goingMm, widthMm, both, dir } = s.stair;
      return `Stairs ${dir === "out" ? "straight out from" : "carrying on along"} the deck: ${steps} steps up of ${riseMm} including the last onto the deck, so ${steps - 1} treads of ${goingMm}, ${metresText(stairSlopeMm(s.stair))} along the slope, ${widthMm} wide, balustrade on ${both ? "both sides" : "one side"}: ${describeSide(l, s)}${s.far ? `, and on the far side ${describeSide(l, s.far)}` : ""}`;
    }
    const side = d.sides[s.index];
    const corner = s.index < d.sides.length - 1 ? `, then ${/^[aeiou]/.test(CORNER_WORDS[side.turn]) ? "an " : side.turn ? "a " : ""}${CORNER_WORDS[side.turn]}` : "";
    return `${s.name}: ${s.lengthMm} mm, ${describeSide(l, s)}${corner}`;
  });
  const posts = postCount(l);
  if (posts && l.style.build !== "miniposts") lines.push(`${posts} posts in all`);
  if (l.closed) lines.push("Joins up all the way round");
  if (l.missMm) lines.push(`Doesn't join up: a ${Math.round(l.missMm)} mm gap between the last side and side A`);
  return lines;
}

/** Things to look at before quoting. Only the office sees these. */
function checks(d: Design): string[] {
  const l = layout(d);
  const out: string[] = [];
  if (d.style === "panorama") {
    // Unex Panorama panes: 1200 or wider with no rail, 800 with one.
    const least = d.rail ? 800 : 1200;
    const narrow = l.sides.filter((s) => s.bays.some((b) => b.x1 - b.x0 < least)).map((s) => s.letter);
    if (narrow.length) out.push(`Check: panes under ${least} on side ${narrow.join(", ")}, narrower than Unex allows for Panorama ${d.rail ? "with" : "without"} a rail`);
  }
  const tight = l.sides.filter((s) => s.gateTooTight).map((s) => s.letter);
  if (tight.length) out.push(`Check: they asked for a gate on side ${tight.join(", ")}, but the side is too short for one`);
  return out;
}

/** Labels for these are in functions/_lib/enquiries.ts and src/admin/enquiries.ts. */
export function enquiryFields(d: Design, link: string, sizes: string): Record<string, string> {
  const rows = Object.fromEntries(summaryRows(d));
  const fields: Record<string, string> = {
    designFor: PROJECT_NAME[d.project],
    designStyle: rows.Style,
    totalLinealMetres: String(Math.round(totalMm(d) / 10) / 100),
    designHeight: rows.Height,
    designColour: d.colour,
    designFixing: [rows.Ground ?? rows.Deck, rows.Fixing].filter(Boolean).join(", "),
    designSetOut: [...setOutLines(d), ...checks(d)].join("\n"),
    designSizes: sizes,
    designLink: link,
  };
  if (rows.Glass) fields.designGlass = [rows.Glass, rows["Top rail"]].filter(Boolean).join(", ");
  if (rows.Gates) fields.gates = rows.Gates;
  if (rows["The rest"]) fields.designRest = rows["The rest"];
  return fields;
}
