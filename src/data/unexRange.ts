/**
 * The Unex balustrade systems we fabricate and install (the systems the Portal
 * designer supports). Names follow Unex. `image` is the style switcher photo: one house, black joinery,
 * each system in black (generated with Nano Banana 3 from Unex reference photos).
 */
export type UnexGroup = "glass" | "baluster" | "fin";

export interface UnexSystem {
  id: string;
  name: string;
  group: UnexGroup;
  look: string;
  bestFor: string;
  image?: string;
  /** Kept in the list but not shown on the site (a system we rarely do). */
  hidden?: boolean;
}

export const UNEX_GROUP_LABEL: Record<UnexGroup, string> = {
  glass: "Glass",
  baluster: "Balusters & slats",
  fin: "Fins",
};

const ALL_UNEX_SYSTEMS: UnexSystem[] = [
  { id: "siena", name: "Siena", group: "glass", look: "Framed glass that runs up into the top rail.", bestFor: "Clean glass decks with a solid top rail to lean on.", image: "/images/unex/siena.webp" },
  { id: "spectra", name: "Spectra", group: "glass", look: "Framed glass sitting in the posts, with a gap under the top rail.", bestFor: "Decks and stairs where you want a lighter look.", image: "/images/unex/spectra.webp" },
  { id: "avon", name: "Avon", group: "glass", look: "Framed glass on a bottom rail between the posts.", bestFor: "Long runs and commercial work.", image: "/images/unex/avon.webp" },
  { id: "vetro", name: "Vetro", group: "glass", look: "Semi-frameless glass held between slim posts, with or without a top rail.", bestFor: "Views with the least frame possible.", image: "/images/unex/vetro.webp", hidden: true },
  { id: "panorama", name: "Panorama", group: "glass", look: "Postless glass in a side-fixed channel.", bestFor: "Uninterrupted views off a deck edge or balcony.", image: "/images/unex/panorama.webp" },
  { id: "ascot", name: "Ascot", group: "baluster", look: "Classic square balusters between posts.", bestFor: "Decks, stairs and villas. Great value.", image: "/images/unex/ascot.webp" },
  { id: "windsor", name: "Windsor", group: "baluster", look: "Balusters under a double top rail.", bestFor: "A more traditional look on decks and stairs.", image: "/images/unex/windsor.webp" },
  { id: "safa-slat", name: "Safa-Slat & Structa-Slat", group: "baluster", look: "Horizontal or vertical aluminium slats.", bestFor: "Privacy screens and modern balustrades.", image: "/images/unex/safa-slat.webp" },
  { id: "keston", name: "Keston", group: "fin", look: "40 × 16 mm fins between posts.", bestFor: "A modern vertical look on decks.", image: "/images/unex/keston.webp" },
  { id: "finline", name: "Finline", group: "fin", look: "Postless fins on a side-fixed channel.", bestFor: "Deck edges with no posts.", image: "/images/unex/finline.webp" },
  { id: "topline", name: "Topline", group: "fin", look: "Postless fins on a top-fixed rail.", bestFor: "Balconies and concrete edges.", image: "/images/unex/topline.webp" },
];

/** The systems shown on the website. */
export const UNEX_SYSTEMS: UnexSystem[] = ALL_UNEX_SYSTEMS.filter((s) => !s.hidden);
