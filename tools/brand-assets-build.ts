import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Brand } from "../packages/styles/src/brand/define.ts";
import { exportPalette, exportTemplatePalette } from "./brand-palette.ts";
import { ROOT, SRC_DIR, STYLES_DIR } from "./lib.ts";
import { pngSize } from "./png.ts";
import { rasterise } from "./rasterise.ts";
import { withSsrModules } from "./ssr.ts";

export interface AssetRecord {
  file: string;
  label: string;
  format: "SVG" | "PNG" | "ICO" | "ZIP";
  width?: number;
  height?: number;
  bytes: number;
}

export const BRAND_ASSETS_DIR = join(ROOT, "apps/gallery/brand-assets");
export const FONT_CSS_FILE = join(STYLES_DIR, "dist/fonts/inter-tight.css");

export async function buildBrandAssets(outDir: string): Promise<AssetRecord[]> {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  return withSsrModules(async (load) => {
    const { jplimack: brand } = (await load(join(SRC_DIR, "brand/jplimack.ts"))) as {
      jplimack: Brand;
    };
    const { AppIcon, ICON_PADDING } = (await load(
      join(SRC_DIR, "brand/templates.tsx"),
    )) as typeof import("../packages/styles/src/brand/templates.tsx");
    const ICONS = [
      {
        file: "apple-touch-icon.png",
        label: "Apple touch icon",
        size: 180,
        padding: ICON_PADDING.touch,
        filled: true,
      },
      { file: "icon-192.png", label: "App icon", size: 192, padding: 0, filled: false },
      { file: "icon-512.png", label: "App icon, large", size: 512, padding: 0, filled: false },
      {
        file: "icon-maskable-512.png",
        label: "Maskable app icon",
        size: 512,
        padding: ICON_PADDING.maskable,
        filled: true,
      },
    ];
    const mark = brand.logos.find((logo) => logo.variant === "mark");
    if (!mark) throw new Error(`brand "${brand.name}" has no "mark" logo`);
    const records: AssetRecord[] = [];
    const svg = renderToStaticMarkup(
      createElement(mark.Artwork, { palette: exportPalette("light") }),
    );
    writeFileSync(join(outDir, "icon.svg"), svg);
    records.push({
      file: "icon.svg",
      label: "Favicon (SVG)",
      format: "SVG",
      bytes: Buffer.byteLength(svg),
    });
    const pngs = await rasterise(
      ICONS.map((icon) => ({
        svg: renderToStaticMarkup(
          createElement(AppIcon, {
            brand,
            size: icon.size,
            padding: icon.padding,
            palette: exportPalette("light"),
            ...(icon.filled ? { background: exportTemplatePalette("light").paper } : {}),
          }),
        ),
        width: icon.size,
        height: icon.size,
      })),
      FONT_CSS_FILE,
    );
    for (const [i, icon] of ICONS.entries()) {
      const png = pngs[i];
      if (!png) throw new Error(`brand-assets: no image for ${icon.file}`);
      const { width, height } = pngSize(png);
      if (width !== icon.size || height !== icon.size)
        throw new Error(
          `brand-assets: ${icon.file} is ${width}×${height}, expected ${icon.size}×${icon.size}`,
        );
      writeFileSync(join(outDir, icon.file), png);
      records.push({
        file: icon.file,
        label: icon.label,
        format: "PNG",
        width: icon.size,
        height: icon.size,
        bytes: png.length,
      });
    }
    return records;
  });
}
