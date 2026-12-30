import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ARTICLES } from "./index";
import { CODE_NOTES, codeGuide } from "./buildingCode";
import { PRODUCT_PAGES } from "@/content/productPages";
import { STATIC_ROUTES } from "@/entry-server";
import type { Article } from "./types";

const pages = new Set([...STATIC_ROUTES, ...PRODUCT_PAGES.map((p) => p.path), ...ARTICLES.map((a) => a.path)]);

/** Every piece of text a reader sees in an article. */
const words = (a: Article) =>
  [
    a.title,
    a.description,
    a.h1,
    a.name,
    a.answer,
    ...(a.facts ?? []).flatMap((f) => [f.value, f.label]),
    ...a.blocks.flatMap((b) => {
      switch (b.kind) {
        case "list":
          return b.items;
        case "table":
          return [...b.head, ...b.rows.flat()];
        case "diagram":
        case "photo":
          return [b.caption];
        case "note":
          return [b.title, b.text];
        default:
          return [b.text];
      }
    }),
    ...(a.faqs ?? []).flatMap((f) => [f.q, f.a]),
  ].join("\n");

const internalLinks = (a: Article) => [
  ...[...words(a).matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1]),
  a.product.href,
  ...a.related.map((r) => r.href),
];

describe("Building Code guides and blog posts", () => {
  it("have one address, title and description each", () => {
    for (const values of [ARTICLES.map((a) => a.path), ARTICLES.map((a) => a.article.title), ARTICLES.map((a) => a.article.description)]) {
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it.each(ARTICLES.map((a) => [a.path, a.article] as const))("%s is ready to publish", (_path, article) => {
    expect(article.title.length).toBeLessThanOrEqual(70);
    expect(article.description.length).toBeGreaterThan(90);
    expect(article.description.length).toBeLessThanOrEqual(170);
    expect(fs.existsSync(path.resolve("public", `.${article.image.src}`)), article.image.src).toBe(true);
    for (const b of article.blocks) if (b.kind === "photo") expect(fs.existsSync(path.resolve("public", `.${b.src}`)), b.src).toBe(true);
    expect(article.updated >= article.published).toBe(true);
    // Rules are only worth publishing with the document they came from.
    expect(article.sources.length).toBeGreaterThan(0);
    for (const s of article.sources) expect(s.url).toMatch(/^https:\/\//);
    for (const href of internalLinks(article)) expect(pages, href).toContain(href.split(/[?#]/)[0]);
    // House wording: no "free quote", no em dashes.
    expect(words(article)).not.toMatch(/\bfree (quote|measure)|—/i);
  });

  it("gives every product page note a guide that exists", () => {
    for (const [page, note] of Object.entries(CODE_NOTES)) {
      expect(pages, page).toContain(page);
      expect(codeGuide(note.guide), note.guide).toBeDefined();
      expect(note.facts.length, page).toBeGreaterThan(0);
      if (note.more) expect(pages, note.more.href).toContain(note.more.href);
    }
  });
});
