import { UNEX_SYSTEMS, unexLabel } from "@/data/unexRange";

/** What the visitor wants a price for. First field on the quote forms. */
export const QUOTE_SERVICES = [
  "Glass balustrade",
  "Aluminium balustrade",
  "Mini post glass balustrade",
  "Stair handrail",
  "Pool fence",
  "Fencing",
  "Privacy screen",
  "Heat pump cover",
  "Other",
] as const;

const stylesIn = (...groups: string[]) =>
  UNEX_SYSTEMS.filter((s) => groups.includes(s.group)).map(unexLabel);

/**
 * Optional second question: the style, only for services that have more than
 * one, and only the styles of that service.
 */
export const STYLES_BY_SERVICE: Partial<Record<string, string[]>> = {
  "Glass balustrade": stylesIn("framed-glass", "frameless"),
  "Aluminium balustrade": stylesIn("framed", "postless"),
};

export const BUILDING_TYPES = ["Residential", "Commercial", "Apartments / multi-unit", "Other"] as const;

/** The service and style a page fills in when it opens the quote form. */
export interface QuotePrefill {
  service?: string;
  balustradeType?: string;
}

/** What each page fills in when its "Request a quote" opens the form. */
const PAGE_PREFILL: Record<string, QuotePrefill> = {
  "/glass-balustrades": { service: "Glass balustrade" },
  "/aluminium-balustrades": { service: "Aluminium balustrade" },
  "/mini-post-glass-balustrades": { service: "Mini post glass balustrade" },
  "/gates": { service: "Fencing" },
  "/pool-fencing": { service: "Pool fence" },
  "/fencing": { service: "Fencing" },
  "/heat-pump-covers": { service: "Heat pump cover" },
  "/heat-pump-cover-guide": { service: "Heat pump cover" },
  "/building-code/handrails": { service: "Stair handrail" },
  "/building-code/pool-fences": { service: "Pool fence" },
  "/building-code/fences": { service: "Fencing" },
  "/building-code/heat-pump-covers": { service: "Heat pump cover" },
  "/blog/pool-fence-inspection-checklist": { service: "Pool fence" },
  "/blog/frameless-glass-balustrade-top-rail": { service: "Glass balustrade" },
};

/** Pages with their own quote form: "Request a quote" goes there instead of the pop-up. */
const OWN_FORM: Record<string, string> = {
  "/heat-pump-covers": "/heat-pump-covers#quote",
  "/heat-pump-cover-guide": "/heat-pump-covers#quote",
  "/fencing": "/fencing#quote",
  "/building-code/heat-pump-covers": "/heat-pump-covers#quote",
  "/building-code/fences": "/fencing#quote",
};

export function ownFormForPath(pathname: string): string | undefined {
  return OWN_FORM[pathname.replace(/\/+$/, "") || "/"];
}

export function prefillForPath(pathname: string): QuotePrefill {
  return PAGE_PREFILL[pathname.replace(/\/+$/, "") || "/"] ?? {};
}
