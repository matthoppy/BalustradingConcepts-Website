/**
 * The documents our Building Code pages rely on, with the edition that was current when we checked.
 * When MBIE issues a new edition, update it here, re-read the pages that cite it and move their
 * `updated` date on. Check https://codehub.building.govt.nz/latest-updates for changes.
 */
import type { Source } from "./types";

const MBIE = "https://www.building.govt.nz/assets/Uploads";

export const F4_AS1: Source = {
  label: "Acceptable Solution F4/AS1, Safety from falling",
  edition: "Third edition, Amendment 2, effective 1 January 2017",
  url: `${MBIE}/building-code-compliance/f-safety-of-users/f4-safety-from-falling/asvm/f4-safety-from-falling-3rd-edition-amendment2.pdf`,
};

export const F9_AS1: Source = {
  label: "Acceptable Solutions F9/AS1 and F9/AS2, Residential pools",
  edition: "First edition, effective 27 April 2017",
  url: `${MBIE}/building-code-compliance/f-safety-of-users/f9-restricting-access-residential-pools/asvm/f9-restricting-access-to-residential-pools.pdf`,
};

export const D1_AS1: Source = {
  label: "Acceptable Solution D1/AS1, Access routes",
  edition: "Second edition, Amendment 6, effective 1 January 2017",
  url: `${MBIE}/building-code-compliance/d-access/d1-access-routes/asvm/d1-access-routes-2nd-edition-amendment6.pdf`,
};

export const B1_AS1: Source = {
  label: "Acceptable Solution B1/AS1, Structure",
  edition: "Second edition, effective 28 July 2025",
  url: `${MBIE}/building-code-compliance/b-stability/b1-structure/asvm/b1-structure-as1-second-edition.pdf`,
};

export const BPS: Source = {
  label: "Building Product Specifications (glass barriers, paragraph 4.4.1.4)",
  edition: "First edition, Amendment 1, effective 2 April 2026",
  url: `${MBIE}/building-code-compliance/building-product-specifications/building-product-specifications.pdf`,
};

export const BARRIER_GUIDE: Source = {
  label: "MBIE Guidance on barrier design",
  edition: "March 2012",
  url: `${MBIE}/building-code-compliance/b-stability/b1-structure/guidance-on-barrier-design/barrier-design-guidance.pdf`,
};

export const EXEMPT_WORK: Source = {
  label: "Building work that does not require a building consent",
  edition: "Sixth edition, Version 2, January 2026",
  url: `${MBIE}/projects-and-consents/building-work-consent-not-required-guidance.pdf`,
};

export const CONSENT_REVIEW: Source = {
  label: "Ministry for Regulation, Review to examine building consent exemptions",
  edition: "6 October 2026",
  url: "https://www.regulation.govt.nz/news/review-to-examine-building-consent-exemptions/",
};

export const BRANZ_COAST: Source = {
  label: "BRANZ Facts, Metal corrosion in New Zealand buildings 1, Corrosion in coastal buildings",
  edition: "Version 3, April 2021",
  url: "https://www.branz.co.nz/documents/1207/FS_Metal_Corrosion_1_v3.pdf",
};

const DULUX_NZ = "https://www.duluxpowders.co.nz";
const DULUX_READ = "Read 29 December 2026";

/** Which powder coat suits which distance from the sea, what is under warranty, and how to wash it. */
export const DULUX: Source[] = [
  { label: "Dulux Powder Coatings, Product range overview", edition: DULUX_READ, url: `${DULUX_NZ}/product-range-overview/` },
  { label: "Dulux Powder Coatings, Duralloy", edition: DULUX_READ, url: `${DULUX_NZ}/products/duralloy/duralloy-solid/` },
  { label: "Dulux Powder Coatings, Duralloy +Plus", edition: DULUX_READ, url: `${DULUX_NZ}/products/duralloy-plus/duralloy-plus-solid/` },
  { label: "Dulux Powder Coatings, Alumi Shield warranty for aluminium", edition: DULUX_READ, url: `${DULUX_NZ}/dulux-alumi-shield-warranty/` },
  { label: "Dulux Powder Coatings, Warranties", edition: DULUX_READ, url: `${DULUX_NZ}/warranties/` },
  {
    label: "Dulux, Care and maintenance of powder coated surfaces, New Zealand (copy on Thermosash's website)",
    edition: "August 2021",
    url: "https://thermosash.co.nz/media/u3jfb3sw/dulux_powder_technical_advice_brochure_care-and-maintenance_nz_web_08_21.pdf",
  },
];

export const JURALCO_CARE: Source = {
  label: "Juralco, Balustrade systems care and maintenance",
  edition: "June 2016",
  url: "https://www.eboss.co.nz/assets/literature/97/20864/Balustrade-Care-and-Maintenance-sheet.pdf",
};

export const JURALCO_MANUAL: Source = {
  label: "Juralco, Stecca balustrade manual (powder coats and distance from high tide)",
  edition: "July 2026",
  url: "https://www.eboss.co.nz/assets/literature/97/49043/BA-Stecca-Balustrade-7-26-v1.pdf",
};

export const UNEX_FRAMELESS: Source = {
  label: "Unex, Frameless glass balustrades brochure (finish, fixings and warranty)",
  edition: "May 2026",
  url: "https://www.eboss.co.nz/assets/literature/312/51683/Unex-Frameless-Glass-Balustrades.pdf",
};

export const ASSDA_TEA: Source = {
  label: "Australian Stainless Steel Development Association, Preventing coastal corrosion (tea staining)",
  edition: "June 2018",
  url: "https://www.assda.asn.au/blog/141-preventing-coastal-corrosion-tea-staining",
};

export const determination = (year: number, number: string, about: string, date: string): Source => ({
  label: `MBIE Determination ${year}/${number}, ${about}`,
  edition: date,
  url: `${MBIE}/resolving-problems/determinations/${year}/${year}-${number}.pdf`,
});

const PLAN = "https://unitaryplan.aucklandcouncil.govt.nz/images/Auckland%20Unitary%20Plan%20Operative/Chapter%20H%20Zones";

export const AUCKLAND_PLAN: Source[] = [
  { label: "Auckland Unitary Plan H3, Single House Zone", edition: "July 2026", url: `${PLAN}/H3%20Residential%20-%20Single%20House%20Zone.pdf` },
  { label: "Auckland Unitary Plan H4, Mixed Housing Suburban Zone", edition: "July 2026", url: `${PLAN}/H4%20Residential%20-%20Mixed%20Housing%20Suburban%20Zone.pdf` },
  { label: "Auckland Unitary Plan H5, Mixed Housing Urban Zone", edition: "July 2026", url: `${PLAN}/H5%20Residential%20-%20Mixed%20Housing%20Urban%20Zone.pdf` },
];

export const FENCING_LAW: Source = {
  label: "Community Law, Fences (explains the Fencing Act 1978)",
  url: "https://communitylaw.org.nz/community-law-manual/test/fences/",
};

export const COUNCIL_POOLS: Source = {
  label: "Auckland Council, Pool safety and inspections",
  url: "https://www.aucklandcouncil.govt.nz/en/licences-regulations/pool-safety-and-inspections.html",
};

export const POOL_INSPECTORS: Source = {
  label: "MBIE, The pool inspector regime",
  url: "https://poolinspectors.mbie.govt.nz/about-us/the-pool-inspector-regime/",
};

export const RNZ_POOLS: Source = {
  label: "RNZ, Quarter of all pools checked by Auckland Council unsafe",
  edition: "15 December 2023",
  url: "https://www.rnz.co.nz/news/national/504850/quarter-of-all-pools-checked-by-auckland-council-unsafe",
};
