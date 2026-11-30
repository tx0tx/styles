import { jplimack } from "@styles-src/brand/jplimack.ts";
import * as Icons from "@styles-src/internal/icons.tsx";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThemeEditorProvider } from "../../theme-state.tsx";
import { BrandIconographyPage } from "./iconography-page.tsx";

function renderPage(): HTMLElement {
  return render(
    <ThemeEditorProvider>
      <BrandIconographyPage brand={jplimack} />
    </ThemeEditorProvider>,
  ).container;
}

describe("iconography page", () => {
  it("orders the iconography sections", () => {
    const container = renderPage();
    expect(
      Array.from(container.querySelectorAll("section.jp-brand-section"), (section) =>
        section.getAttribute("aria-labelledby"),
      ),
    ).toEqual([
      "iconography-rules",
      "iconography-grid",
      "iconography-sizes",
      "iconography-colour",
      "iconography-set",
    ]);
  });

  it("shows every internal icon by name", () => {
    const expected = Object.entries(Icons)
      .filter(([name, value]) => name.endsWith("Icon") && typeof value === "function")
      .map(([name]) => name.slice(0, -"Icon".length))
      .sort((a, b) => a.localeCompare(b));
    const container = renderPage();
    expect(expected.length).toBeGreaterThan(0);
    expect(
      Array.from(
        container.querySelectorAll('section[aria-labelledby="iconography-set"] .g-icon-tile code'),
        (code) => code.textContent,
      ),
    ).toEqual(expected);
    for (const tile of container.querySelectorAll(".g-icon-tile")) {
      expect(tile.querySelectorAll("svg")).toHaveLength(1);
    }
  });

  it("shows the icon at each size", () => {
    const container = renderPage();
    const section = container.querySelector('section[aria-labelledby="iconography-sizes"]');
    expect(
      Array.from(section?.querySelectorAll("svg") ?? [], (svg) => [
        svg.getAttribute("width"),
        svg.getAttribute("height"),
      ]),
    ).toEqual([
      ["16", "16"],
      ["20", "20"],
      ["24", "24"],
    ]);
    expect(
      Array.from(section?.querySelectorAll("figcaption") ?? [], (caption) => caption.textContent),
    ).toEqual(["16 px", "20 px", "24 px"]);
  });

  it("pairs a do and a don't for icon colour", () => {
    const container = renderPage();
    const section = container.querySelector('section[aria-labelledby="iconography-colour"]');
    expect(section?.querySelectorAll('.jp-do-dont[data-kind="do"]') ?? []).toHaveLength(1);
    expect(section?.querySelectorAll('.jp-do-dont[data-kind="dont"]') ?? []).toHaveLength(1);
    expect(section?.querySelectorAll(".jp-do-dont__example") ?? []).toHaveLength(2);
  });
});
