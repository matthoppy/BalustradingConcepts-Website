/**
 * The services the site offers, in one list: the Services menu in the navigation and the
 * "Our Services" cards on the home page both read it, so they always match.
 *
 * Hub and spokes (Matt, 20 Dec): Balustrades is the overview page, and Glass, Aluminium and
 * Mini Post Glass are its detailed pages, listed under it (`types`) rather than beside it. Each
 * type page targets its own searches; the Balustrades page compares them and links to each.
 *
 * Pictures are 900 × 675 WebP crops in public/images/services/, each with a 400 × 300 "-thumb"
 * copy for the menu.
 */

export interface ServicePage {
  label: string;
  href: string;
  /** One line for a card. */
  description: string;
  image: string;
  alt: string;
}

export interface MenuLink {
  label: string;
  href: string;
}

export interface Service extends ServicePage {
  /** Detailed pages that sit under this one. */
  types?: ServicePage[];
  /** Short links under this service in the menu and on its home page card. */
  menuLinks?: MenuLink[];
}

/** The 400 × 300 copy of a service picture, for the Services menu. */
export const serviceThumb = (s: ServicePage) => s.image.replace(/\.webp$/, "-thumb.webp");

export const BALUSTRADE_TYPES: ServicePage[] = [
  {
    label: "Glass Balustrades",
    href: "/glass-balustrades",
    description: "Framed or frameless glass that keeps the view open. Clear, tinted or frosted.",
    image: "/images/services/glass-balustrades.webp",
    alt: "Frameless glass balustrade beside a deck stair among palms",
  },
  {
    label: "Aluminium Balustrades",
    href: "/aluminium-balustrades",
    description: "Baluster, slat and fin systems in powder coated aluminium. Strong, low maintenance, good value.",
    image: "/images/services/aluminium-balustrades.webp",
    alt: "White Finline aluminium balustrade on a Parnell home's balcony and stairs",
  },
  {
    label: "Mini Post Glass",
    href: "/mini-post-glass-balustrades",
    description: "Frameless-look glass clamped in slim stainless mini posts, with no holes in the glass.",
    image: "/images/services/mini-post-glass-balustrades.webp",
    alt: "Frameless glass balustrade on black mini posts on a raised deck",
  },
];

export const SERVICES: Service[] = [
  {
    label: "Balustrades",
    href: "/balustrades",
    description: "Glass and aluminium balustrades for decks, balconies and stairs, on homes and commercial buildings.",
    image: "/images/services/balustrades.webp",
    alt: "Black framed glass balustrade on a balcony and stair of an Auckland home",
    types: BALUSTRADE_TYPES,
    // Matt (20 Dec): name the kinds of balustrade, not the pages. Framed and frameless open the
    // Glass Balustrades page with its system filter set (?type= is a Unex group id).
    menuLinks: [
      { label: "Framed Glass", href: "/glass-balustrades?type=framed-glass#systems" },
      { label: "Frameless Glass", href: "/glass-balustrades?type=frameless#systems" },
      { label: "Mini Post Glass", href: "/mini-post-glass-balustrades" },
      { label: "Aluminium", href: "/aluminium-balustrades" },
    ],
  },
  {
    label: "Pool Fences",
    href: "/pool-fencing",
    description: "Frameless glass and aluminium pool fences, built to NZBC F9 with self-closing gates.",
    image: "/images/services/pool-fencing.webp",
    alt: "Frameless glass pool fence on mini posts around a blue pool",
  },
  {
    label: "Fencing",
    href: "/fencing",
    description: "Aluminium boundary and privacy fences with matching gates.",
    image: "/images/services/fencing.webp",
    alt: "Black aluminium bar fence and gate on a block wall in front of a new Millwater home",
  },
  {
    label: "Heat Pump Covers",
    href: "/heat-pump-covers",
    description: "Our own aluminium Louvre and Slat covers that hide and protect your outdoor unit.",
    image: "/images/services/heat-pump-covers.webp",
    alt: "Black aluminium Louvre heat pump cover against a weatherboard wall",
  },
];
