import type { Manifest } from "@jplimack/styles";
import { jplimack } from "@styles-src/brand/jplimack.ts";
import { HUES } from "@styles-src/tokens/definitions.ts";
import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import manifest from "../../../../packages/styles/manifest.generated.json" with { type: "json" };
import { axeViolations } from "../../../../tools/axe.ts";
import { BRAND_PAGES } from "../site-map.ts";
import { ThemeEditorProvider } from "../theme-state.tsx";
import { BrandIconographyPage } from "./brand/iconography-page.tsx";
import { BrandImageryPage } from "./brand/imagery-page.tsx";
import { BrandMotionPage } from "./brand/motion-page.tsx";
import {
  BrandColourPage,
  BrandLogoPage,
  BrandTypographyPage,
  BrandVoicePage,
} from "./brand-pages.tsx";
import { BRAND_LOADERS, BRAND_ROUTES } from "./brand-routes.ts";
import { ComponentPage } from "./component-page.tsx";

const button = (manifest as unknown as Manifest).components.find(
  (entry) => entry.slug === "button",
);
if (!button) throw new Error("the manifest has no button entry");

describe("brand pages use the library components", () => {
  it("colour page draws swatches with the library", () => {
    const { container } = render(
      <ThemeEditorProvider>
        <BrandColourPage brand={jplimack} />
      </ThemeEditorProvider>,
    );
    expect(
      screen.getByRole("list", { name: "Brand colours" }).querySelectorAll(".jp-color-swatch"),
    ).toHaveLength(jplimack.colors.length);
    for (const hue of Object.keys(HUES)) {
      expect(screen.getByRole("list", { name: `${hue} ramp` }).getAttribute("data-layout")).toBe(
        "ramp",
      );
    }
    expect(screen.getByRole("list", { name: "Chart palette" })).toBeTruthy();
    expect(container.querySelectorAll('[class^="g-swatch"], [class^="g-chip"]')).toHaveLength(0);
  });

  it("typography page uses type specimens", () => {
    const { container } = render(
      <ThemeEditorProvider>
        <BrandTypographyPage brand={jplimack} />
      </ThemeEditorProvider>,
    );
    expect(container.querySelectorAll("figure.jp-type-specimen")).toHaveLength(
      jplimack.typography.length,
    );
    expect(container.querySelectorAll(".g-specimen")).toHaveLength(0);
  });

  it("logo page frames clear space and offers SVG downloads", () => {
    const { container } = render(
      <ThemeEditorProvider>
        <BrandLogoPage brand={jplimack} />
      </ThemeEditorProvider>,
    );
    expect(container.querySelectorAll("figure.jp-clear-space")).toHaveLength(1);
    expect(container.querySelectorAll('.jp-do-dont[data-kind="dont"]')).toHaveLength(
      jplimack.logoRules.misuse.length,
    );
    const links = Array.from(container.querySelectorAll("a.jp-asset-download"));
    expect(links.map((link) => link.getAttribute("download"))).toEqual(
      jplimack.logos.flatMap((logo) => [
        `jplimack-${logo.variant}-light.svg`,
        `jplimack-${logo.variant}-dark.svg`,
      ]),
    );
    for (const link of links) {
      expect(link.getAttribute("href")?.startsWith("data:image/svg+xml")).toBe(true);
    }
  });

  it("do and don't guidance uses the library DoDont", async () => {
    const voice = render(
      <ThemeEditorProvider>
        <BrandVoicePage brand={jplimack} />
      </ThemeEditorProvider>,
    );
    expect(voice.container.querySelectorAll(".jp-do-dont")).toHaveLength(
      jplimack.voice.principles.length * 2 + 2,
    );
    expect(voice.container.querySelectorAll(".g-dodont")).toHaveLength(0);
    voice.unmount();

    const page = render(
      <ThemeEditorProvider>
        <ComponentPage component={button} previewWidth="100%" />
      </ThemeEditorProvider>,
    );
    expect(page.container.querySelectorAll(".jp-do-dont")).toHaveLength(
      (button.usage?.do?.length ?? 0) + (button.usage?.dont?.length ?? 0),
    );
    expect(page.container.querySelectorAll(".g-dodont")).toHaveLength(0);
    expect("DoDont" in (await import("../ui.tsx"))).toBe(false);
  });
});

describe("brand route table", () => {
  it("has one loader per brand page", () => {
    expect(new Set(BRAND_PAGES.map((page) => page.label)).size).toBe(BRAND_PAGES.length);
    expect(Object.keys(BRAND_LOADERS).sort()).toEqual(BRAND_PAGES.map((page) => page.label).sort());
    expect(BRAND_ROUTES.map((route) => route.label)).toEqual([
      "Overview",
      "Logo",
      "Colour",
      "Typography",
      "Voice and tone",
      "Iconography",
      "Imagery",
      "Motion",
      "Layout and spacing",
      "Applications",
      "Downloads",
    ]);
    expect(BRAND_ROUTES.some((route) => route.path === "/brand/guidelines")).toBe(false);
  });

  it("lists each rule on the iconography, imagery and motion pages", () => {
    const brand = {
      ...jplimack,
      iconography: ["A", "B"],
      imagery: ["C", "D"],
      motion: ["E", "F"],
    };
    const cases = [
      ["iconography", BrandIconographyPage, ["A", "B"]],
      ["imagery", BrandImageryPage, ["C", "D"]],
      ["motion", BrandMotionPage, ["E", "F"]],
    ] as const;
    for (const [name, Page, rules] of cases) {
      const { container, unmount } = render(
        <ThemeEditorProvider>
          <Page brand={brand} />
        </ThemeEditorProvider>,
      );
      expect(
        Array.from(
          container.querySelectorAll(`section[aria-labelledby="${name}-rules"] li`),
          (item) => item.textContent,
        ),
      ).toEqual(rules);
      expect(container.querySelector(`#${name}-rules`)?.textContent).toBe("Rules");
      unmount();
    }
  });
});

describe.each(BRAND_ROUTES)("$label brand page", (route) => {
  it("renders on the server", async () => {
    const Page = await route.load();
    expect(
      renderToString(
        <ThemeEditorProvider>
          <Page brand={jplimack} />
        </ThemeEditorProvider>,
      ),
    ).toContain("<h1");
  });

  it("has one h1 and no accessibility violations", async () => {
    const Page = await route.load();
    const { container } = render(
      <ThemeEditorProvider>
        <Page brand={jplimack} />
      </ThemeEditorProvider>,
    );
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(await axeViolations(container)).toEqual([]);
  });
});
