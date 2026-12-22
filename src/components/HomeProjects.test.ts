import { describe, expect, it } from "vitest";
import { projectPages } from "@/content/siteImages";
import { featuredProjects } from "./HomeProjects";

describe("featuredProjects", () => {
  it("shows five different jobs, the chosen one first", () => {
    const slugs = featuredProjects().map((p) => p.slug);
    expect(slugs[0]).toBe("glass-balustrade");
    expect(new Set(slugs).size).toBe(5);
  });

  it("fills the gap when a chosen job is no longer in the gallery", () => {
    const pages = projectPages().filter((p) => p.slug !== "parnell-project");
    const slugs = featuredProjects(pages).map((p) => p.slug);
    expect(slugs).toHaveLength(5);
    expect(slugs).not.toContain("parnell-project");
  });
});
