export const site = {
  name: "AirScreen",
  tagline: "Designed to conceal. Engineered to breathe.",
  descriptor: "Architectural heat pump screens",
  company: "Balustrading Concepts",
  companyUrl: "https://www.balustrading.co.nz",
  phone: "09 828 8858",
  phoneHref: "tel:+6498288858",
  email: "admin@balustrading.co.nz",
  address: "661a Rosebank Road, Auckland",
  hours: "Monday to Friday, 7:00 am to 2:30 pm",
};

/** Set VITE_SITE_URL once the site has its own domain. */
export const siteUrl = (import.meta.env.VITE_SITE_URL ?? "https://airscreen-yjk.pages.dev").replace(/\/$/, "");

/**
 * Off until the site is approved to go live: the form then checks everything
 * but sends nothing, and says so. VITE_LIVE=1 at build time turns it on.
 */
export const isLive = import.meta.env.VITE_LIVE === "1";
