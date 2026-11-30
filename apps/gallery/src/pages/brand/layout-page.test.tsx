import type { Brand } from "@jplimack/styles/brand";
import { jplimack } from "@styles-src/brand/jplimack.ts";
import {
  BREAKPOINTS,
  SCALARS,
  SPACE_STEPS,
  SPACE_UNIT_REM,
} from "@styles-src/tokens/definitions.ts";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThemeEditorProvider } from "../../theme-state.tsx";
import { BrandLayoutPage } from "./layout-page.tsx";

const PX_PER_REM = 16;

function renderPage(brand: Brand): HTMLElement {
  return render(
    <ThemeEditorProvider>
      <BrandLayoutPage brand={brand} />
    </ThemeEditorProvider>,
  ).container;
}

function section(container: HTMLElement, id: string): Element | null {
  return container.querySelector(`section[aria-labelledby="${id}"]`);
}

describe("layout page", () => {
  it("orders the layout sections", () => {
    const container = renderPage(jplimack);
    expect(
      Array.from(container.querySelectorAll("section.jp-brand-section"), (item) =>
        item.getAttribute("aria-labelledby"),
      ),
    ).toEqual(["layout-rules", "layout-spacing", "layout-radius", "layout-containers"]);
    expect(
      Array.from(
        section(container, "layout-rules")?.querySelectorAll("li") ?? [],
        (item) => item.textContent,
      ),
    ).toEqual(jplimack.layout);
  });

  it("tables the spacing scale", () => {
    const rows = Array.from(
      section(renderPage(jplimack), "layout-spacing")?.querySelectorAll("tbody tr") ?? [],
    );
    expect(rows).toHaveLength(SPACE_STEPS.length);
    SPACE_STEPS.forEach((step, i) => {
      const name = `space-${String(step).replace(".", "-")}`;
      const row = rows[i];
      expect(row?.textContent).toContain(`--jp-${name}`);
      expect(row?.textContent).toContain(`${step * SPACE_UNIT_REM}rem`);
      expect(row?.textContent).toContain(`${step * SPACE_UNIT_REM * PX_PER_REM}px`);
      expect(
        row?.querySelector<HTMLElement>(".g-space-bar")?.style.getPropertyValue("--g-space-bar"),
      ).toBe(`var(--jp-${name})`);
    });
  });

  it("shows radii, containers and breakpoints", () => {
    const container = renderPage(jplimack);
    expect(
      Array.from(
        section(container, "layout-radius")?.querySelectorAll<HTMLElement>(".g-radius-sample") ??
          [],
        (sample) => sample.style.getPropertyValue("--g-radius-sample"),
      ),
    ).toEqual(
      Object.keys(SCALARS)
        .filter((key) => key.startsWith("radius-"))
        .map((key) => `var(--jp-${key})`),
    );
    const tables = section(container, "layout-containers")?.querySelectorAll("table");
    expect(tables?.[0]?.querySelectorAll("tbody tr")).toHaveLength(
      Object.keys(SCALARS).filter((key) => key.startsWith("container-")).length,
    );
    expect(tables?.[1]?.querySelectorAll("tbody tr")).toHaveLength(Object.keys(BREAKPOINTS).length);
  });

  const { layout: _layout, ...withoutLayout } = jplimack;
  it.each<[string, Brand]>([
    ["no layout", withoutLayout],
    ["an empty layout", { ...jplimack, layout: [] }],
  ])("omits rules when the brand has %s", (_label, brand) => {
    expect(section(renderPage(brand), "layout-rules")).toBeNull();
  });
});
