import { BRAND_ASSETS_DIR, buildBrandAssets } from "./brand-assets-build.ts";

const records = await buildBrandAssets(BRAND_ASSETS_DIR);
console.log(`brand-assets: ${records.length} files in apps/gallery/brand-assets`);
