import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COMPONENTS_DIR, componentSlugs } from "./lib.ts";

interface PhysicalByDesign {
  file: string;
  selector: string;
  property: string;
  reason: string;
}

interface Declaration {
  selector: string;
  property: string;
}

const PHYSICAL_PROPERTY =
  /^(?:(?:margin|padding|border|scroll-margin|scroll-padding)-(?:left|right)(?:-(?:width|style|color))?|left|right|border-(?:top|bottom)-(?:left|right)-radius)$/;
const PHYSICAL_KEYWORD_PROPERTY = /^(?:text-align|float|clear)$/;
const PHYSICAL_KEYWORD = /^(?:left|right)\b/;
const POSITION_PROPERTY = /^(?:background-position(?:-x)?|object-position|mask-position)$/;
const POSITION_KEYWORD = /\b(?:left|right)\b/;

/** Every declaration of a physical left or right side, with the selector of the rule it is in. */
function physicalDeclarations(css: string): Declaration[] {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const selectors: string[] = [];
  const found: Declaration[] = [];
  let buffer = "";
  const flush = () => {
    const text = buffer.trim();
    buffer = "";
    const colon = text.indexOf(":");
    if (colon < 0) return;
    const property = text.slice(0, colon).trim().toLowerCase();
    const value = text.slice(colon + 1).trim();
    const physical =
      PHYSICAL_PROPERTY.test(property) ||
      (PHYSICAL_KEYWORD_PROPERTY.test(property) && PHYSICAL_KEYWORD.test(value)) ||
      (POSITION_PROPERTY.test(property) && POSITION_KEYWORD.test(value));
    if (physical) found.push({ selector: selectors.at(-1) ?? "", property });
  };
  for (const char of source) {
    if (char === "{") {
      selectors.push(buffer.trim().replace(/\s+/g, " "));
      buffer = "";
    } else if (char === ";") {
      flush();
    } else if (char === "}") {
      flush();
      selectors.pop();
    } else {
      buffer += char;
    }
  }
  return found;
}

function staleEntries(
  entries: PhysicalByDesign[],
  found: Array<Declaration & { file: string }>,
): PhysicalByDesign[] {
  return entries.filter(
    (entry) =>
      !found.some(
        (item) =>
          item.file === entry.file &&
          item.selector === entry.selector &&
          item.property === entry.property,
      ),
  );
}

// Read from disk: vitest replaces imported CSS, `?raw` included, with an empty string.
const css: Record<string, string> = Object.fromEntries(
  componentSlugs().map((slug) => [
    `${slug}/${slug}.css`,
    readFileSync(join(COMPONENTS_DIR, slug, `${slug}.css`), "utf8"),
  ]),
);
const found = Object.entries(css).flatMap(([file, text]) =>
  physicalDeclarations(text).map((declaration) => ({ file, ...declaration })),
);

const ACTIVE_TAB_OFFSET =
  "Base UI's --active-tab-left is an offset from the physical left edge, in both directions";
const SWIPE_RESOLVED =
  "swipe direction is already resolved from side and reading direction in drawer.tsx (swipeDirectionFor)";
const SPINNER_GAP = "the gap in a rotating ring; direction does not apply";
const ARROW_CENTRE = "centres the arrow; paired with a -50% translate";
const FLOATING_SIDE = "Floating UI's data-side is the physical side";

const PHYSICAL_BY_DESIGN: PhysicalByDesign[] = [
  {
    file: "button/button.css",
    selector: ".jp-button__spinner",
    property: "border-right-color",
    reason: SPINNER_GAP,
  },
  {
    file: "drawer/drawer.css",
    selector: '.jp-drawer[data-swipe-direction="left"]',
    property: "border-right-width",
    reason: SWIPE_RESOLVED,
  },
  {
    file: "drawer/drawer.css",
    selector: '.jp-drawer[data-swipe-direction="right"]',
    property: "border-left-width",
    reason: SWIPE_RESOLVED,
  },
  {
    file: "drawer/drawer.css",
    selector: '.jp-drawer[data-swipe-direction="up"]',
    property: "border-bottom-left-radius",
    reason: SWIPE_RESOLVED,
  },
  {
    file: "drawer/drawer.css",
    selector: '.jp-drawer[data-swipe-direction="up"]',
    property: "border-bottom-right-radius",
    reason: SWIPE_RESOLVED,
  },
  {
    file: "drawer/drawer.css",
    selector: '.jp-drawer[data-swipe-direction="down"]',
    property: "border-top-left-radius",
    reason: SWIPE_RESOLVED,
  },
  {
    file: "drawer/drawer.css",
    selector: '.jp-drawer[data-swipe-direction="down"]',
    property: "border-top-right-radius",
    reason: SWIPE_RESOLVED,
  },
  {
    file: "hover-card/hover-card.css",
    selector: ".jp-hover-card__arrow::before",
    property: "left",
    reason: ARROW_CENTRE,
  },
  {
    file: "hover-card/hover-card.css",
    selector: '.jp-hover-card__arrow[data-side="left"]',
    property: "right",
    reason: FLOATING_SIDE,
  },
  {
    file: "hover-card/hover-card.css",
    selector: '.jp-hover-card__arrow[data-side="right"]',
    property: "left",
    reason: FLOATING_SIDE,
  },
  {
    file: "popover/popover.css",
    selector: ".jp-popover__arrow::before",
    property: "left",
    reason: ARROW_CENTRE,
  },
  {
    file: "popover/popover.css",
    selector: '.jp-popover__arrow[data-side="left"]',
    property: "right",
    reason: FLOATING_SIDE,
  },
  {
    file: "popover/popover.css",
    selector: '.jp-popover__arrow[data-side="right"]',
    property: "left",
    reason: FLOATING_SIDE,
  },
  {
    file: "tooltip/tooltip.css",
    selector: ".jp-tooltip__arrow::before",
    property: "left",
    reason: ARROW_CENTRE,
  },
  {
    file: "tooltip/tooltip.css",
    selector: '.jp-tooltip__arrow[data-side="left"]',
    property: "right",
    reason: FLOATING_SIDE,
  },
  {
    file: "tooltip/tooltip.css",
    selector: '.jp-tooltip__arrow[data-side="right"]',
    property: "left",
    reason: FLOATING_SIDE,
  },
  {
    file: "tabs/tabs.css",
    selector: '.jp-tabs[data-variant="underline"] .jp-tabs__indicator',
    property: "left",
    reason: ACTIVE_TAB_OFFSET,
  },
  {
    file: "tabs/tabs.css",
    selector: '.jp-tabs[data-variant="pills"] .jp-tabs__indicator',
    property: "left",
    reason: ACTIVE_TAB_OFFSET,
  },
];

const FIXTURE =
  ".a { margin-left: 1px; padding-inline: 0; text-align: left } @media (min-width: 1px) { .b { right: 0; text-align: start } }";
const POSITION_FIXTURE =
  ".a { background-position: right 4px top; object-position: left top; mask-position: 100% 0; box-shadow: 2px 0 red; translate: 4px 0; transform: translateX(4px) }";

const NOPE: PhysicalByDesign = {
  file: "tabs/tabs.css",
  selector: ".nope",
  property: "left",
  reason: "control",
};

describe("component stylesheets", () => {
  it("finds physical declarations inside rules and at-rules", () => {
    expect(physicalDeclarations(FIXTURE)).toEqual([
      { selector: ".a", property: "margin-left" },
      { selector: ".a", property: "text-align" },
      { selector: ".b", property: "right" },
    ]);
  });

  it("flags left and right positions but cannot judge box-shadow, translate or transform offsets", () => {
    expect(physicalDeclarations(POSITION_FIXTURE)).toEqual([
      { selector: ".a", property: "background-position" },
      { selector: ".a", property: "object-position" },
    ]);
  });

  it("uses logical properties wherever direction matters", () => {
    const unlisted = found.filter(
      (item) =>
        !PHYSICAL_BY_DESIGN.some(
          (entry) =>
            entry.file === item.file &&
            entry.selector === item.selector &&
            entry.property === item.property,
        ),
    );
    expect(unlisted).toEqual([]);
  });

  it("keeps no stale physical-by-design entries", () => {
    expect(staleEntries(PHYSICAL_BY_DESIGN, found)).toEqual([]);
    expect(staleEntries([NOPE], found)).toEqual([NOPE]);
  });

  it("places the dialog close button and the vertical tabs indicator by logical sides", () => {
    expect(css["dialog/dialog.css"]).toMatch(
      /\.jp-dialog__close \{[^}]*inset-inline-end: var\(--jp-space-4\);/,
    );
    expect(css["tabs/tabs.css"]).toMatch(
      /\[data-orientation="vertical"\] \.jp-tabs__indicator \{[^}]*inset-inline-end: 0;[^}]*inset-inline-start: auto;/,
    );
    // The rail is a box-shadow, which the declaration scan above does not read.
    expect(css["tabs/tabs.css"]).toMatch(
      /\[data-orientation="vertical"\] \.jp-tabs__list:dir\(rtl\) \{[^}]*box-shadow: inset var\(--jp-rule-width\) 0/,
    );
  });
});
