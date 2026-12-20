/**
 * The services the site offers, in one list: the Services menu in the navigation and the
 * "Our Services" cards on the home page both read it, so they always match.
 *
 * Mini post glass balustrades are not on this list (Matt, 20 Dec): they are a kind of glass
 * balustrade and the same look as a glass pool fence. Their page stays live and in the
 * sitemap for search, and is linked from the Glass Balustrades, Balustrades and Pool Fencing pages.
 *
 * Card pictures are 900 × 675 WebP crops of site photos, in public/images/services/, each with a
 * 400 × 300 "-thumb" copy for the menu.
 */
import { Fan, Fence, Grid3x3, PanelTop, Waves, type LucideIcon } from "lucide-react";

export interface Service {
  label: string;
  href: string;
  icon: LucideIcon;
  /** One line for the home page card. */
  description: string;
  image: string;
  alt: string;
}

/** The 400 × 300 copy of a service picture, for the Services menu. */
export const serviceThumb = (s: Service) => s.image.replace(/\.webp$/, "-thumb.webp");

export const SERVICES: Service[] = [
  {
    label: "Balustrades",
    href: "/balustrades",
    icon: Fence,
    description: "Glass and aluminium balustrades for decks, balconies and stairs, on homes and commercial buildings.",
    image: "/images/services/balustrades.webp",
    alt: "Black framed glass balustrade on a balcony and stair of an Auckland home",
  },
  {
    label: "Glass Balustrades",
    href: "/glass-balustrades",
    icon: PanelTop,
    description: "Framed, frameless and mini post glass that keeps the view open.",
    image: "/images/services/glass-balustrades.webp",
    alt: "Frameless glass balustrade beside a deck stair among palms",
  },
  {
    label: "Aluminium Balustrades",
    href: "/aluminium-balustrades",
    icon: Fence,
    description: "Baluster, slat and fin systems, powder coated to match your home.",
    image: "/images/services/aluminium-balustrades.webp",
    alt: "White Finline aluminium balustrade on a Parnell home's balcony and stairs",
  },
  {
    label: "Pool Fences",
    href: "/pool-fencing",
    icon: Waves,
    description: "Frameless glass and aluminium pool fences, built to NZBC F9 with self-closing gates.",
    image: "/images/services/pool-fencing.webp",
    alt: "Frameless glass pool fence on mini posts around a blue pool",
  },
  {
    label: "Fencing",
    href: "/fencing",
    icon: Grid3x3,
    description: "Aluminium boundary and privacy fences with matching gates.",
    image: "/images/services/fencing.webp",
    alt: "Black aluminium bar fence and gate on a block wall in front of a new Millwater home",
  },
  {
    label: "Heat Pump Covers",
    href: "/heat-pump-covers",
    icon: Fan,
    description: "Our own aluminium Louvre and Slat covers that hide and protect your outdoor unit.",
    image: "/images/services/heat-pump-covers.webp",
    alt: "Black aluminium Louvre heat pump cover against a weatherboard wall",
  },
];
