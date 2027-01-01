export const site = {
  name: "Leeside",
  tagline: "Designed to conceal.",
  descriptor: "Architectural heat pump screens",
  email: "sales@leeside.co.nz",
  location: "Auckland, New Zealand",
};

/** Canonical site address. Override with VITE_SITE_URL only if you need a different host in a one-off build. */
export const siteUrl = (import.meta.env.VITE_SITE_URL ?? "https://leeside.co.nz").replace(/\/$/, "");

/**
 * Off until the site is approved to go live: the form then checks everything
 * but sends nothing, and says so. VITE_LIVE=1 at build time turns it on.
 */
export const isLive = import.meta.env.VITE_LIVE === "1";

/** Public Turnstile site key. Leave unset to rely on the honeypot alone. */
export const turnstileSiteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY ?? "").trim();
