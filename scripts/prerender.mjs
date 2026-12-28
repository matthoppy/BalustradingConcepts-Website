// Writes dist/<route>/index.html for every public page, with the page's HTML and head tags filled in.
// Runs after `vite build` and the SSR build of src/entry-server.tsx (see package.json "build").
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const { render, routes } = await import(pathToFileURL(path.join(root, "dist-ssr/entry-server.js")).href);
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const setMeta = (html, attr, key, value) => {
  const re = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`);
  const tag = `<meta ${attr}="${key}" content="${esc(value)}">`;
  return re.test(html) ? html.replace(re, tag) : html.replace("</head>", `  ${tag}\n</head>`);
};

let count = 0;
for (const url of routes()) {
  const { html, head } = render(url);
  let page = template.replace('<div id="root"></div>', `<div id="root">${html}</div>`);
  if (head) {
    page = page.replace(/<title>[^<]*<\/title>/, `<title>${esc(head.title)}</title>`);
    page = setMeta(page, "name", "description", head.description);
    page = setMeta(page, "property", "og:title", head.title);
    page = setMeta(page, "property", "og:description", head.description);
    page = setMeta(page, "property", "og:url", head.canonicalUrl);
    page = setMeta(page, "name", "twitter:title", head.title);
    page = setMeta(page, "name", "twitter:description", head.description);
    if (head.imageUrl) {
      page = setMeta(page, "property", "og:image", head.imageUrl);
      page = setMeta(page, "name", "twitter:image", head.imageUrl);
    }
    page = setMeta(page, "name", "robots", head.noindex ? "noindex, nofollow" : "index, follow");
    page = page.replace("</head>", `  <link rel="canonical" href="${esc(head.canonicalUrl)}">\n</head>`);
    if (head.jsonLd) {
      const json = JSON.stringify(head.jsonLd).replace(/</g, "\\u003c");
      page = page.replace("</head>", `  <script type="application/ld+json" id="page-jsonld">${json}</script>\n</head>`);
    }
  }
  // "/balustrades" → balustrades.html: Cloudflare Pages serves that at /balustrades with no redirect,
  // whereas balustrades/index.html would make it 308 to /balustrades/ (and break the canonical URLs).
  const out = url === "/" ? path.join(dist, "index.html") : path.join(dist, `${url.slice(1)}.html`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, page);
  count++;
}
console.log(`prerendered ${count} pages`);
