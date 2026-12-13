import { FENCE_RANGES } from "@/data/fencing";
import { POOL_PHOTOS } from "@/data/fencingPhotos";
import type { SwitcherStyle } from "@/components/StyleSwitcher";

/** Pool fence styles shown around the same pool, on /pool-fencing. */
export const POOL_STYLES: SwitcherStyle[] = FENCE_RANGES.filter((r) => r.uses.includes("pool") && POOL_PHOTOS[r.id]).map((r) => {
  const photo = POOL_PHOTOS[r.id];
  return {
    id: r.id,
    name: photo.short,
    label: r.name,
    caption: r.look,
    image: photo.image,
    alt: `Boundaryline ${r.name} pool fence fixed to a timber deck around a pool`,
  };
});
// Glass is our own pool fencing (not a Boundaryline range), shown first.
POOL_STYLES.unshift({
  id: "glass",
  name: "Glass",
  label: "Frameless Glass",
  caption: "Clear toughened glass held on black mini posts, with a glass gate",
  image: "/images/fencing/pool-glass.webp",
  alt: "Frameless glass pool fence on black mini posts fixed to a timber deck around a pool",
});

