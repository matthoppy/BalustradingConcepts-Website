/**
 * The Unex balustrade systems we fabricate and install (the systems the Portal
 * designer supports). Names follow Unex. `image` is for the style switcher photos
 * once they exist (one house, black joinery, each system in black).
 */
export type UnexGroup = "glass" | "baluster" | "fin";

export interface UnexSystem {
  id: string;
  name: string;
  group: UnexGroup;
  look: string;
  bestFor: string;
  image?: string;
}

export const UNEX_GROUP_LABEL: Record<UnexGroup, string> = {
  glass: "Glass",
  baluster: "Balusters & slats",
  fin: "Fins",
};

export const UNEX_SYSTEMS: UnexSystem[] = [
  { id: "siena", name: "Siena", group: "glass", look: "Framed glass that runs up into the top rail.", bestFor: "Clean glass decks with a solid top rail to lean on." },
  { id: "spectra", name: "Spectra", group: "glass", look: "Framed glass sitting in the posts, with a gap under the top rail.", bestFor: "Decks and stairs where you want a lighter look." },
  { id: "avon", name: "Avon", group: "glass", look: "Framed glass on a bottom rail between the posts.", bestFor: "Long runs and commercial work." },
  { id: "vetro", name: "Vetro", group: "glass", look: "Semi-frameless glass held between slim posts, with or without a top rail.", bestFor: "Views with the least frame possible." },
  { id: "panorama", name: "Panorama", group: "glass", look: "Postless glass in a side-fixed channel.", bestFor: "Uninterrupted views off a deck edge or balcony." },
  { id: "ascot", name: "Ascot", group: "baluster", look: "Classic square balusters between posts.", bestFor: "Decks, stairs and villas. Great value." },
  { id: "windsor", name: "Windsor", group: "baluster", look: "Balusters with a mid rail.", bestFor: "A more traditional look on decks and stairs." },
  { id: "safa-slat", name: "Safa-Slat & Structa-Slat", group: "baluster", look: "Horizontal or vertical aluminium slats.", bestFor: "Privacy screens and modern balustrades." },
  { id: "keston", name: "Keston", group: "fin", look: "40 × 16 mm fins between posts.", bestFor: "A modern vertical look on decks." },
  { id: "finline", name: "Finline", group: "fin", look: "Postless fins on a side-fixed channel.", bestFor: "Deck edges with no posts." },
  { id: "topline", name: "Topline", group: "fin", look: "Postless fins on a top-fixed rail.", bestFor: "Balconies and concrete edges." },
];
