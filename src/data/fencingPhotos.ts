/**
 * Style switcher photos for the Fencing page: one scene (the same house as the
 * Balustrades page, with the fence on top of a concrete block retaining wall)
 * and one photo per range, generated with Nano Banana 3 from Boundaryline's
 * product renders. Keyed by FENCE_RANGES id; ranges without a photo are left out
 * of the switcher.
 */
export const FENCE_PHOTOS: Record<string, { short: string; label?: string; image: string }> = {
  delta: { short: "Delta", image: "/images/fencing/delta.webp" },
  vecta: { short: "Vecta", image: "/images/fencing/vecta.webp" },
  polo: { short: "Polo", image: "/images/fencing/polo.webp" },
  axis: { short: "Axis", image: "/images/fencing/axis.webp" },
  titan: { short: "Titan", image: "/images/fencing/titan.webp" },
  "modepanel-arc": { short: "Arc", image: "/images/fencing/modepanel-arc.webp" },
  picketpanel: { short: "PicketPanel", label: "PicketPanel Atlas", image: "/images/fencing/picketpanel.webp" },
  sleekwall: { short: "SleekWall", image: "/images/fencing/sleekwall.webp" },
  colourpanel: { short: "ColourPanel", image: "/images/fencing/colourpanel.webp" },
  colourslat: { short: "ColourSlat", image: "/images/fencing/colourslat.webp" },
  smartwall: { short: "SmartWall", image: "/images/fencing/smartwall.webp" },
};

/**
 * Pool fence switcher photos: one pool scene (grey bungalow, fence fixed on a
 * timber deck) with each pool-rated style swapped in. Keyed by FENCE_RANGES id.
 */
export const POOL_PHOTOS: Record<string, { short: string; image: string }> = {
  delta: { short: "Delta", image: "/images/fencing/pool-delta.webp" },
  vecta: { short: "Vecta", image: "/images/fencing/pool-vecta.webp" },
  polo: { short: "Polo", image: "/images/fencing/pool-polo.webp" },
  axis: { short: "Axis", image: "/images/fencing/pool-axis.webp" },
  "modepanel-arc": { short: "Arc", image: "/images/fencing/pool-modepanel-arc.webp" },
};
