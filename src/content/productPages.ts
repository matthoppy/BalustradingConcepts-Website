/**
 * Product pages (/glass-balustrades, /aluminium-balustrades, /mini-post-glass-balustrades, /gates).
 * Facts come from the Unex range data, the Juralco Matador flyer notes and the Fencing page; keep
 * new claims to things we can back up. Related projects are matched on the gallery "style" text.
 */
import { UNEX_GROUP_LABEL, UNEX_SYSTEMS, unexLabel, type UnexGroup } from "@/data/unexRange";

export interface ProductSystem {
  name: string;
  look: string;
  bestFor: string;
  image?: string;
  /** Filter group label, e.g. "Framed Glass Balustrade". */
  group?: string;
  /** A page with more on this system. */
  link?: { href: string; label: string };
}

export interface ProductPageContent {
  path: string;
  navLabel: string;
  /** Left out of menus and "other pages" links, but still live and in the sitemap. */
  hidden?: boolean;
  title: string;
  description: string;
  h1: string;
  /** One line under the hero heading. */
  tagline: string;
  intro: string[];
  heroImage: string;
  heroAlt: string;
  points: string[];
  systemsHeading?: string;
  systems?: ProductSystem[];
  /** Top rail profile codes from src/content/topRails.ts. */
  topRails?: string[];
  topRailsIntro?: string;
  faqs: { q: string; a: string }[];
  /** Lower-case words; a gallery project whose style or title contains one is shown as an example. */
  projectMatch: string[];
}

const unex = (groups: UnexGroup[]): ProductSystem[] =>
  UNEX_SYSTEMS.filter((s) => groups.includes(s.group)).map((s) => ({
    name: unexLabel(s),
    look: s.look,
    bestFor: s.bestFor,
    image: s.image,
    group: UNEX_GROUP_LABEL[s.group],
    link: s.group === "mini-post" ? { href: "/mini-post-glass-balustrades", label: "More on mini post glass" } : undefined,
  }));

const QUOTE_FAQ = {
  q: "How do I get a price?",
  a: "Send us your plans or a few photos and rough lengths through the quote form, or call 09 828 8858. We'll confirm the system, measure on site and give you a written quote.",
};

export const PRODUCT_PAGES: ProductPageContent[] = [
  {
    path: "/glass-balustrades",
    navLabel: "Glass Balustrades",
    title: "Glass Balustrades Auckland | Framed, Semi-Frameless & Frameless | Balustrading Concepts",
    description:
      "Framed and frameless glass balustrades for Auckland decks, balconies and stairs. Unex Siena, Spectra, Avon, Panorama and Arena Points systems, designed, fabricated and installed by our team.",
    h1: "Glass Balustrades",
    tagline: "Framed, frameless and mini post glass balustrades, made and installed across Auckland",
    intro: [
      "Glass keeps a deck, balcony or stair safe without blocking the view. We design, fabricate and install glass balustrades across Auckland as an authorised Unex fabricator, for homes, apartments and commercial buildings.",
      "Choose framed glass for a solid top rail to lean on, or frameless glass on a channel or standoffs when the view is the point. Every balustrade is designed to the NZ Building Code for where it is going.",
    ],
    heroImage: "/images/site/gallery-42.jpg",
    heroAlt: "Spectra framed glass balustrade on a beachfront deck at Taupo Bay",
    points: [
      "Framed, frameless and mini post glass systems",
      "Decks, balconies, stairs, landings and commercial edges",
      "Clear, tinted or Etchlite frosted glass for privacy",
      "Aluminium powder coated to match your joinery",
      "Designed to the NZ Building Code and fixed to suit timber or concrete",
      "Measured, fabricated and installed by our own Auckland team",
    ],
    systemsHeading: "Glass balustrade systems we install",
    topRails: ["VRR", "VRE", "ART", "VRT", "LRS", "ARN", "Q25", "Q40"],
    topRailsIntro: "Framed glass takes an aluminium cap that clips over a glazing rail. Frameless glass can go without a rail, or take a round, slim aluminium or stainless cap pushed onto the glass.",
    systems: unex(["framed-glass", "frameless", "mini-post"]),
    faqs: [
      {
        q: "What is the difference between framed and frameless glass balustrades?",
        a: "Framed glass sits in aluminium posts and usually has a top rail, which makes it strong and good value on long runs. Frameless glass has no posts: the panels are held in a channel along the edge or on stainless standoffs, so nothing interrupts the view.",
      },
      {
        q: "Can I get frosted or privacy glass?",
        a: "Yes. We use Etchlite frosted glass where you want privacy, for example between neighbours on a balcony, and can combine it with clear glass on the same run.",
      },
      {
        q: "Do you do commercial glass balustrades?",
        a: "Yes. We have installed glass balustrades on schools, libraries, apartments, retirement villages and commercial buildings, and work with builders and architects on programme and compliance.",
      },
      QUOTE_FAQ,
    ],
    projectMatch: ["glass", "siena", "spectra", "avon", "panorama", "arena", "standoff", "channel", "etchlite"],
  },
  {
    path: "/aluminium-balustrades",
    navLabel: "Aluminium Balustrades",
    title: "Aluminium Balustrades Auckland | Baluster, Slat & Fin Systems | Balustrading Concepts",
    description:
      "Powder coated aluminium balustrades for Auckland decks, stairs and balconies: Unex Ascot, Windsor, Safa-Slat, Keston, Finline and Topline, designed, fabricated and installed by our team.",
    h1: "Aluminium Balustrades",
    tagline: "Baluster, slat and fin balustrades in powder coated aluminium, made and installed across Auckland",
    intro: [
      "Aluminium balustrades are strong, low maintenance and will not rot or rust. We fabricate and install the Unex aluminium range across Auckland, from classic balusters on a villa deck to postless fins on a modern balcony.",
      "Everything is powder coated to the colour you choose and designed to the NZ Building Code for the height and use of your deck, stair or balcony.",
    ],
    heroImage: "/images/site/gallery-1.jpg",
    heroAlt: "Finline aluminium balustrade on a Parnell home's balcony and exterior stairs",
    points: [
      "Baluster, slat, fin and postless systems",
      "Decks, stairs, balconies, ramps and walkways",
      "Powder coated in your choice of colour",
      "Matching handrails, privacy screens and gates",
      "Designed to the NZ Building Code",
      "Fabricated and installed by our own Auckland team",
    ],
    systemsHeading: "Aluminium balustrade systems we install",
    topRails: ["VRR", "VRE", "ART", "VRT"],
    systems: unex(["framed", "postless"]),
    faqs: [
      {
        q: "Which aluminium balustrade is best for a deck?",
        a: "Ascot is the popular, good value choice for decks and stairs. Finline gives a clean postless look on a deck edge, Keston a modern vertical fin, and Safa-Slat horizontal slats that double as a privacy screen.",
      },
      {
        q: "Can the balustrade match my fence and gates?",
        a: "Yes. We supply and install fencing and gates too, so we can carry the same colour and style from the deck to the boundary.",
      },
      {
        q: "Is aluminium balustrading suitable near the coast?",
        a: "Powder coated aluminium suits coastal homes well. Rinse it down with fresh water from time to time, as with any exterior metal, to keep the finish looking its best.",
      },
      QUOTE_FAQ,
    ],
    projectMatch: ["aluminium", "ascot", "windsor", "safa", "keston", "finline", "fineline", "topline", "slat", "handrail"],
  },
  {
    path: "/mini-post-glass-balustrades",
    // Matt (20 Dec): mini posts fall under glass balustrades and pool fencing, so the page is out of
    // the menus but stays live and in the sitemap; Balustrades, Glass Balustrades and Pool Fencing link to it.
    hidden: true,
    navLabel: "Mini Post Glass Balustrades",
    title: "Mini Post Glass Balustrades Auckland | Frameless Glass on Stainless Posts | Balustrading Concepts",
    description:
      "Frameless glass balustrades on Juralco Edgetec Matador mini posts: no holes in the glass, 2205 duplex stainless posts, 12 to 15 mm toughened or SentryGlas laminated glass. Installed across Auckland.",
    h1: "Mini Post Glass Balustrades",
    tagline: "Frameless-look glass on slim stainless mini posts, installed across Auckland",
    intro: [
      "A mini post balustrade carries the look of a frameless glass pool fence onto a deck or balcony. Each glass panel is clamped between two short stainless posts, so there are no holes or cut-outs in the glass and almost nothing in front of the view.",
      "We use the Juralco Edgetec Matador Series II system and install it across Auckland on timber decks, concrete slabs and balcony edges.",
    ],
    heroImage: "/images/juralco/mini-post.webp",
    heroAlt: "Frameless glass balustrade on black Juralco Matador mini posts with a slim top rail on a raised deck",
    points: [
      "No holes or cut-outs in the glass: each panel is clamped in two mini posts",
      "2205 duplex stainless steel posts, polished, satin or powder coated to a colour",
      "12 to 15 mm toughened glass or SentryGlas laminated glass",
      "Fixed on top of the deck or slab, or to the face of the edge",
      "Toughened glass balustrades get a slim interlinking top rail",
    ],
    faqs: [
      {
        q: "Does a mini post balustrade need a top rail?",
        a: "With toughened glass, yes: a slim interlinking rail runs along the top of the panels. With SentryGlas laminated glass the system can be designed without one.",
      },
      {
        q: "Can mini posts be face fixed?",
        a: "Yes. The posts can sit on top of the deck or slab, or be fixed to the face of the edge to keep the deck surface clear.",
      },
      {
        q: "Is mini post glass the same as a glass pool fence?",
        a: "It is the same look. A pool fence has its own rules (at least 1.2 m high with a self-closing, self-latching gate), which we design to when the glass is around a pool.",
      },
      QUOTE_FAQ,
    ],
    projectMatch: ["mini post"],
  },
  {
    path: "/gates",
    // Matt (13 Dec): gates are part of fencing jobs; keep the page searchable but out of the menus.
    hidden: true,
    navLabel: "Gates",
    title: "Aluminium & Glass Gates Auckland | Pedestrian, Driveway & Pool Gates | Balustrading Concepts",
    description:
      "Pedestrian, driveway and pool gates made to match your fence or balustrade in aluminium or glass, with self-closing, self-latching pool gates to NZBC F9. Supplied and installed across Auckland.",
    h1: "Gates",
    tagline: "Pedestrian, driveway and pool gates in aluminium and glass, made to match your fence",
    intro: [
      "A gate should match the fence it sits in. We make and install pedestrian, driveway and pool gates as part of our fencing, pool fencing and balustrade jobs, matched to the aluminium or glass around them, so the whole line looks like one job.",
      "We don't take on one-off gates on their own: ask us about a gate when you get a fence or balustrade quote.",
      "Pool gates close and latch by themselves and are at least 1.2 m high, as the Building Code (NZBC F9) requires.",
    ],
    heroImage: "/images/site/gallery-46.jpg",
    heroAlt: "Black aluminium fence and matching gate in front of a new Millwater home with Windsor balustrade on the balcony",
    points: [
      "Pedestrian and driveway gates",
      "Self-closing, self-latching pool gates to NZBC F9",
      "Aluminium gates to match Boundaryline fence panels",
      "Glass gates for frameless and mini post pool fences",
      "Powder coated to match your fence and balustrade",
      "Supplied and installed across Auckland",
    ],
    faqs: [
      {
        q: "What does a pool gate need to comply?",
        a: "A pool gate must close and latch by itself from any open position, open away from the pool, and be part of a barrier at least 1.2 m high. We supply the hinges and latches to suit and check it on install.",
      },
      {
        q: "Can you make a gate to match my existing fence?",
        a: "Usually, yes. Send us a photo and we'll tell you which panel and colour it is closest to.",
      },
      QUOTE_FAQ,
    ],
    projectMatch: ["gate", "pool fence", "fencing"],
  },
];
