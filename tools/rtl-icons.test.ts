import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Manifest } from "../packages/styles/src/internal/define.ts";
import { COMPONENTS_DIR, componentSlugs, STYLES_DIR } from "./lib.ts";

const DIRECTIONAL_ICON =
  /\b(?:ChevronLeftIcon|ChevronRightIcon|ChevronsLeftIcon|ChevronsRightIcon|ArrowRightIcon)\b/;
const RTL_RULE = /:dir\(rtl\)|\[dir="rtl"\]/;
const FIXTURE: Record<string, string> = {
  "x/x.tsx": "import { ChevronRightIcon }",
  "x/x.css": ".x {}",
};
const MIRROR_RULES: Array<[file: string, rule: string]> = [
  ["pagination/pagination.css", ".jp-pagination__control:dir(rtl) svg { scale: -1 1; }"],
  ["breadcrumbs/breadcrumbs.css", ".jp-breadcrumbs__separator:dir(rtl) > svg { scale: -1 1; }"],
  ["sidebar/sidebar.css", ".jp-sidebar__toggle:dir(rtl) svg { scale: -1 1; }"],
];

/** Slugs whose component code draws a horizontal chevron but whose CSS has no right-to-left rule. */
function foldersMissingRtlRule(sources: Record<string, string>): string[] {
  const missing = new Set<string>();
  for (const [path, text] of Object.entries(sources)) {
    if (!path.endsWith(".tsx") || !DIRECTIONAL_ICON.test(text)) continue;
    const slug = path.slice(0, path.indexOf("/"));
    if (!RTL_RULE.test(sources[`${slug}/${slug}.css`] ?? "")) missing.add(slug);
  }
  return [...missing].sort();
}

function isSource(file: string): boolean {
  if (file.endsWith(".examples.tsx") || file.endsWith(".test.tsx")) return false;
  return file.endsWith(".tsx") || file.endsWith(".css");
}

// Read from disk: vitest replaces imported CSS, `?raw` included, with an empty string.
const sources: Record<string, string> = Object.fromEntries(
  componentSlugs().flatMap((slug) =>
    readdirSync(join(COMPONENTS_DIR, slug))
      .filter(isSource)
      .map((file) => [`${slug}/${file}`, readFileSync(join(COMPONENTS_DIR, slug, file), "utf8")]),
  ),
);
const MANIFEST = JSON.parse(
  readFileSync(join(STYLES_DIR, "manifest.generated.json"), "utf8"),
) as Manifest;

describe("right-to-left icons", () => {
  it("mirrors directional icons in right-to-left layout", () => {
    expect(foldersMissingRtlRule(sources)).toEqual([]);
    expect(foldersMissingRtlRule(FIXTURE)).toEqual(["x"]);
  });

  it("mirrors each chevron with the scoped rule", () => {
    for (const [file, rule] of MIRROR_RULES) {
      expect(sources[file]?.replace(/\s+/g, " ")).toContain(rule);
    }
  });

  it("documents that the SVG separator is mirrored", () => {
    const separator = MANIFEST.components
      .find((component) => component.slug === "breadcrumbs")
      ?.partDocs.find((part) => part.name === "Breadcrumbs")
      ?.props.find((prop) => prop.name === "separator");
    expect(separator?.description).toMatch(
      /An SVG separator is mirrored in right-to-left layouts\.$/,
    );
  });
});
