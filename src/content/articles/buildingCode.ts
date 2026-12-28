/**
 * Building Code guides, one for each product (Matt, 28 Dec 2026: "something we should have for all
 * our products ... for better SEO as well"). Every number here was read in the document named under
 * `sources`, not taken from memory or from another company's site. Keep it that way.
 */
import type { Article, Fact } from "./types";
import {
  AUCKLAND_PLAN,
  B1_AS1,
  BARRIER_GUIDE,
  BPS,
  COUNCIL_POOLS,
  D1_AS1,
  EXEMPT_WORK,
  F4_AS1,
  F9_AS1,
  FENCING_LAW,
  POOL_INSPECTORS,
  determination,
} from "./sources";

const CHECKED = "2026-12-28";

const BALUSTRADE_FACTS: Fact[] = [
  { value: "1 m", label: "A fall this high or more needs a balustrade" },
  { value: "1000 mm", label: "Minimum height on a home's deck or balcony" },
  { value: "900 mm", label: "Minimum on stairs, measured up from the nosings" },
  { value: "100 mm", label: "A ball this size must not fit through, except the triangle at each stair" },
];

const POOL_FACTS: Fact[] = [
  { value: "1200 mm", label: "Minimum height, measured from outside the pool area" },
  { value: "1800 mm", label: "Minimum on a boundary, measured from the pool side" },
  { value: "100 mm", label: "A ball this size must not fit through or under" },
  { value: "3 years", label: "Longest time between council inspections" },
];

export const CODE_GUIDES: Article[] = [
  {
    slug: "balustrades",
    name: "Balustrades",
    title: "Balustrade Height & Building Code Rules NZ | Balustrading Concepts",
    description:
      "When a balustrade is needed in New Zealand, how high it has to be, the biggest gap allowed and what glass needs. Plain rules, checked against F4/AS1.",
    h1: "Balustrade height and Building Code rules",
    answer:
      "You need a balustrade wherever someone could fall 1 metre or more. At a house it has to be at least 1000 mm high on a deck or balcony and 900 mm on stairs, and the gaps have to be too small for a 100 mm ball, apart from the triangle at each stair.",
    image: { src: "/images/site/gallery-61.jpg", alt: "Green aluminium Windsor balustrade around a timber deck" },
    facts: BALUSTRADE_FACTS,
    blocks: [
      { kind: "diagram", id: "balustrade", caption: "The main sizes for a deck or balcony at a house." },
      { kind: "h2", text: "When do you need a balustrade?" },
      {
        kind: "p",
        text: "Building Code clause F4 asks for a barrier wherever people could fall 1 metre or more from a floor, an opening or a sudden change in level. That covers decks, balconies, stairs, landings and mezzanines. It can include the top of a retaining wall, if people are likely to be there.",
      },
      {
        kind: "p",
        text: "What matters is the drop, not whether you needed a building consent. Some decks can be built without a consent and still need a balustrade. We explain that in [Low deck? When you need a balustrade and when you need consent](/blog/low-deck-balustrade-or-consent).",
      },
      { kind: "h2", text: "How high does a balustrade have to be?" },
      {
        kind: "table",
        head: ["Where", "Minimum height"],
        rows: [
          ["Home: deck, balcony, or edge of an upstairs floor", "1000 mm"],
          ["Home: stairs, ramps and the landings between flights", "900 mm"],
          ["Other buildings, and shared areas of apartments: stairs and ramps", "900 mm"],
          ["Other buildings, and shared areas of apartments: everywhere else", "1100 mm"],
          ["Within 530 mm of the front of fixed seating, such as a theatre", "800 mm"],
        ],
      },
      {
        kind: "p",
        text: "Measure from the finished floor. On stairs, measure straight up from the line of the nosings. Carpet and vinyl don't count, but a thicker layer added later, such as deck tiles, raises the floor and leaves the balustrade that much lower.",
      },
      { kind: "h2", text: "How big can the gaps be?" },
      {
        kind: "list",
        items: [
          "**Everywhere except the triangle at each stair:** a 100 mm ball must not pass through. That includes the gap under the bottom rail on a deck.",
          "**That triangle,** between the tread, the riser and the bottom rail: a 150 mm ball must not pass through.",
        ],
      },
      {
        kind: "p",
        text: "These sizes are for homes, and for other places where children under 6 are likely to be.",
      },
      { kind: "h2", text: "Could a child climb it?" },
      {
        kind: "p",
        text: "A home always counts as somewhere children will be. MBIE's guidance is no footholds between 150 mm and 760 mm above the floor.",
      },
      {
        kind: "list",
        items: [
          "**Upright bars and fins** are the hardest to climb.",
          "**Glass and solid panels** work well. If they sit on a ledge, it can be no more than 15 mm deep unless it is sloped.",
          "**Horizontal slats** are fine when the gaps between them are 15 mm or less, which is too small for a foot.",
          "**Widely spaced wires or rails** can be climbed like a ladder. They aren't one of the patterns F4/AS1 shows for homes, so they would have to be proven another way.",
        ],
      },
      {
        kind: "p",
        text: "Think about what stands beside it too. A planter, a bench or a heat pump against the balustrade can give a child a step up.",
      },
      { kind: "h2", text: "What does a glass balustrade need?" },
      {
        kind: "p",
        text: "Glass that people could fall against has to meet the New Zealand standard for it, NZS 4223.3. Where the glass itself does the holding, as in a frameless balustrade, and the fall is 1 metre or more, it also needs a rail linking the panels. The exception is laminated safety glass shown to stay up after it breaks. More in [Do frameless glass balustrades need a top rail?](/blog/frameless-glass-balustrade-top-rail)",
      },
      { kind: "h2", text: "How strong, and how long does it have to last?" },
      {
        kind: "p",
        text: "Clause B1 covers strength. A balustrade has to hold people leaning on it as well as the wind, and a place where crowds gather is designed for far more than a home. The fixings and the deck edge matter as much as the balustrade.",
      },
      {
        kind: "p",
        text: "Clause B2 covers how long it lasts. Posts and rails normally have to last 50 years. That can drop to 15 years where they are easy to reach and replace, and a failure would be noticed.",
      },
      {
        kind: "note",
        title: "Paperwork to ask for",
        text: "A producer statement for the design (a PS1) is an engineer's written word that the posts, glass and fixings are strong enough for the job. Ask your supplier for it before the consent goes in, and check that it covers your height, post spacing and what you are fixing to.",
      },
    ],
    faqs: [
      {
        q: "What is the minimum balustrade height in NZ?",
        a: "At a house, 1000 mm on decks, balconies and upper floors, and 900 mm on stairs. In other buildings and the shared areas of apartments it is 1100 mm, or 900 mm on stairs and ramps. These are the heights in Acceptable Solution F4/AS1.",
      },
      {
        q: "Does a deck under 1 metre need a balustrade?",
        a: "Clause F4 doesn't ask for one if nobody could fall as far as 1 metre. Check the highest point, because ground that slopes away can take part of a low deck past 1 metre.",
      },
      {
        q: "Can I have a balustrade with horizontal slats?",
        a: "Yes. F4/AS1 shows horizontal slats for homes as long as the gaps between them are no more than 15 mm.",
      },
    ],
    sources: [F4_AS1, B1_AS1, BPS, BARRIER_GUIDE],
    product: { href: "/balustrades", label: "Balustrades" },
    related: [
      { href: "/blog/replace-balustrade-consent", label: "Replacing an old balustrade: do I need consent?" },
      { href: "/building-code/handrails", label: "Stair handrail rules" },
      { href: "/designer?for=balustrade", label: "Design your balustrade in 3D" },
    ],
    published: CHECKED,
    updated: CHECKED,
  },
  {
    slug: "handrails",
    name: "Handrails",
    title: "Stair Handrail Rules NZ | Height & Building Code",
    description:
      "Which stairs need a handrail in New Zealand, how high it goes, where it starts and stops, and what shape it can be. Plain rules, checked against D1/AS1.",
    h1: "Stair handrail rules in New Zealand",
    answer:
      "Most stairs need a handrail on at least one side, with the top of the rail 900 mm to 1 metre above the stair nosings. At home you can leave it off a stair with only two or three risers.",
    image: { src: "/images/site/gallery-53.jpg", alt: "Green aluminium balustrade and handrail on concrete steps to a front door" },
    facts: [
      { value: "900 to 1000 mm", label: "Top of the rail above the stair nosings" },
      { value: "1 side", label: "At least, on a normal home stair" },
      { value: "45 to 60 mm", label: "Clear space between the rail and the wall" },
      { value: "80 mm", label: "Widest the rail can be across the top" },
    ],
    blocks: [
      { kind: "diagram", id: "stair", caption: "Handrail height and length on a home stair." },
      { kind: "h2", text: "Which stairs need a handrail?" },
      {
        kind: "p",
        text: "Clause D1 asks for handrails that are smooth, easy to reach and easy to grip. Acceptable Solution D1/AS1 sets out where they go. Count the risers, which are the upright faces of the steps.",
      },
      {
        kind: "table",
        head: ["Stair", "Handrail"],
        rows: [
          ["Any stair with two or three risers, inside or leading to a home", "Can be left off"],
          ["Other stairs up to 2 m wide", "At least one side"],
          ["Other outdoor steps wider than 2 m that are mainly a feature, such as steps to a deck", "At least one"],
          ["Other stairs wider than 2 m", "Both sides, and one down the middle if wider than 4 m"],
          ["Accessible stairs, built for people with disabilities to use", "Both sides"],
        ],
      },
      { kind: "h2", text: "How high should a handrail be?" },
      {
        kind: "p",
        text: "Between 900 mm and 1 metre, measured straight up from the line of the nosings to the top of the rail. Keep the rail on the same slope as the stair. Where the rail sits on top of a stair balustrade, it can rise to 1100 mm on a landing between flights.",
      },
      { kind: "h2", text: "Where does it start and stop?" },
      {
        kind: "list",
        items: [
          "Start no further up than the second riser from the bottom.",
          "Run the full length of the stair. At home, a newel post can interrupt it.",
          "On accessible stairs, carry on level for at least 300 mm past each end.",
        ],
      },
      { kind: "h2", text: "What shape and size works?" },
      {
        kind: "list",
        items: [
          "Flat or curved on top, with rounded edges.",
          "At least 20 mm wide, and no more than 80 mm across the top surface.",
          "45 to 60 mm clear of the wall, so knuckles don't hit it. Use the full 60 mm beside brick or rough plaster.",
          "Brackets placed so your hand can slide along without hitting them.",
        ],
      },
      {
        kind: "p",
        text: "For accessible stairs, D1/AS1 shows a round rail between 32 mm and 50 mm across. It is a comfortable size for a home as well.",
      },
      { kind: "h2", text: "Is a handrail the same as a balustrade?" },
      {
        kind: "p",
        text: "No. A handrail is there to hold. A balustrade is there to stop a fall. If the open side of the stair drops 1 metre or more, you need a [balustrade at least 900 mm high](/building-code/balustrades) with small enough gaps. One rail can do both jobs if it sits on top of the balustrade at the right height and is easy to grip.",
      },
      {
        kind: "note",
        title: "Don't fix a rail to plasterboard alone",
        text: "Clause D1 also asks for handrails to be strong and stiff enough to lean on. The brackets need to go into studs, solid blocking or masonry.",
      },
    ],
    faqs: [
      {
        q: "What height should a stair handrail be in NZ?",
        a: "The top of the rail should be 900 mm to 1 metre above the line of the stair nosings, measured straight up. That is the height in Acceptable Solution D1/AS1.",
      },
      {
        q: "Do three steps need a handrail?",
        a: "Count the risers, not the treads. At home, a stair with two or three risers can go without. Three treads up to a deck usually means four risers, and that needs a handrail on at least one side.",
      },
      {
        q: "Do I need a handrail on both sides of the stairs?",
        a: "Not on a normal home stair up to 2 metres wide, where one side is enough. Accessible stairs and accessible ramps steeper than 1 in 20 need one on both sides.",
      },
    ],
    sources: [D1_AS1, F4_AS1],
    product: { href: "/aluminium-balustrades", label: "Aluminium balustrades and handrails" },
    related: [{ href: "/building-code/balustrades", label: "Balustrade height and gap rules" }],
    published: CHECKED,
    updated: CHECKED,
  },
  {
    slug: "pool-fences",
    name: "Pool fences",
    title: "Pool Fence Rules NZ | Height, Gates & Inspections",
    description:
      "New Zealand pool fence rules in plain words: height, gaps, gates, boundary fences, doors from the house, consent and three-yearly inspections. Checked against F9/AS1.",
    h1: "Pool fence rules in New Zealand",
    answer:
      "A home pool or spa that can hold 400 mm of water or more needs a barrier that keeps out children under 5. A pool fence has to be at least 1200 mm high, or 1800 mm if it is on the boundary, with a gate that shuts and latches by itself and opens away from the pool.",
    image: { src: "/images/articles/pool-fence-deck.webp", alt: "Frameless glass pool fence and gate on black mini posts, on a timber deck beside a small tiled pool" },
    facts: POOL_FACTS,
    blocks: [
      { kind: "diagram", id: "pool", caption: "Outside the fence, keep a 1200 mm sweep from the top clear of anything a child could climb." },
      { kind: "h2", text: "Which pools need a fence?" },
      {
        kind: "p",
        text: "Clause F9 covers pools at a home, or on land used with one, that can hold water 400 mm deep or more. That includes in-ground and above-ground pools, spas and portable pools, whenever there is water in them.",
      },
      {
        kind: "p",
        text: "A spa or hot tub of 5 m² or less can use a lockable child-safe cover instead of a fence, if its walls are at least 760 mm high all the way round and can't be climbed. With a cover that meets the rules you don't need a building consent or the three-yearly inspections.",
      },
      { kind: "h2", text: "What does the fence have to be like?" },
      {
        kind: "list",
        items: [
          "**Height:** at least 1200 mm, measured from the ground or floor outside the pool area.",
          "**Gaps:** a 100 mm ball must not pass through or under.",
          "**Rails and wires:** any that aren't upright must be at least 900 mm apart, so they can't be used as a ladder.",
          "**Outside face:** nothing sticking out more than 10 mm, unless the ledges are at least 900 mm apart.",
          "**Horizontal slats:** F9/AS1 shows these with gaps of 10 mm or less on a fence at least 1800 mm high.",
          "**Lean:** no more than 15° from upright, and only away from the pool.",
          "**Outside the fence:** no planters, seats, pumps, trees or banks a child could climb within 1200 mm of the top.",
        ],
      },
      { kind: "h2", text: "What if the pool fence is on the boundary?" },
      {
        kind: "p",
        text: "You can't control what your neighbour puts on their side, so the rules change. The fence has to be at least 1800 mm high measured from **your side, the pool side**, and at least 1000 mm from the water. Your side also needs a 900 mm band that can't be climbed, starting no more than 150 mm from the top.",
      },
      {
        kind: "p",
        text: "If your neighbour's ground is lower, the fence stands taller on their side. It can end up over your council's limit for side fences, which is 2 metres in Auckland's main housing zones. Check the [fence height rules](/building-code/fences) before you order.",
      },
      { kind: "diagram", id: "pool-boundary", caption: "A pool fence on the boundary is measured from the pool side, even if the neighbour's ground is lower." },
      {
        kind: "p",
        text: "This catches people out. In October 2026 MBIE ruled on a boundary fence that was 1800 mm high on the neighbour's side but only 1500 mm on the pool side. It didn't comply, even though it had been signed off in 2023.",
      },
      { kind: "h2", text: "What does the gate need?" },
      {
        kind: "list",
        items: [
          "Hinged, at least 1200 mm high, with the same gaps as the fence.",
          "Opens away from the pool, with nothing that could hold it open.",
          "Closes and latches by itself from any position, even from a standstill.",
          "Can't be lifted off its hinges, and the latch doesn't let go if the gate is lifted or pulled down.",
          "The latch is shielded so a child outside can't reach it, or the release is 1500 mm or more above the ground.",
        ],
      },
      {
        kind: "p",
        text: "We make self-closing [pool gates](/gates) to match our glass and aluminium fences.",
      },
      { kind: "h2", text: "Can the house be part of the barrier?" },
      {
        kind: "p",
        text: "Yes, but the doors and windows onto the pool then have rules of their own. Under F9/AS1 a door is a single hinged or sliding door no wider than 1000 mm. It latches by itself, the release is at least 1500 mm above the floor, and it has a self-closer or an alarm. Wide sliders and bifolds don't fit, so most homes with them put a fence between the house and the pool.",
      },
      {
        kind: "p",
        text: "Windows that open onto the pool area need the opening at least 1000 mm above the floor inside, a stay that stops it opening more than 100 mm, or a fixed screen.",
      },
      { kind: "h2", text: "Do you need consent for a pool fence?" },
      {
        kind: "p",
        text: "Yes. The rule that lets you build a fence up to 2.5 metres without a building consent leaves out pool fences. The fence has to be in before the pool is filled.",
      },
      {
        kind: "p",
        text: "After that, the council has to make sure the fence is inspected at least once every three years. An older pool is checked against the rules in force when it was built with consent, or today's rules. See [what to check before your next pool inspection](/blog/pool-fence-inspection-checklist).",
      },
      {
        kind: "note",
        title: "Pool fence on a raised deck or wall?",
        text: "If someone could fall 1 metre or more from the edge, the fence is also a balustrade. It has to meet the [balustrade rules](/building-code/balustrades) as well as the pool rules.",
      },
    ],
    faqs: [
      {
        q: "How high does a pool fence have to be in NZ?",
        a: "At least 1200 mm, measured from the ground outside the pool area. If the fence is on the property boundary it has to be at least 1800 mm, measured from the pool side.",
      },
      {
        q: "Does a spa pool need a fence?",
        a: "Not always. A spa or hot tub of 5 m² or less can use a lockable child-safe cover instead, if its walls are at least 760 mm high all round and can't be climbed.",
      },
      {
        q: "Which way does a pool gate open?",
        a: "Away from the pool. It also has to close and latch by itself from any position.",
      },
      {
        q: "How often are pool fences inspected?",
        a: "At least once every three years under the Building Act. Your council arranges it, or it can accept a certificate from an independently qualified pool inspector.",
      },
    ],
    sources: [
      F9_AS1,
      EXEMPT_WORK,
      BARRIER_GUIDE,
      determination(2026, "037", "height of a pool barrier on a boundary", "14 October 2026"),
      determination(2026, "001", "three-yearly inspections and which rules apply to an older pool", "7 January 2026"),
      POOL_INSPECTORS,
      COUNCIL_POOLS,
    ],
    product: { href: "/pool-fencing", label: "Pool fencing" },
    related: [
      { href: "/blog/pool-fence-inspection-checklist", label: "Pool inspection checklist" },
      { href: "/designer?for=pool", label: "Design your pool fence in 3D" },
    ],
    published: CHECKED,
    updated: CHECKED,
  },
  {
    slug: "fences",
    name: "Fences",
    title: "Fence Height Rules NZ & Auckland | Consent & Neighbours",
    description:
      "How high you can build a fence in New Zealand without consent, Auckland's front and side fence limits, and how sharing the cost with a neighbour works.",
    h1: "Fence height rules in Auckland and NZ",
    answer:
      "You can build a fence up to 2.5 metres high without a building consent, as long as it isn't a pool fence. Your council's plan usually sets a lower limit. In Auckland's main housing zones that is 2 metres at the side and back, and 1.4 metres at the front.",
    image: { src: "/images/site/fencing-hero.jpg", alt: "Black aluminium bar fence and gate on a low block wall in front of a new home" },
    facts: [
      { value: "2.5 m", label: "Tallest fence without a building consent" },
      { value: "2 m", label: "Side and back limit in Auckland's main housing zones" },
      { value: "1.4 m", label: "Front limit in the same zones, or 1.8 m if half open" },
      { value: "21 days", label: "For your neighbour to object to a fencing notice" },
    ],
    blocks: [
      { kind: "diagram", id: "fence", caption: "Fence limits in Auckland's Single House, Mixed Housing Suburban and Mixed Housing Urban zones." },
      { kind: "h2", text: "Do you need consent for a fence?" },
      {
        kind: "p",
        text: "There are two kinds of consent, and people often mix them up.",
      },
      {
        kind: "list",
        items: [
          "**Building consent** is about whether it is built safely. A fence up to 2.5 metres high, measured from the ground directly below, doesn't need one. Pool fences always do.",
          "**Resource consent** is about the council's plan for your area. The plan sets how high a fence can be, and going over it usually means applying for resource consent first.",
        ],
      },
      { kind: "h2", text: "How high can a fence be in Auckland?" },
      {
        kind: "p",
        text: "These are the limits in the Single House, Mixed Housing Suburban and Mixed Housing Urban zones, which have the same fence rule. Heights are measured from ground level at the boundary.",
      },
      {
        kind: "table",
        head: ["Where", "Tallest fence"],
        rows: [
          ["Side and back yards", "2 m"],
          ["Front yard, solid fence", "1.4 m"],
          ["Front yard, for up to half the frontage", "1.8 m, with 1.4 m for the rest"],
          ["Front yard, at least 50% see-through", "1.8 m"],
        ],
      },
      {
        kind: "p",
        text: "See-through is judged looking straight at the fence from the street, so a bar fence can often go higher at the front than a solid one. Other zones and some newer subdivisions have their own limits. Look up your address on the council's plan before you order, and check your title for a covenant.",
      },
      { kind: "h2", text: "Who pays for a boundary fence?" },
      {
        kind: "p",
        text: "Under the Fencing Act 1978, neighbours normally share the cost of an adequate boundary fence equally, unless a covenant or agreement says otherwise. Many subdivisions have one, so check your title.",
      },
      {
        kind: "list",
        ordered: true,
        items: [
          "Talk to your neighbour first and agree on the style, height and cost.",
          "If you can't agree, give them a fencing notice. It says where the fence goes, what it is made of, what it will cost and how the cost is split.",
          "They have 21 days to object with a cross-notice.",
          "If they don't reply, they are treated as having agreed. If they do object and you still can't agree, the Disputes Tribunal or District Court can decide.",
        ],
      },
      {
        kind: "p",
        text: "Don't start before the 21 days are up, or you may not be able to claim their share.",
      },
      { kind: "h2", text: "What about a fence on a retaining wall?" },
      {
        kind: "p",
        text: "If someone could fall 1 metre or more from the top of the wall, the fence may also have to work as a [safety barrier](/building-code/balustrades). Not every fence panel is strong enough. Some of our [Boundaryline panels](/balustrades#boundaryline-balustrades) have an engineer's producer statement for this.",
      },
      {
        kind: "note",
        title: "Is it part of the barrier around a pool?",
        text: "Then the pool fence rules apply as well. On a boundary it has to be at least 1800 mm high from the pool side. Read the [pool fence rules](/building-code/pool-fences).",
      },
    ],
    faqs: [
      {
        q: "How high can I build a fence without consent in NZ?",
        a: "Up to 2.5 metres without a building consent, as long as it isn't a pool fence. Your council's plan can set a lower limit, and going over that usually needs resource consent.",
      },
      {
        q: "How high can a front fence be in Auckland?",
        a: "In the Single House, Mixed Housing Suburban and Mixed Housing Urban zones, 1.4 metres. It can be 1.8 metres if the fence is at least 50% see-through, or for up to half of the frontage. Other zones differ.",
      },
      {
        q: "Does my neighbour have to pay half?",
        a: "Usually, if there is no covenant or agreement that says otherwise and the fence is an adequate one. If you can't agree, give them a fencing notice. They have 21 days to object.",
      },
    ],
    sources: [EXEMPT_WORK, ...AUCKLAND_PLAN, FENCING_LAW, F4_AS1],
    product: { href: "/fencing", label: "Aluminium fencing" },
    related: [
      { href: "/building-code/pool-fences", label: "Pool fence rules" },
      { href: "/designer?for=boundary", label: "Design your fence in 3D" },
    ],
    published: CHECKED,
    updated: CHECKED,
  },
  {
    slug: "heat-pump-covers",
    name: "Heat pump covers",
    title: "Heat Pump Cover Rules NZ | Pools, Decks & Airflow",
    description:
      "What the New Zealand Building Code means for a heat pump cover: keeping it clear of pool fences and deck balustrades, room for airflow, and when to ask the council.",
    h1: "Heat pump covers and the Building Code",
    answer:
      "The Building Code has no clause just for heat pump covers. What matters is where the cover goes. It must not give a child a step over a pool fence or a balustrade, and it has to leave the heat pump the air its maker asks for.",
    image: { src: "/images/heatpump/louvre.webp", alt: "Black aluminium louvre heat pump cover beside a house" },
    facts: [
      { value: "1200 mm", label: "Keep clear of the top of a pool fence, on the outside" },
      { value: "Not on the edge", label: "Beside a balustrade, a child could use the cover as a step" },
      { value: "Maker's manual", label: "Sets how much space your unit needs for air" },
    ],
    blocks: [
      { kind: "diagram", id: "heat-pump", caption: "Outside a pool fence, a heat pump or its cover counts as something to climb." },
      { kind: "h2", text: "Near a pool fence" },
      {
        kind: "p",
        text: "This is the one most likely to cause trouble. Outside a pool fence there can't be anything within 1200 mm of the top of the fence that would help a child climb it. A heat pump is about the right height to stand on, and a cover with a flat lid makes a better step still. If the unit is already there, move the fence line or the unit. Covering it doesn't fix it.",
      },
      {
        kind: "p",
        text: "If the fence is on your boundary, look at the pool side too. The top part of the fence on your side has to be hard to climb down. The full rules are in our [pool fence guide](/building-code/pool-fences).",
      },
      { kind: "h2", text: "On a deck or balcony" },
      {
        kind: "p",
        text: "Where the fall is 1 metre or more, a balustrade has to be hard for a child to climb, and MBIE's guidance is no footholds between 150 mm and 760 mm above the floor. A cover pushed up against the balustrade undoes that. Put the unit against the house wall, well away from the edge.",
      },
      { kind: "h2", text: "Room to breathe" },
      {
        kind: "p",
        text: "The clearances come from the heat pump maker, not the Building Code. They are in the installation manual for your model. A cover that is too tight makes the unit work harder. Our [heat pump cover guide](/heat-pump-cover-guide) shows how to measure and what to allow.",
      },
      { kind: "h2", text: "When to ask the council" },
      {
        kind: "p",
        text: "MBIE's guide to work you can do without a building consent doesn't mention heat pump covers by name, so there is no written yes or no to point you to. For a cover that just stands over a unit on the ground, the checks that matter are the ones above. Ask your council's building team if yours will be part of a pool barrier, fixed to a balustrade, or part of a bigger structure such as a roofed enclosure.",
      },
    ],
    faqs: [
      {
        q: "Can I put a heat pump cover next to a pool fence?",
        a: "Not on the outside within 1200 mm of the top of the fence. A child could use it to climb over, so the fence would no longer meet F9/AS1.",
      },
      {
        q: "How much space does a heat pump need inside a cover?",
        a: "It depends on the unit. The clearances are in the maker's installation manual for your model. Send us the model number and we'll check it.",
      },
    ],
    sources: [F9_AS1, F4_AS1, BARRIER_GUIDE, EXEMPT_WORK],
    product: { href: "/heat-pump-covers", label: "Heat pump covers" },
    related: [
      { href: "/heat-pump-cover-guide", label: "Heat pump cover guide: sizes and clearances" },
      { href: "/building-code/pool-fences", label: "Pool fence rules" },
    ],
    published: CHECKED,
    updated: CHECKED,
  },
];

export const codeGuidePath = (slug: string) => `/building-code/${slug}`;

export const codeGuide = (slug: string): Article | undefined => CODE_GUIDES.find((g) => g.slug === slug);

/** The strip on each product page: the numbers that matter there, and where to read the rest. */
export interface CodeNote {
  guide: string;
  heading: string;
  facts: Fact[];
  /** Where the numbers come from, in a line under them. */
  basis: string;
  /** A second link, usually to a blog post that fits this product. */
  more?: { href: string; label: string };
}

const TOP_RAIL_POST = { href: "/blog/frameless-glass-balustrade-top-rail", label: "Do frameless glass balustrades need a top rail?" };
const LOW_DECK_POST = { href: "/blog/low-deck-balustrade-or-consent", label: "Low deck? Balustrade and consent explained" };

const F4 = "From Acceptable Solution F4/AS1, the usual way to meet the Building Code.";
const F9 = "From Acceptable Solution F9/AS1, the usual way to meet the Building Code.";

const GLASS_FACTS: Fact[] = [
  ...BALUSTRADE_FACTS.slice(0, 3),
  { value: "Top rail", label: "Needed on frameless toughened glass where the fall is 1 m or more" },
];

export const CODE_NOTES: Record<string, CodeNote> = {
  "/balustrades": { guide: "balustrades", heading: "Building Code sizes for a balustrade", facts: BALUSTRADE_FACTS, basis: F4, more: LOW_DECK_POST },
  "/aluminium-balustrades": { guide: "balustrades", heading: "Building Code sizes for a balustrade", facts: BALUSTRADE_FACTS, basis: F4, more: { href: "/building-code/handrails", label: "Stair handrail rules" } },
  "/glass-balustrades": { guide: "balustrades", heading: "Building Code sizes for a glass balustrade", facts: GLASS_FACTS, basis: "From Acceptable Solutions F4/AS1 and B1/AS1, the usual way to meet the Building Code.", more: TOP_RAIL_POST },
  "/mini-post-glass-balustrades": { guide: "balustrades", heading: "Building Code sizes for a glass balustrade", facts: GLASS_FACTS, basis: "From Acceptable Solutions F4/AS1 and B1/AS1, the usual way to meet the Building Code.", more: TOP_RAIL_POST },
  "/pool-fencing": { guide: "pool-fences", heading: "Building Code sizes for a pool fence", facts: POOL_FACTS, basis: F9, more: { href: "/blog/pool-fence-inspection-checklist", label: "Check your fence before the next inspection" } },
  "/heat-pump-covers": { guide: "heat-pump-covers", heading: "Where a cover can go", facts: CODE_GUIDES.find((g) => g.slug === "heat-pump-covers")?.facts ?? [], basis: "Pool fence distance from F9/AS1, balustrade advice from MBIE's guidance, airflow from your unit's manual." },
  "/fencing": { guide: "fences", heading: "Fence height rules", facts: CODE_GUIDES.find((g) => g.slug === "fences")?.facts ?? [], basis: "From the Building Act, the Auckland Unitary Plan and the Fencing Act." },
  "/gates": { guide: "pool-fences", heading: "Building Code rules for a pool gate", basis: F9, facts: [
    { value: "1200 mm", label: "Minimum height for a pool gate" },
    { value: "Self-closing", label: "Shuts and latches by itself from any position" },
    { value: "Opens out", label: "Away from the pool, never towards it" },
    { value: "1500 mm", label: "Latch release height if the latch isn't shielded" },
  ] },
};
