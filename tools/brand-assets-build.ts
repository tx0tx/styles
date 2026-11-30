import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Brand } from "../packages/styles/src/brand/define.ts";
import { FONTS } from "../packages/styles/src/tokens/definitions.ts";
import { exportPalette, exportTemplatePalette } from "./brand-palette.ts";
import { ico } from "./ico.ts";
import { ROOT, SRC_DIR, STYLES_DIR } from "./lib.ts";
import { pngSize } from "./png.ts";
import { rasterise } from "./rasterise.ts";
import { withSsrModules } from "./ssr.ts";
import { zip } from "./zip.ts";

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
const FAVICON_SIZES = [16, 32, 48] as const;

export async function buildBrandAssets(outDir: string): Promise<AssetRecord[]> {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  return withSsrModules(async (load) => {
    const { jplimack: brand } = (await load(join(SRC_DIR, "brand/jplimack.ts"))) as {
      jplimack: Brand;
    };
    const { AppIcon, ICON_PADDING, SOCIAL_CARD_HEIGHT, SOCIAL_CARD_WIDTH, SocialCard } =
      (await load(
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
    const faviconPngs = await rasterise(
      FAVICON_SIZES.map((size) => ({
        svg: renderToStaticMarkup(
          createElement(AppIcon, { brand, size, palette: exportPalette("light") }),
        ),
        width: size,
        height: size,
      })),
      FONT_CSS_FILE,
    );
    const faviconImages = FAVICON_SIZES.map((size, index) => {
      const png = faviconPngs[index];
      if (!png) throw new Error(`brand-assets: no image for favicon ${size}`);
      const { width, height } = pngSize(png);
      if (width !== size || height !== size)
        throw new Error(
          `brand-assets: favicon.ico is ${width}×${height}, expected ${size}×${size}`,
        );
      return { size, png };
    });
    const favicon = ico(faviconImages);
    writeFileSync(join(outDir, "favicon.ico"), favicon);
    records.push({ file: "favicon.ico", label: "Favicon", format: "ICO", bytes: favicon.length });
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
    const fontFamily = FONTS["font-sans"]?.value;
    if (!fontFamily) throw new Error("brand-assets: token font-sans is missing");
    const cardSvg = renderToStaticMarkup(
      createElement(SocialCard, { brand, palette: exportTemplatePalette("light"), fontFamily }),
    );
    const [card] = await rasterise(
      [{ svg: cardSvg, width: SOCIAL_CARD_WIDTH, height: SOCIAL_CARD_HEIGHT }],
      FONT_CSS_FILE,
    );
    if (!card) throw new Error("brand-assets: no image for social-card.png");
    const cardSize = pngSize(card);
    if (cardSize.width !== SOCIAL_CARD_WIDTH || cardSize.height !== SOCIAL_CARD_HEIGHT)
      throw new Error(
        `brand-assets: social-card.png is ${cardSize.width}×${cardSize.height}, expected ${SOCIAL_CARD_WIDTH}×${SOCIAL_CARD_HEIGHT}`,
      );
    writeFileSync(join(outDir, "social-card.png"), card);
    records.push({
      file: "social-card.png",
      label: "Social card",
      format: "PNG",
      width: SOCIAL_CARD_WIDTH,
      height: SOCIAL_CARD_HEIGHT,
      bytes: card.length,
    });
    const slug = brand.name.toLowerCase();
    const zipFile = `${slug}-brand-assets.zip`;
    const logoFiles = brand.logos.flatMap((logo) =>
      (["light", "dark"] as const).map((scheme) => ({
        name: `logos/${slug}-${logo.variant}-${scheme}.svg`,
        label: `${logo.label}, for ${scheme} backgrounds`,
        data: renderToStaticMarkup(createElement(logo.Artwork, { palette: exportPalette(scheme) })),
      })),
    );
    const readme = [
      `${brand.name} brand assets`,
      "",
      "Generated from packages/styles/src/brand/ by make brand-assets.",
      "",
      ...records.map((record) => `${record.file}: ${record.label}`),
      ...logoFiles.map((logo) => `${logo.name}: ${logo.label}`),
      "",
    ].join("\n");
    const archive = zip([
      ...records.map((record) => ({
        name: record.file,
        data: readFileSync(join(outDir, record.file)),
      })),
      ...logoFiles.map(({ name, data }) => ({ name, data })),
      { name: "README.txt", data: readme },
    ]);
    writeFileSync(join(outDir, zipFile), archive);
    const files: AssetRecord[] = [
      { file: zipFile, label: "Every brand file", format: "ZIP", bytes: archive.length },
      ...records,
    ];
    writeFileSync(
      join(outDir, "index.json"),
      `${JSON.stringify({ brand: brand.name, files }, null, 2)}\n`,
    );
    return files;
  });
}
