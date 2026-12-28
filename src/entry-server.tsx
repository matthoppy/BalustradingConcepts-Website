/**
 * Build-time prerender entry (not shipped to browsers). scripts/prerender.mjs renders every public
 * page to plain HTML so search engines and AI crawlers that don't run JavaScript still see the content.
 * The browser app (main.tsx) then takes over as before.
 */
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { AppShell, AppRoutes } from "./App";
import { SeoCollectorContext, type SeoHead } from "./components/Seo";
import { projectPages } from "./content/siteImages";
import { PRODUCT_PAGES } from "./content/productPages";
import { articlePaths } from "./content/articles";

export const STATIC_ROUTES = [
  "/",
  "/balustrades",
  "/pool-fencing",
  "/heat-pump-covers",
  "/heat-pump-cover-guide",
  "/fencing",
  "/designer",
  "/projects",
  "/building-code",
  "/blog",
  "/privacy-policy",
  "/terms-of-trade",
  "/thank-you",
];

export const routes = () => [...STATIC_ROUTES, ...PRODUCT_PAGES.map((p) => p.path), ...projectPages().map((p) => `/projects/${p.slug}`), ...articlePaths()];

export function render(url: string): { html: string; head: SeoHead | null } {
  let head: SeoHead | null = null;
  const html = renderToString(
    <SeoCollectorContext.Provider value={(h) => (head = h)}>
      <AppShell>
        <StaticRouter location={url}>
          <AppRoutes />
        </StaticRouter>
      </AppShell>
    </SeoCollectorContext.Provider>,
  );
  return { html, head };
}
