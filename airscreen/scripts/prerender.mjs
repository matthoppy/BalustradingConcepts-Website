// After `vite build`: writes a finished HTML file for every page, plus the sitemap, robots.txt and
// headers. Until the site goes live (VITE_LIVE=1) every page asks search engines to stay away.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const { render, routes, siteUrl, isLive } = await import(pathToFileURL(path.join(root, "dist-ssr/entry-server.js")).href);
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

for (const [url, route] of Object.entries(routes)) {
  const canonical = `${siteUrl}${url === "/" ? "/" : url}`;
  const head = [
    `<title>${esc(route.title)}</title>`,
    `<meta name="description" content="${esc(route.description)}">`,
    `<meta name="robots" content="${isLive && !route.unlisted ? "index, follow" : "noindex, nofollow"}">`,
    `<link rel="canonical" href="${esc(canonical)}">`,
    `<meta property="og:title" content="${esc(route.title)}">`,
    `<meta property="og:description" content="${esc(route.description)}">`,
    `<meta property="og:url" content="${esc(canonical)}">`,
    `<meta property="og:image" content="${siteUrl}/images/share.jpg">`,
    `<meta property="og:type" content="website">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    route.jsonLd && `<script type="application/ld+json">${JSON.stringify(route.jsonLd).replace(/</g, "\\u003c")}</script>`,
  ].filter(Boolean);
  const page = template.replace(/<title>[^<]*<\/title>/, () => head.join("\n    ")).replace('<div id="root"></div>', () => `<div id="root">${render(url)}</div>`);
  // "/fit" → fit.html: Cloudflare Pages serves it at /fit with no redirect.
  fs.writeFileSync(path.join(dist, url === "/" ? "index.html" : `${url.slice(1)}.html`), page);
}

const listed = Object.entries(routes).filter(([, r]) => !r.unlisted);
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map(([u]) => `  <url><loc>${siteUrl}${u}</loc></url>`).join("\n")}\n</urlset>\n`,
);
fs.writeFileSync(path.join(dist, "robots.txt"), isLive ? `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n` : "User-agent: *\nDisallow: /\n");
fs.writeFileSync(
  path.join(dist, "_headers"),
  [
    "/*",
    "  X-Content-Type-Options: nosniff",
    "  Referrer-Policy: strict-origin-when-cross-origin",
    ...(isLive ? [] : ["  X-Robots-Tag: noindex, nofollow"]),
    "/assets/*",
    "  Cache-Control: public, max-age=31536000, immutable",
    "",
  ].join("\n"),
);
console.log(`wrote ${Object.keys(routes).length} pages${isLive ? "" : " (preview: nothing is sent, hidden from search)"}`);
