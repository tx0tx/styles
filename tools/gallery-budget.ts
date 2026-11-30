/**
 * Fails when the JavaScript or CSS the built gallery loads before its first render grows past
 * its gzip budget. Run by `make gallery-budget` after `make gallery-build`.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { checkGallery, type GalleryRules } from "./initial-assets.ts";
import { ROOT } from "./lib.ts";

/** Budgets in gzip bytes, set by the ratchet rule from the measured first load (D-025). */
const GALLERY_RULES: GalleryRules = {
  initialJs: 160_000,
  initialCss: 60_000,
  lazyChunks: [
    "getting-started-page",
    "project-page",
    "theming-page",
    "examples-page",
    "mcp-page",
    "recipe-route",
    "brand-pages",
    "tokens-page",
    "component-route",
    "theme-picker-page",
    "theme-editor",
    "favicon",
    "button.examples",
    "line-chart.examples",
    "dialog.playground",
  ],
  forbiddenInInitial: [
    "renderToStaticMarkup",
    "Whole pages built only from library components",
    "partDocs",
  ],
};

const DIST = join(ROOT, "apps/gallery/dist");
const html = readFileSync(join(DIST, "index.html"), "utf8");
const assets = new Map<string, string>();
for (const file of readdirSync(join(DIST, "assets"))) {
  if (file.endsWith(".js") || file.endsWith(".css"))
    assets.set(`assets/${file}`, readFileSync(join(DIST, "assets", file), "utf8"));
}
const report = checkGallery(html, assets, GALLERY_RULES);
for (const line of report.lines) console.log(line);
for (const problem of report.problems) console.error(`error: ${problem}`);
if (report.problems.length > 0) process.exit(1);
console.log("gallery-budget: first load is within budget");
