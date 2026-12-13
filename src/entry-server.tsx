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

export const STATIC_ROUTES = [
  "/",
  "/balustrades",
  "/pool-fencing",
  "/heat-pump-covers",
  "/fencing",
  "/projects",
  "/privacy-policy",
  "/terms-of-trade",
  "/thank-you",
];

export const routes = () => [...STATIC_ROUTES, ...projectPages().map((p) => `/projects/${p.slug}`)];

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
