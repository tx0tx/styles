import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COMPONENTS_DIR, componentSlugs } from "./lib.ts";

const FORCED_COLORS_BLOCK = /@media\s*\(forced-colors:\s*active\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g;
const RULE = /([^{}]*)\{([^{}]*)\}/g;
const PAINTS_STATE = /(?:^|[;\s])(?:background|background-color|box-shadow)\s*:/;
const STATE =
  /data-(?:selected|checked|highlighted|pressed|current|today|in-range|range-start|range-end|active|state)|aria-(?:selected|current|checked|pressed)|:checked/g;

/** State selectors painted only by background or box-shadow that the file's forced-colors rules never name. */
function statesMissingForcedColors(css: string): string[] {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const forced = [...source.matchAll(FORCED_COLORS_BLOCK)].map((match) => match[1]).join("\n");
  const rest = source.replace(FORCED_COLORS_BLOCK, "");
  const missing = new Set<string>();
  for (const [, selector = "", body = ""] of rest.matchAll(RULE)) {
    if (!PAINTS_STATE.test(body)) continue;
    for (const [state] of selector.matchAll(STATE)) {
      if (!forced.includes(state)) missing.add(state);
    }
  }
  return [...missing].sort();
}

// Read from disk: vitest replaces imported CSS, `?raw` included, with an empty string.
const css: Record<string, string> = Object.fromEntries(
  componentSlugs().map((slug) => [
    `${slug}/${slug}.css`,
    readFileSync(join(COMPONENTS_DIR, slug, `${slug}.css`), "utf8"),
  ]),
);

const FIXTURE =
  '.a[data-selected] { background: red } .b[aria-current="page"] { box-shadow: 0 0 1px } @media (forced-colors: active) { .a[data-selected] { outline: 1px solid Highlight } }';

describe("forced colours", () => {
  it("finds a state painted only by background or box-shadow with no forced-colors rule", () => {
    expect(statesMissingForcedColors(FIXTURE)).toEqual(["aria-current"]);
  });

  it("gives every state painted by background or box-shadow a forced-colors rule", () => {
    const missing = Object.entries(css).flatMap(([file, text]) =>
      statesMissingForcedColors(text).map((state) => `${file} ${state}`),
    );
    expect(missing).toEqual([]);
  });
});
