import type { MouseEvent } from "react";
import type { QuotePrefill } from "@/content/quoteOptions";

/** Window event the navigation listens for to open the quote form pop-up. */
export const OPEN_QUOTE_EVENT = "open-quote-form";

export function openQuoteForm(prefill: QuotePrefill = {}) {
  window.dispatchEvent(new CustomEvent<QuotePrefill>(OPEN_QUOTE_EVENT, { detail: prefill }));
}

/**
 * Props for a "Request a quote" link: opens the quote pop-up on the page the
 * visitor is on (with the page's service filled in), and still goes to the
 * home page form without JavaScript.
 */
export const quoteLinkFor = (prefill: QuotePrefill = {}) => ({
  href: "/#contact",
  onClick: (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    openQuoteForm(prefill);
  },
});

export const quoteLink = quoteLinkFor();
