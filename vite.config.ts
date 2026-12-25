import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import type { Plugin } from "vite";
import { projectPages } from "./src/content/siteImages";

/** Adds every gallery project's own page to the built sitemap, so it follows the manifest the dashboard edits. */
let isSsrBuild = false;
const projectSitemap = (): Plugin => ({
  configResolved(config) {
    isSsrBuild = Boolean(config.build.ssr);
  },
  name: "project-sitemap",
  apply: "build",
  closeBundle() {
    if (isSsrBuild) return;
    const file = path.resolve(__dirname, "dist/sitemap.xml");
    if (!fs.existsSync(file)) return;
    const urls = projectPages()
      .map((p) => `  <url>\n    <loc>https://www.balustrading.co.nz/projects/${p.slug}</loc>\n    <changefreq>yearly</changefreq>\n    <priority>0.5</priority>\n  </url>\n`)
      .join("");
    fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("</urlset>", `${urls}</urlset>`));
  },
});

// https://vitejs.dev/config/
export default defineConfig(() => ({
  base: process.env.VITE_BASE_URL ?? "/",
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), projectSitemap()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    // airscreen/ is its own site with its own packages and tests.
    exclude: ["**/node_modules/**", "**/dist/**", "airscreen/**"],
  },
}));
