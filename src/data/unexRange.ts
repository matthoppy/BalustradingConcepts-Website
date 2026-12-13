/**
 * The Unex balustrade systems we fabricate and install (the systems the Portal
 * designer supports). Names and categories follow unex.co.nz, e.g. "Ascot
 * Framed Balustrade", "Arena Points Frameless Glass Balustrade".
 * `image` is the style switcher photo: one house, black joinery,
 * each system in black (generated with Nano Banana 3 from Unex reference photos).
 */
export type UnexGroup = "framed" | "framed-glass" | "semi-frameless" | "frameless" | "postless" | "mini-post";

export interface UnexSystem {
  id: string;
  /** Short Unex style name, used on the switcher buttons. */
  name: string;
  group: UnexGroup;
  look: string;
  bestFor: string;
  image?: string;
  /** Maker when it isn't Unex (e.g. Juralco for the mini posts). */
  brand?: string;
  /** Kept in the list but not shown on the site (a system we rarely do). */
  hidden?: boolean;
}

/** Unex's own category names. */
export const UNEX_GROUP_LABEL: Record<UnexGroup, string> = {
  framed: "Framed Balustrade",
  "framed-glass": "Framed Glass Balustrade",
  "semi-frameless": "Semi-Frameless Glass Balustrade",
  frameless: "Frameless Glass Balustrade",
  postless: "Postless Balustrade",
  "mini-post": "Mini Post Glass Balustrade",
};

/** Full label the way Unex titles the style, e.g. "Siena Framed Glass Balustrade". */
export function unexLabel(s: UnexSystem): string {
  if (s.group === "mini-post") return UNEX_GROUP_LABEL[s.group];
  return `${s.name} ${UNEX_GROUP_LABEL[s.group]}`;
}

const ALL_UNEX_SYSTEMS: UnexSystem[] = [
  { id: "ascot", name: "Ascot", group: "framed", look: "Classic square balusters between posts.", bestFor: "Decks, stairs and villas. Great value.", image: "/images/unex/ascot.webp" },
  { id: "windsor", name: "Windsor", group: "framed", look: "Balusters under a double top rail.", bestFor: "A more traditional look on decks and stairs.", image: "/images/unex/windsor.webp" },
  { id: "safa-slat", name: "Safa-Slat", group: "framed", look: "Horizontal aluminium slats between posts.", bestFor: "Privacy screens and modern balustrades.", image: "/images/unex/safa-slat.webp" },
  { id: "keston", name: "Keston", group: "framed", look: "40 × 16 mm fins between posts.", bestFor: "A modern vertical look on decks.", image: "/images/unex/keston.webp" },
  { id: "siena", name: "Siena", group: "framed-glass", look: "Framed glass that runs up into the top rail.", bestFor: "Clean glass decks with a solid top rail to lean on.", image: "/images/unex/siena.webp" },
  { id: "spectra", name: "Spectra", group: "framed-glass", look: "Framed glass in the posts, with a gap under the top rail.", bestFor: "Decks and stairs where you want a lighter look.", image: "/images/unex/spectra.webp" },
  { id: "avon", name: "Avon", group: "framed-glass", look: "Framed glass on a bottom rail between the posts.", bestFor: "Long runs and commercial work.", image: "/images/unex/avon.webp" },
  { id: "vetro", name: "Vetro", group: "semi-frameless", look: "Semi-frameless glass held between slim posts, with or without a top rail.", bestFor: "Views with the least frame possible.", image: "/images/unex/vetro.webp", hidden: true },
  { id: "panorama", name: "Panorama", group: "frameless", look: "Postless glass in a side-fixed channel.", bestFor: "Uninterrupted views off a deck edge or balcony.", image: "/images/unex/panorama.webp" },
  { id: "arena", name: "Arena Points", group: "frameless", look: "Postless glass face-fixed on 50 mm Arena Points standoffs.", bestFor: "Deck and balcony edges where the fixings are a feature.", image: "/images/unex/arena.webp" },
  { id: "finline", name: "Finline", group: "postless", look: "Postless fins on a side-fixed channel.", bestFor: "Deck edges with no posts.", image: "/images/unex/finline.webp" },
  { id: "topline", name: "Topline", group: "postless", look: "Postless fins on a top-fixed rail.", bestFor: "Balconies and concrete edges.", image: "/images/unex/topline.webp" },
  { id: "mini-post", name: "Mini Post", brand: "Juralco Edgetec", group: "mini-post", look: "Frameless glass clamped between short 2205 duplex stainless posts, no holes in the glass.", bestFor: "Decks and balconies wanting a frameless pool-fence look.", image: "/images/juralco/mini-post.webp" },
];

/** The systems shown on the website. */
export const UNEX_SYSTEMS: UnexSystem[] = ALL_UNEX_SYSTEMS.filter((s) => !s.hidden);
