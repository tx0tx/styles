import { jplimack } from "@styles-src/brand/jplimack.ts";
import { render, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThemeEditorProvider } from "../../theme-state.tsx";
import { BrandDownloadsPage, type GeneratedAssets } from "./downloads-page.tsx";

const ASSETS: GeneratedAssets = {
  brand: "JPlimack",
  files: [
    { file: "jplimack-brand-assets.zip", label: "Every brand file", format: "ZIP", bytes: 310_000 },
    {
      file: "social-card.png",
      label: "Social card",
      format: "PNG",
      width: 1200,
      height: 630,
      bytes: 48_213,
    },
    { file: "favicon.ico", label: "Favicon", format: "ICO", bytes: 15_086 },
  ],
};
const URLS: Record<string, string> = {
  "jplimack-brand-assets.zip": "/assets/z.zip",
  "social-card.png": "/assets/s.png",
  "favicon.ico": "/assets/f.ico",
};

function section(
  assets: GeneratedAssets | undefined,
  urls: Record<string, string>,
  id: string,
): Element {
  const { container } = render(
    <ThemeEditorProvider>
      <BrandDownloadsPage brand={jplimack} assets={assets} urls={urls} />
    </ThemeEditorProvider>,
  );
  const found = container.querySelector(`section[aria-labelledby="${id}"]`);
  if (!found) throw new Error(`no section ${id}`);
  return found;
}

describe("downloads page", () => {
  it("offers every logo as SVG for light and dark", () => {
    const links = Array.from(
      section(undefined, {}, "downloads-logos").querySelectorAll("a.jp-asset-download"),
    );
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

  it("lists generated files with the zip first", () => {
    expect(
      Array.from(
        section(ASSETS, URLS, "downloads-generated").querySelectorAll("a.jp-asset-download"),
        (link) => [
          link.getAttribute("href"),
          link.querySelector(".jp-asset-download__label")?.textContent,
          link.querySelector(".jp-asset-download__meta")?.textContent,
        ],
      ),
    ).toEqual([
      ["/assets/z.zip", "Every brand file", "ZIP310 kB"],
      ["/assets/s.png", "Social card", "PNG1200 × 630 · 48 kB"],
      ["/assets/f.ico", "Favicon", "ICO15 kB"],
    ]);
  });

  it("skips an index entry that has no bundled file", () => {
    const { "favicon.ico": _missing, ...stale } = URLS;
    expect(
      Array.from(
        section(ASSETS, stale, "downloads-generated").querySelectorAll("a.jp-asset-download"),
        (link) => link.getAttribute("download"),
      ),
    ).toEqual(["jplimack-brand-assets.zip", "social-card.png"]);
  });

  it("explains how to generate files when there are none", () => {
    const generated = section(undefined, {}, "downloads-generated");
    expect(generated.querySelector(".g-notice")?.textContent).toBe(
      "Generated files appear here after make brand-assets.",
    );
    expect(generated.querySelectorAll("a.jp-asset-download")).toHaveLength(0);
  });
});

describe("downloads page PDF link", () => {
  it("links the print view from Downloads", () => {
    const pdf = section(undefined, {}, "downloads-pdf");
    expect(pdf.querySelector("#downloads-pdf")?.textContent).toBe("Brand book PDF");
    expect(
      within(pdf as HTMLElement)
        .getByRole("link", { name: "Open the print view" })
        .getAttribute("href"),
    ).toBe("#/brand/print");
  });
});
