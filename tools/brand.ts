/**
 * Generates packages/styles/brand.generated.json: the brand as plain data,
 * with every logo rendered to standalone SVG for light and dark backgrounds.
 * The MCP server serves it, and exports and favicons are built from it.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Brand, BrandData } from "../packages/styles/src/brand/define.ts";
import type { Scheme } from "../packages/styles/src/theme/resolve.ts";
import { exportPalette } from "./brand-palette.ts";
import { SRC_DIR, STYLES_DIR } from "./lib.ts";
import { withSsrModules } from "./ssr.ts";

const brand = await withSsrModules(
  async (load) =>
    ((await load(join(SRC_DIR, "brand/jplimack.ts"))) as { jplimack: Brand }).jplimack,
);

const data: BrandData = {
  ...brand,
  logos: brand.logos.map(({ Artwork, ...logo }) => {
    const svg = (scheme: Scheme) =>
      renderToStaticMarkup(createElement(Artwork, { palette: exportPalette(scheme) }));
    return { ...logo, svg: { light: svg("light"), dark: svg("dark") } };
  }),
};

writeFileSync(join(STYLES_DIR, "brand.generated.json"), `${JSON.stringify(data, null, 2)}\n`);
console.log(`brand: ${brand.name}, ${data.logos.length} logos`);
