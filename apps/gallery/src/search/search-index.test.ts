import type { TokenRecord } from "@jplimack/styles";
import { describe, expect, it } from "vitest";
import type { ComponentSummary } from "../manifest-index.ts";
import {
  BRAND_PAGES,
  DOCS_PAGES,
  EXPLORE_PAGES,
  FOUNDATION_PAGES,
  type SitePage,
} from "../site-map.ts";
import { buildSearchIndex } from "./search-index.ts";

const components: ComponentSummary[] = [
  { name: "Dialog", slug: "dialog", category: "overlays", description: "A modal window." },
  { name: "Button", slug: "button", category: "actions", description: "Runs an action." },
];

const tokens: TokenRecord[] = [
  {
    name: "color-bg",
    cssVar: "--jp-color-bg",
    tier: "semantic",
    group: "color",
    value: "light-dark(white, black)",
    description: "Page background.",
  },
  {
    name: "radius-md",
    cssVar: "--jp-radius-md",
    tier: "primitive",
    group: "radius",
    value: "0.5rem",
    description: "Default corner radius.",
  },
];

const pages = (list: readonly SitePage[], hint: string) =>
  list.map((page) => ({ value: page.path, label: page.label, hint, keywords: [page.label] }));

const expectedPages = [
  ...pages(DOCS_PAGES, "Docs"),
  ...pages(EXPLORE_PAGES, "Explore"),
  ...pages(FOUNDATION_PAGES, "Foundations"),
  ...pages(BRAND_PAGES, "Brand book"),
];

describe("buildSearchIndex", () => {
  it("groups pages, components and tokens with paths and hints", () => {
    expect(buildSearchIndex(components, tokens)).toEqual([
      { heading: "Pages", items: expectedPages },
      {
        heading: "Components",
        items: [
          {
            value: "/components/button",
            label: "Button",
            hint: "Actions",
            keywords: ["Button", "button", "actions"],
          },
          {
            value: "/components/dialog",
            label: "Dialog",
            hint: "Overlays",
            keywords: ["Dialog", "dialog", "overlays"],
          },
        ],
      },
      {
        heading: "Tokens",
        items: [
          {
            value: "/foundations/tokens?q=color-bg",
            label: "--jp-color-bg",
            hint: "color",
            keywords: ["color-bg", "color"],
          },
          {
            value: "/foundations/tokens?q=radius-md",
            label: "--jp-radius-md",
            hint: "radius",
            keywords: ["radius-md", "radius"],
          },
        ],
      },
    ]);
  });

  it("omits empty groups", () => {
    expect(buildSearchIndex([], []).map((group) => group.heading)).toEqual(["Pages"]);
  });
});
