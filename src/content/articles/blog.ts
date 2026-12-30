/**
 * Blog posts, newest first (Matt, 28 Dec 2026: "maybe we can get a blog going ... for better SEO").
 * Answer one question a customer really asks, lead with the answer, and take every rule from a
 * document listed under `sources`. Add a post here and its page, the blog list and the sitemap follow.
 */
import type { Article } from "./types";
import {
  ASSDA_TEA,
  B1_AS1,
  BARRIER_GUIDE,
  BPS,
  BRANZ_COAST,
  CONSENT_REVIEW,
  DULUX,
  EXEMPT_WORK,
  F4_AS1,
  F9_AS1,
  JURALCO_CARE,
  JURALCO_MANUAL,
  POOL_INSPECTORS,
  RNZ_POOLS,
  UNEX_FRAMELESS,
  determination,
} from "./sources";

export const POSTS: Article[] = [
  {
    slug: "seaside-balustrade-glass-or-aluminium",
    name: "Glass or aluminium balustrade by the sea?",
    title: "Balustrades by the Sea: Glass or Aluminium? | NZ",
    description:
      "Either can last near the coast if the metal is right. Which powder coat and stainless steel to ask for, how far the salt reaches, and how often to wash it.",
    h1: "Glass or aluminium balustrade by the sea?",
    answer:
      "Either can last, if the metal suits the site and you keep it washed. Salt mostly attacks metal, and a glass balustrade has metal in it too. So pick on the view, the wind and how much washing you'll do, then get the powder coat and the stainless steel right for how close you are to the water.",
    image: {
      src: "/images/site/gallery-43.jpg",
      alt: "Glass balustrade with green aluminium posts and top rail on a timber deck facing the beach",
      caption: "One of ours at Taupo Bay in Northland: glass between powder coated aluminium posts.",
    },
    blocks: [
      { kind: "h2", text: "Which one suits you?" },
      {
        kind: "list",
        items: [
          "**Glass** keeps the view and blocks the wind. Salt dries on it and shows, so expect to wash it more often to keep it looking good.",
          "**Aluminium** balusters, slats or fins let the wind through and don't show the salt as much. You look between the bars instead of through glass.",
        ],
      },
      {
        kind: "p",
        text: "If your place is exposed, ask about wind before you choose glass. The government's barrier guide says the wind load can be more than twice the usual design load for the panels. That can mean thicker glass or posts closer together.",
      },
      {
        kind: "photo",
        src: "/images/site/gallery-1.jpg",
        alt: "White aluminium fin balustrade along a terrace and down the outside stairs of a white house",
        caption: "Aluminium fins along the terrace and stairs on one of our jobs in Parnell, above the harbour.",
      },
      { kind: "h2", text: "How close counts as by the sea?" },
      {
        kind: "p",
        text: "Further back than most people think, and a surf beach is much harder on metal than a sheltered harbour. There is no single line, but these are the ones to know:",
      },
      {
        kind: "list",
        items: [
          "**100 metres from high tide:** closer than this, Dulux says Duralloy, a common powder coat, isn't suitable.",
          "**500 metres from the coast, harbours included, or 100 metres from an estuary or sheltered inlet:** the high salt zone (zone D) in NZS 3604, the standard for timber-framed houses. All of Waiheke is in it. Ask what your fixings are made of.",
          "**1 kilometre from calm salt water, or 5 kilometres from surf:** where stainless steel is most likely to get brown stains, so the grade and the washing matter.",
        ],
      },
      { kind: "h2", text: "Ask which powder coat it is" },
      {
        kind: "p",
        text: "Powder coat is the baked-on colour on the aluminium. Dulux makes several, and gives each one a distance from the high tide line. For a house:",
      },
      {
        kind: "list",
        items: [
          "**More than 100 metres away, in mild conditions:** Duralloy, with a 10 year warranty.",
          "**More than 10 metres away:** Duralloy +Plus, with a 15 year warranty, or Duratec.",
          "**Closer than that:** call Dulux first. Its Fluoroset range may suit some spots, such as harbours.",
        ],
      },
      {
        kind: "p",
        text: "Dulux counts the seashore, surf beaches, Waiheke and the other islands as severe, not mild. So skip plain Duralloy there, even if you're more than 100 metres back. Not sure which you are? Use Dulux's [SpecMap](https://www.duluxpowders.co.nz/spec-map-tool/) or call them on 0800 800 975.",
      },
      {
        kind: "note",
        title: "Check this on every quote",
        text: "Some balustrade makers supply Duralloy as standard, and others have moved up to Duralloy +Plus. If you're within 100 metres of high tide, or anywhere Dulux counts as severe, make sure the quote names one that suits. Each range has its own colours, so sort this out before you pick one.",
      },
      { kind: "h2", text: "Ask which stainless steel it is" },
      {
        kind: "p",
        text: "Screws, bolts, glass clamps and mini posts are usually stainless, and there are different grades. By the sea:",
      },
      {
        kind: "list",
        items: [
          "**304** is for places away from salt. The government's barrier guide says not to use it for balustrades on the coast.",
          "**316** is the least to accept near the coast, harbours included.",
          "**2205** is the next step up. It suits spots that get splashed, or that rain never washes. The mini posts we fit are 2205.",
        ],
      },
      {
        kind: "p",
        text: "Ask about the bolts that hold the balustrade to the deck too, because you won't see them once it's up. For the parts you do see, a mirror polish resists staining better than a satin one.",
      },
      {
        kind: "p",
        text: "Want black clamps or posts? Dulux doesn't give a warranty for its powder coat on stainless steel, so ask who stands behind the finish.",
      },
      { kind: "h2", text: "How to look after it" },
      {
        kind: "p",
        text: "Glass and aluminium balustrades need the same care. Makers differ, and washing is a condition of the warranty, so follow the instructions for yours. This routine covers the ones we checked, from Dulux and Juralco:",
      },
      {
        kind: "list",
        ordered: true,
        items: [
          "**Hose it down once a month** if you're within 1 kilometre of the sea.",
          "**Wash it every six months** with a soft brush, warm water and a mild detergent, then rinse. By a surf beach or on an island, make that every three months.",
          "**Start where the rain doesn't reach,** such as under a roof and below the rails. Dulux says sheltered spots can be at higher risk, because the rain doesn't wash the salt off.",
          "**Clean bare stainless steel every three months** with a cleaner marked suitable for stainless. The government's barrier guide recommends it.",
          "**Dry the glass** with a soft cloth so it doesn't spot.",
        ],
      },
      {
        kind: "p",
        text: "Don't use a water blaster, steel wool, bleach, turps or thinners. Keep sunscreen off the powder coat, because some kinds damage it.",
      },
      { kind: "h2", text: "Before you order" },
      {
        kind: "p",
        text: "Tell whoever is quoting how far you are from high tide, and if it's surf or harbour. Then get these in writing:",
      },
      {
        kind: "list",
        items: [
          "The name of the powder coat, that its warranty covers your site, and that a Dulux accredited coater is applying it if it's Dulux.",
          "The stainless grade for the clamps, the screws and the deck bolts.",
          "An engineer's producer statement (PS1) that covers the wind at your place.",
          "The washing you have to do to keep the warranties.",
        ],
      },
    ],
    faqs: [
      {
        q: "Does aluminium rust by the sea?",
        a: "It doesn't rust like steel, but salt can make small pits in bare aluminium. The powder coat keeps the salt off, so any end that is cut after coating needs sealing.",
      },
      {
        q: "Is frameless glass a bad idea near the beach?",
        a: "Not if it's designed for the wind at your place. There is less metal to look after, but every clamp matters. Ask for 316 or 2205 stainless, and check the clamps for rust and looseness when you wash them. If one is loose, keep people away from the glass and call your installer. Where the fall is 1 metre or more, frameless glass usually needs a top rail too.",
      },
      {
        q: "Are brown stains on stainless steel dangerous?",
        a: "Usually not. They are called tea staining, and they affect the look and not the strength. They do mean salt is sitting there, or the grade is too low for the site. Wash it more often, and get deep rust or rust around a bolt or clamp looked at.",
      },
      {
        q: "How long does a balustrade have to last by the sea?",
        a: "The same as anywhere else. The Building Code normally asks for 50 years from posts and rails, or 15 years where they are easy to reach and replace and you'd notice them failing. Being near the sea doesn't make that any shorter. That is the rule for the design, not a warranty, and it counts on you looking after it.",
      },
    ],
    sources: [BARRIER_GUIDE, BRANZ_COAST, ...DULUX, JURALCO_CARE, JURALCO_MANUAL, UNEX_FRAMELESS, ASSDA_TEA],
    product: { href: "/balustrades", label: "Balustrades" },
    related: [
      { href: "/glass-balustrades", label: "Our glass balustrades" },
      { href: "/aluminium-balustrades", label: "Our aluminium balustrades" },
      { href: "/blog/frameless-glass-balustrade-top-rail", label: "Do frameless glass balustrades need a top rail?" },
      { href: "/building-code/balustrades", label: "Balustrade height and gap rules" },
    ],
    published: "2026-12-30",
    updated: "2026-12-30",
  },
  {
    slug: "replace-balustrade-consent",
    name: "Do I need consent to replace an old balustrade?",
    title: "Do I Need Consent to Replace a Balustrade? | NZ",
    description:
      "Not on a low deck, and often not higher up if the new balustrade is much like the old one. When you do need a building consent, and what to ask the council.",
    h1: "Do I need consent to replace an old balustrade?",
    answer:
      "Not if nobody could fall more than 1.5 metres from the deck. Higher up, often not, if the new balustrade is much like the old one and goes in the same place. You'll usually need a consent if the old one rotted early or you're moving it, so ask your council before you order.",
    image: {
      src: "/images/site/gallery-25.jpg",
      alt: "Glass balustrade with slim charcoal posts along the edge of a weathered timber deck",
    },
    blocks: [
      { kind: "h2", text: "Low deck? No consent needed" },
      {
        kind: "p",
        text: "If nobody could fall more than 1.5 metres from the deck, even if it collapsed, work on it doesn't need a building consent. That includes any kind of balustrade, as long as it meets the Building Code. Here is [how to measure your deck](/blog/low-deck-balustrade-or-consent).",
      },
      {
        kind: "p",
        text: "A balustrade that is also your pool fence is different, whatever the height. Start with the [pool fence guide](/building-code/pool-fences).",
      },
      { kind: "h2", text: "Higher deck or balcony? It depends on the job" },
      {
        kind: "p",
        text: "This is our reading of the rules, so check with your council before you order. A consent is:",
      },
      {
        kind: "list",
        items: [
          "**Usually not needed** to swap a broken panel or a few balusters for the same, or to put up a new balustrade much like the old one in the same place.",
          "**Could go either way** if you're changing to a different kind, such as balusters to frameless glass.",
          "**Usually needed** if the old balustrade rotted or rusted early, if you're moving it, or if you're making the deck bigger.",
        ],
      },
      { kind: "h2", text: "What the rule says" },
      {
        kind: "p",
        text: "The Building Act has a list of work you can do without a consent. The first thing on it is repairs and replacements. These are the main tests for a replacement:",
      },
      {
        kind: "list",
        items: [
          "The new one is **comparable** to the old one.",
          "It goes in the **same position**.",
          "You aren't replacing all or most of something the building relies on for its structure or its fire safety. A balustrade post that also holds up a roof would be one.",
          "The old one didn't fail before it should have.",
        ],
      },
      {
        kind: "note",
        title: "Why we say ask first",
        text: "MBIE, the government department that looks after the building rules, has a guide to the list. It talks about roofs, cladding and windows but doesn't mention balustrades, and we couldn't find a ruling on a simple swap. Your council might see it differently from us.",
      },
      { kind: "h2", text: "What counts as comparable?" },
      {
        kind: "p",
        text: "It doesn't have to be identical. MBIE looks at whether the new one is in the same place, does the same job, suits the materials around it and is about as complicated to put together. A different material can still pass. In 2024 MBIE accepted steel cladding in place of old bitumen sheets. In 2025 it said plastic sheet cladding wouldn't be comparable to timber weatherboards, because it goes together differently.",
      },
      {
        kind: "p",
        text: "For a balustrade, we'd say new posts and rails fixed to the same part of the deck are a close match. Frameless glass where there used to be posts is a different system. It pushes on the deck edge in a different way, so expect more questions.",
      },
      { kind: "h2", text: "What if the old one rotted?" },
      {
        kind: "p",
        text: "Then its age matters. Balustrade posts and rails normally have to last 50 years. That can drop to 15 years where they are easy to reach and replace, and you'd notice them failing. If yours didn't last as long as it had to, the exemption doesn't cover repairing or replacing it.",
      },
      {
        kind: "p",
        text: "So if it rotted in under 15 years, plan on needing a consent. Between 15 and 50 years it depends how it was built, so ask the council which limit applies to yours.",
      },
      {
        kind: "p",
        text: "“Like for like” isn't enough on its own. A Bay of Plenty owner was told that, and that no consent was needed, before a job that included rebuilding an upstairs balcony and its balustrade. The outside walls had to last 15 years. MBIE decided in 2014 that water had almost certainly got in sooner, so the work did need a consent.",
      },
      { kind: "h2", text: "Does the new one have to meet today's rules?" },
      {
        kind: "p",
        text: "Yes, with or without a consent. At a house, the usual way to comply is at least 1000 mm high on a deck and 900 mm on stairs, with no gap a 100 mm ball could pass through. The rest is in our [balustrade rules guide](/building-code/balustrades).",
      },
      {
        kind: "p",
        text: "That means you can't copy an old balustrade that is too low or has wide gaps. None of the rulings we read say whether a higher one still counts as comparable, so tell the council if yours has to change.",
      },
      {
        kind: "p",
        text: "Taking a balustrade off for deck repairs and putting the same one back can be treated differently. In 2009 the owner of a 1990 house was allowed to do that, on a job that was going through a building consent, even though the gaps were too wide for the current rules. The ruling still strongly suggested making it safer.",
      },
      { kind: "h2", text: "Before the old one comes off" },
      {
        kind: "list",
        ordered: true,
        items: [
          "**Take photos,** with a tape measure showing the height, the gaps and how it is fixed. In a 2025 case the owner and the council disagreed about what the old cladding had been, so MBIE couldn't say if the new work was comparable.",
          "**Find out how old it is.** Your council's property file may have the original consent.",
          "**Check the deck edge.** Look for soft or split timber where the posts are fixed. Replacing joists is a bigger job and may need a consent of its own.",
          "**Ask the council if you need a consent.** Send the photos, say what you want to put up, and get the answer in writing. The decision is yours, and some councils won't confirm it. If you're still not sure, apply for a consent, or ask the council for a discretionary exemption.",
          "**Ask your installer for a producer statement (PS1).** It is an engineer's written word that the design is strong enough. It should cover the height of the balustrade and what it is fixed to.",
        ],
      },
      {
        kind: "p",
        text: "Afterwards, send the council your photos and paperwork for your property file, which helps when you sell. There may be a fee, and it doesn't mean they have checked the work.",
      },
      {
        kind: "note",
        title: "The consent rules may change",
        text: "In October 2026 the government started looking at whether more low-risk work could go ahead without a consent. The review is due to report to ministers in early 2027. Until something changes, today's rules apply.",
      },
    ],
    faqs: [
      {
        q: "Can I replace my balustrade with glass without a consent?",
        a: "Yes, if nobody could fall more than 1.5 metres from the deck and it isn't also your pool fence. Higher than that, it depends how close the glass one is to what was there. Glass framed between posts is closer to a balustrade with posts than frameless glass is. Ask your council before you order.",
      },
      {
        q: "Do I have to replace an old balustrade that is lower than 1000 mm?",
        a: "Usually not, if it met the rules when it was built and you leave it alone. Once you replace it, the new one has to meet the current Building Code.",
      },
      {
        q: "What if it was replaced without a consent and needed one?",
        a: "The council can issue a notice to fix. You can apply for a certificate of acceptance, but the council can say no. In 2011 Auckland Council was backed when it refused one for repairs to a leaking tiled deck.",
      },
    ],
    sources: [
      EXEMPT_WORK,
      F4_AS1,
      BARRIER_GUIDE,
      determination(2025, "054", "what comparable means, and proof of what was there before", "31 October 2025"),
      determination(2024, "019", "replacing cladding with a different material", "30 April 2024"),
      determination(2014, "002", "balcony and cladding repairs done without a consent", "22 January 2014"),
      determination(2011, "081", "a certificate of acceptance refused for deck repairs", "9 September 2011"),
      determination(2009, "60", "putting existing barriers back after deck repairs", "4 August 2009"),
      CONSENT_REVIEW,
    ],
    product: { href: "/balustrades", label: "Balustrades" },
    related: [
      { href: "/blog/low-deck-balustrade-or-consent", label: "Low deck? When you need a balustrade and when you need consent" },
      { href: "/building-code/balustrades", label: "Balustrade height and gap rules" },
    ],
    published: "2026-12-29",
    updated: "2026-12-29",
  },
  {
    slug: "low-deck-balustrade-or-consent",
    name: "Low deck? When you need a balustrade and when you need consent",
    title: "Do I Need a Balustrade or Consent for a Low Deck? | NZ",
    description:
      "From 1 metre a deck needs a balustrade. Over 1.5 metres, building the deck needs a consent too. How to measure yours, including on a slope, with a 2025 MBIE ruling.",
    h1: "Low deck? When you need a balustrade and when you need consent",
    answer:
      "They are two different heights. If someone could fall 1 metre or more from the deck, it needs a balustrade. If they could fall more than 1.5 metres, the deck needs a building consent too. In between, you need the balustrade but usually not the consent.",
    image: { src: "/images/site/gallery-60.jpg", alt: "Aluminium balustrade around a timber deck at an Auckland home" },
    blocks: [
      {
        kind: "table",
        head: ["How far someone could fall", "Balustrade", "Building consent"],
        rows: [
          ["Less than 1 m", "Not required", "Usually not"],
          ["1 m to 1.5 m", "Required", "Usually not"],
          ["More than 1.5 m", "Required", "Required"],
        ],
      },
      { kind: "h2", text: "Why the two heights are different" },
      {
        kind: "p",
        text: "The 1 metre rule comes from Building Code clause F4, which is about people falling. The 1.5 metre rule comes from a list in the Building Act of jobs you can do without asking the council first.",
      },
      {
        kind: "p",
        text: "Skipping the consent doesn't skip the Code. A deck you build without consent still has to meet it, and that includes the balustrade. If it doesn't, the council can tell you to fix it.",
      },
      { kind: "h2", text: "How to measure your deck" },
      {
        kind: "list",
        ordered: true,
        items: [
          "Walk round the deck and find the place where the ground is furthest below it.",
          "Measure straight down from the top of the decking to the ground there. Look out for drops just past the edge, such as a retaining wall or a driveway cut.",
          "Use the biggest number. At 1 metre or more, that part of the deck needs a balustrade. Over 1.5 metres, the deck needs a building consent as well.",
        ],
      },
      { kind: "h2", text: "What if the ground slopes away?" },
      {
        kind: "p",
        text: "A steep bank can add to the fall, because someone who lands on it keeps going. A gentle slope doesn't.",
      },
      {
        kind: "p",
        text: "MBIE ruled on this in December 2025. An Auckland deck stood between 800 mm and 1.42 metres above sloping ground. The council counted the whole hillside and said the owner needed a consent. MBIE disagreed. The ground averaged about 15°, which isn't steep enough for someone to keep tumbling, so the deck didn't need one. Earlier rulings where the slope did matter were about banks closer to 45°. If yours is somewhere in between, ask the council before you build.",
      },
      {
        kind: "p",
        text: "That deck was still over 1 metre at its highest, so it still needed a barrier.",
      },
      { kind: "h2", text: "Under 1 metre? You still have choices" },
      {
        kind: "p",
        text: "The Code doesn't ask for a balustrade on a low deck, but plenty of people fit one anyway. It is worth it if small children or older people use the deck, or if there is something hard to land on.",
      },
      {
        kind: "p",
        text: "If you'd rather keep it open, a full-width step makes the edge easier to see and shortens the drop.",
      },
      {
        kind: "note",
        title: "Before you build",
        text: "Consent isn't the only check. Your council's plan can limit how close a deck comes to the boundary and how much of the section you cover. If there is a pool or spa on the deck, the [pool fence rules](/building-code/pool-fences) apply too, whatever the height.",
      },
      { kind: "h2", text: "Need a balustrade?" },
      {
        kind: "p",
        text: "At a house it has to be at least 1000 mm high with no gap a 100 mm ball could pass through. The rest is in our [balustrade rules guide](/building-code/balustrades). Send us a photo and the length of each side and we'll suggest what suits.",
      },
    ],
    faqs: [
      {
        q: "How high can a deck be without a balustrade in NZ?",
        a: "Up to the point where someone could fall 1 metre. From 1 metre up, Building Code clause F4 asks for a barrier.",
      },
      {
        q: "How high can I build a deck without consent in NZ?",
        a: "As long as nobody could fall more than 1.5 metres from it, even if it collapsed. The deck still has to meet the Building Code, and your council's plan may have its own limits.",
      },
    ],
    sources: [
      F4_AS1,
      EXEMPT_WORK,
      determination(2025, "062", "whether a deck on a slope needed a building consent", "11 December 2025"),
    ],
    product: { href: "/balustrades", label: "Balustrades" },
    related: [
      { href: "/building-code/balustrades", label: "Balustrade height and gap rules" },
      { href: "/designer?for=balustrade", label: "Design your balustrade in 3D" },
    ],
    published: "2026-12-28",
    updated: "2026-12-28",
  },
  {
    slug: "pool-fence-inspection-checklist",
    name: "Pool inspection coming up? Eight things to check first",
    title: "Pool Fence Inspection Checklist NZ | 8 Things to Check",
    description:
      "Eight checks to do on your pool fence before the council inspector comes, with the sizes to measure and what happens if it doesn't pass.",
    h1: "Pool inspection coming up? Eight things to check first",
    answer:
      "Start with the gate. When RNZ asked Auckland Council in 2023, about a quarter of the pools it had checked failed, and faulty gates were the most common reason. You can check most of what an inspector looks at with a tape measure in ten minutes.",
    image: {
      src: "/images/articles/pool-gate.webp",
      alt: "Closed gate in a frameless glass pool fence on black mini posts, seen from the pool side",
    },
    blocks: [
      {
        kind: "p",
        text: "Home pools have to be inspected at least once every three years. These sizes are from Acceptable Solution F9/AS1, the usual way to meet the rules. Older pools can be different, which we cover below.",
      },
      { kind: "h2", text: "The eight checks" },
      {
        kind: "list",
        ordered: true,
        items: [
          "**The gate shuts by itself.** Try it from wide open, from halfway, and resting against the latch. It has to close and latch every time without a push.",
          "**The gate opens away from the pool,** and there is nothing that could prop it open.",
          "**A child outside can't reach the latch.** The release is at least 1500 mm above the ground, or it is on the pool side behind a shield.",
          "**The fence is at least 1200 mm high.** Measure from the ground outside, where the fence is shortest. That is usually where the ground is highest, such as new paving or a garden bed built up against it.",
          "**No gap lets a 100 mm ball through.** Check under the fence and beside the posts and the gate, where the ground may have worn away.",
          "**There is nothing to climb outside the fence.** Move pot plants, chairs, toys and barbecues so nothing sits within 1200 mm of the top. Trees, pool pumps and heat pumps count too.",
          "**A fence on the boundary is at least 1800 mm high from your side,** with the top part too smooth for a child to climb down. Our [pool fence guide](/building-code/pool-fences) shows where to measure.",
          "**Doors and windows onto the pool still do their job.** Door closers and latches work, alarms have power, and window stays stop at 100 mm.",
        ],
      },
      {
        kind: "p",
        text: "While you're there, give the posts a push and look for rust at the hinges and latch. A fence that has gone loose is worth fixing now.",
      },
      { kind: "h2", text: "What if your pool is older?" },
      {
        kind: "p",
        text: "The current rules came in at the start of 2017. An older pool can be checked against the rules in force when it was built with consent, instead of today's. Find your consent papers before the inspection, because they show which rules apply to you.",
      },
      {
        kind: "note",
        title: "Signed off once isn't signed off forever",
        text: "In October 2026 MBIE looked at a boundary fence that was 1800 mm high from the neighbour's side but only 1500 mm from the pool side. The council had signed it off in 2023. It still didn't comply.",
      },
      { kind: "h2", text: "What happens if it doesn't pass?" },
      {
        kind: "p",
        text: "The inspector tells you what needs fixing. If it isn't fixed, the council can issue a notice to fix, which is a legal order. Often it is something small, such as a gate closer that has lost its spring. If the gate itself is past it, we make self-closing [pool gates](/gates) to match our fences.",
      },
      {
        kind: "p",
        text: "If the fence itself is the problem, talk to the council before you replace it. New pool fences need a building consent, and the new one has to meet today's rules.",
      },
      { kind: "h2", text: "Who does the inspection?" },
      {
        kind: "p",
        text: "You can use the council, or choose an independently qualified pool inspector from MBIE's register. Either way there is usually a fee. A small spa with a complying child-safe cover doesn't need the three-yearly inspection.",
      },
    ],
    faqs: [
      {
        q: "How often does a pool fence need to be inspected in NZ?",
        a: "At least once every three years. A small heated pool, such as a spa of 5 m² or less, doesn't need it if it has a child-safe cover that meets the rules.",
      },
      {
        q: "Can I have pot plants next to my pool fence?",
        a: "Not outside the fence where a child could use them to climb. Keep anything climbable at least 1200 mm away from the top of the fence.",
      },
    ],
    sources: [
      F9_AS1,
      RNZ_POOLS,
      determination(2026, "037", "height of a pool barrier on a boundary", "14 October 2026"),
      determination(2026, "001", "three-yearly inspections and which rules apply to an older pool", "7 January 2026"),
      POOL_INSPECTORS,
      EXEMPT_WORK,
    ],
    product: { href: "/pool-fencing", label: "Pool fencing" },
    related: [
      { href: "/building-code/pool-fences", label: "All the pool fence rules" },
      { href: "/designer?for=pool", label: "Design your pool fence in 3D" },
    ],
    published: "2026-12-28",
    updated: "2026-12-28",
  },
  {
    slug: "frameless-glass-balustrade-top-rail",
    name: "Do frameless glass balustrades need a top rail?",
    title: "Do Frameless Glass Balustrades Need a Top Rail in NZ?",
    description:
      "Usually yes where the fall is 1 metre or more, unless the glass is laminated and proven to stay up once broken. Why, and what to ask your glass supplier.",
    h1: "Do frameless glass balustrades need a top rail?",
    answer:
      "Usually, yes. Where someone could fall 1 metre or more, frameless glass needs a rail linking the panels together. The way to do without one is laminated glass that has been shown to stay standing after both layers break.",
    image: {
      src: "/images/juralco/mini-post.webp",
      alt: "Frameless glass balustrade on black mini posts with a slim rail along the top",
      caption: "Illustration of mini post glass with a slim interlinking rail.",
    },
    blocks: [
      { kind: "h2", text: "What the rail is for" },
      {
        kind: "p",
        text: "In a frameless balustrade the glass is the structure. It is toughened, so it is hard to break, but when it does break the whole panel drops out in small pieces. Without a rail there is nothing left between you and the edge.",
      },
      {
        kind: "p",
        text: "The interlinking rail runs along the top from panel to panel. If one panel goes, the rail is still held by the glass on each side, and it has to be strong enough to lean on across the gap.",
      },
      { kind: "h2", text: "When can you leave it off?" },
      {
        kind: "p",
        text: "Laminated safety glass is two sheets bonded to a clear layer in the middle. When it breaks, the pieces stay stuck to that layer. The rules let it go without an interlinking rail if it is one of these:",
      },
      {
        kind: "list",
        items: [
          "Fitted with a top capping, corner brackets or another proven system.",
          "Held along two or three edges.",
          "Made with a stiff middle layer, and physically tested.",
        ],
      },
      {
        kind: "p",
        text: "In each case it also has to hold a set load, without bending more than 250 mm, with **both** sheets broken. Ordinary laminated glass standing in a channel doesn't pass just because it is laminated.",
      },
      {
        kind: "p",
        text: "On toughened glass, a trim cap isn't the same thing as an interlinking rail. The rail has to be designed to carry the load across a missing panel.",
      },
      {
        kind: "table",
        head: ["Balustrade", "Interlinking rail"],
        rows: [
          ["Frameless toughened glass, fall of 1 m or more", "Needed"],
          ["Frameless laminated glass, proven to stay up when broken", "Not needed"],
          ["Framed glass, held in posts and rails", "Not needed, because the frame is the barrier"],
          ["Glass pool fence on level ground, no 1 m fall", "Not needed"],
        ],
      },
      { kind: "h2", text: "Has the rule changed?" },
      {
        kind: "p",
        text: "The rule started in 2016 and it still applies, but it has moved. It used to be in B1/AS1. The last version that held it expired at the end of July 2026, and the current B1/AS1 points to MBIE's Building Product Specifications instead. If a quote or an old spec sheet refers to an earlier version, ask for one that uses the current documents.",
      },
      { kind: "h2", text: "What to ask your supplier" },
      {
        kind: "list",
        items: [
          "Is the glass toughened, or toughened and laminated? How thick is it?",
          "If there is no top rail, can I see the test results for this system?",
          "Were the tests done on panels as narrow as mine? Results don't carry over to narrower panels than the ones tested.",
          "Does the producer statement (PS1) cover my height and what it is fixed to?",
        ],
      },
      {
        kind: "note",
        title: "Already have frameless glass without a rail?",
        text: "The 2016 change was for new work, so an existing balustrade doesn't have to be upgraded because of it. It is still worth having it looked at, because toughened glass with no rail leaves an open edge if a panel breaks. If you replace it, the new one has to meet today's rules.",
      },
      { kind: "h2", text: "Does the rail spoil the view?" },
      {
        kind: "p",
        text: "Less than people expect. The interlinking rails we fit range from a slim one that sits over the glass edge to a wider one that is comfortable to lean on. You can see both on our [glass balustrades page](/glass-balustrades), or try them on your own deck in the [online designer](/designer?for=balustrade).",
      },
    ],
    faqs: [
      {
        q: "Can I have a frameless glass balustrade with no top rail in NZ?",
        a: "Yes, if the glass is toughened or heat-strengthened laminated safety glass in a system proven to stay up and hold a load with both layers broken. Frameless toughened glass on its own needs an interlinking rail where the fall is 1 metre or more.",
      },
      {
        q: "Does a glass pool fence need a top rail?",
        a: "Not if nobody could fall 1 metre or more beside it. If the pool fence is also at the edge of a drop that high, the balustrade rules apply too.",
      },
    ],
    sources: [BPS, B1_AS1, F4_AS1],
    product: { href: "/glass-balustrades", label: "Glass balustrades" },
    related: [
      { href: "/building-code/balustrades", label: "Balustrade height and gap rules" },
      { href: "/mini-post-glass-balustrades", label: "Mini post glass balustrades" },
    ],
    published: "2026-12-28",
    updated: "2026-12-28",
  },
];

export const postPath = (slug: string) => `/blog/${slug}`;

export const post = (slug: string): Article | undefined => POSTS.find((p) => p.slug === slug);
