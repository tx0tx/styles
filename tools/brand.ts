/**
 * Generates packages/styles/brand.generated.json: the brand as plain data,
 * with every logo rendered to standalone SVG for light and dark backgrounds.
 * The MCP server serves it, and exports and favicons are built from it.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import type { Brand, BrandData, LogoPalette } from "../packages/styles/src/brand/define.ts";
import { oklchToHex } from "../packages/styles/src/theme/color.ts";
import { resolveSemantic, type Scheme } from "../packages/styles/src/theme/resolve.ts";
import { SRC_DIR, STYLES_DIR } from "./lib.ts";

function exportPalette(scheme: Scheme): LogoPalette {
  return {
    accent: oklchToHex(resolveSemantic("accent", scheme)),
    onAccent: oklchToHex(resolveSemantic("accent-fg", scheme)),
    ink: oklchToHex(resolveSemantic("fg", scheme)),
  };
}

// The brand module contains JSX, which Node cannot strip on its own; Vite loads it.
const vite = await createServer({
  configFile: false,
  appType: "custom",
  logLevel: "error",
  server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
let brand: Brand;
try {
  const module = (await vite.ssrLoadModule(join(SRC_DIR, "brand/jplimack.ts"))) as {
    jplimack: Brand;
  };
  brand = module.jplimack;
} finally {
  await vite.close();
}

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
