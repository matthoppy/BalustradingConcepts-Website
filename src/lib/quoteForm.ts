import type { MouseEvent } from "react";

/** Window event the navigation listens for to open the quote form pop-up. */
export const OPEN_QUOTE_EVENT = "open-quote-form";

export function openQuoteForm() {
  window.dispatchEvent(new Event(OPEN_QUOTE_EVENT));
}

/**
 * Props for a "Request a quote" link: opens the quote pop-up on the page the
 * visitor is on, and still goes to the home page form without JavaScript.
 */
export const quoteLink = {
  href: "/#contact",
  onClick: (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    openQuoteForm();
  },
};
