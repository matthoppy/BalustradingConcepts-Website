// Top rail (cap) profiles we fit, from the Unex fabrication manuals
// (NZBAL-A/B/D). Sizes are the outer W x H in mm. Pictures are our own
// renders of each section (public/images/rails/), not photos.
// Handrail note: Unex says its standard top rails meet the NZBC D1/AS1
// handrail profile for private and common stairs, except ART (and ARC).

export interface TopRail {
  code: string;
  name: string;
  size: string;
  finish: "aluminium" | "stainless";
  description: string;
  stairHandrail: boolean;
  image: string;
}

export const TOP_RAILS: Record<string, TopRail> = {
  VRR: {
    code: "VRR",
    name: "Rectangle",
    size: "64 x 30",
    finish: "aluminium",
    description: "Crisp square edges for a modern look. Our everyday top rail on framed balustrades.",
    stairHandrail: true,
    image: "/images/rails/vrr.webp",
  },
  VRE: {
    code: "VRE",
    name: "Elliptical",
    size: "68 x 26",
    finish: "aluminium",
    description: "Softly rounded and comfortable to hold. A good choice on stairs.",
    stairHandrail: true,
    image: "/images/rails/vre.webp",
  },
  ART: {
    code: "ART",
    name: "Wide oval",
    size: "84 x 26",
    finish: "aluminium",
    description: "The widest cap, with room to rest a drink. Not a stair handrail.",
    stairHandrail: false,
    image: "/images/rails/art.webp",
  },
  VRT: {
    code: "VRT",
    name: "D-shape",
    size: "64 x 38",
    finish: "aluminium",
    description: "A taller, fully rounded top that suits villas and traditional homes.",
    stairHandrail: true,
    image: "/images/rails/vrt.webp",
  },
};

export const topRails = (codes: string[]): TopRail[] =>
  codes.map((c) => TOP_RAILS[c]).filter(Boolean);
