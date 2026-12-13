import { UNEX_SYSTEMS, unexLabel } from "@/data/unexRange";

/** What the visitor wants a price for. First field on the quote forms. */
export const QUOTE_SERVICES = [
  "Glass balustrade",
  "Aluminium balustrade",
  "Mini post glass balustrade",
  "Stair handrail",
  "Pool fence",
  "Fencing",
  "Gates",
  "Privacy screen",
  "Heat pump cover",
  "Other",
] as const;

/** Optional: the balustrade style, if they know it. */
export const BALUSTRADE_TYPES: string[] = [...UNEX_SYSTEMS.map(unexLabel), "Not sure yet"];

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
  "/mini-post-glass-balustrades": { service: "Mini post glass balustrade", balustradeType: "Mini Post Glass Balustrade" },
  "/gates": { service: "Gates" },
  "/pool-fencing": { service: "Pool fence" },
  "/fencing": { service: "Fencing" },
  "/heat-pump-covers": { service: "Heat pump cover" },
  "/heat-pump-cover-guide": { service: "Heat pump cover" },
};

export function prefillForPath(pathname: string): QuotePrefill {
  return PAGE_PREFILL[pathname.replace(/\/+$/, "") || "/"] ?? {};
}
