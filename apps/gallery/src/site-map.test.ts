import { describe, expect, it } from "vitest";
import {
  BRAND_PAGES,
  categoryLabel,
  componentPath,
  DOCS_PAGES,
  EXPLORE_PAGES,
  FOUNDATION_PAGES,
} from "./site-map.ts";

describe("site map", () => {
  it("lists every page once with a label and a description", () => {
    const pages = [...DOCS_PAGES, ...EXPLORE_PAGES, ...FOUNDATION_PAGES, ...BRAND_PAGES];
    const paths = pages.map((page) => page.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const page of pages) {
      expect(page.path.startsWith("/")).toBe(true);
      expect(page.label).not.toBe("");
      expect(page.description.endsWith(".")).toBe(true);
    }
  });

  it("labels categories in sentence case", () => {
    expect(categoryLabel("data-display")).toBe("Data display");
    expect(categoryLabel("forms")).toBe("Forms");
  });

  it("builds component paths", () => {
    expect(componentPath("theme-toggle")).toBe("/components/theme-toggle");
  });
});
