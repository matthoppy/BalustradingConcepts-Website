/**
 * One shape for the Building Code guides (/building-code/<slug>) and the blog posts (/blog/<slug>).
 * Text may use **bold** and [links](/path or https://...). Everything is plain data, so a page is
 * added by adding an entry: the route, sitemap, prerender and index pages follow from the lists.
 */
export type DiagramId = "balustrade" | "stair" | "pool" | "pool-boundary" | "fence" | "heat-pump";

export type Block =
  | { kind: "p"; text: string }
  | { kind: "h2"; text: string }
  | { kind: "list"; items: string[]; ordered?: boolean }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "diagram"; id: DiagramId; caption: string }
  | { kind: "photo"; src: string; alt: string; caption: string }
  | { kind: "note"; title: string; text: string };

/** A headline number with what it means, e.g. "1000 mm" / "Minimum height on a home's deck". */
export interface Fact {
  value: string;
  label: string;
}

export interface Source {
  label: string;
  /** Edition, amendment and date, so a reader can tell if it has moved on. */
  edition?: string;
  url: string;
}

export interface Article {
  slug: string;
  /** Browser and Google title. */
  title: string;
  description: string;
  h1: string;
  /** Short name on cards and links. */
  name: string;
  /** The answer in two or three sentences, straight under the heading. */
  answer: string;
  image: { src: string; alt: string; caption?: string };
  facts?: Fact[];
  blocks: Block[];
  faqs?: { q: string; a: string }[];
  sources: Source[];
  /** The product page this belongs to. */
  product: { href: string; label: string };
  related: { href: string; label: string }[];
  /** ISO dates. `updated` is also the day the rules were last checked against the sources. */
  published: string;
  updated: string;
}

/** Keeps a number and its unit on one line: "1000 mm" never breaks before "mm". */
export const keepUnits = (text: string) => text.replace(/(\d) (?=(mm|m|m²|metres?|years|risers)\b)/g, "$1\u00a0");

/** "28 December 2026" from an ISO date, without depending on the reader's time zone. */
export function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${d} ${months[m - 1]} ${y}`;
}
