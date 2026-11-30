import { dirname, join, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { brandPlugin } from "./vite-plugin-brand.ts";
import { manifestPlugin } from "./vite-plugin-manifest.ts";
import { themePlugin } from "./vite-plugin-theme.ts";

const repoRoot = join(import.meta.dirname, "../..");
const stylesSrc = join(repoRoot, "packages/styles/src");
const mcpSrc = join(repoRoot, "packages/mcp/src");
// An empty JP_GALLERY_BRAND counts as unset: the gallery shows the library's own brand.
const brandFile = process.env.JP_GALLERY_BRAND;
const brandModule = brandFile
  ? resolve(brandFile)
  : join(import.meta.dirname, "src/default-brand.ts");
const brandExport = (brandFile && process.env.JP_GALLERY_BRAND_EXPORT) || "default";
// An empty JP_GALLERY_THEME counts as unset: the gallery shows the default theme.
const themeFile = process.env.JP_GALLERY_THEME ? resolve(process.env.JP_GALLERY_THEME) : undefined;

export default defineConfig({
  // Relative asset paths, so the built site works from any sub-path or a file server.
  base: "./",
  plugins: [
    react(),
    manifestPlugin(repoRoot),
    brandPlugin({ module: brandModule, exportName: brandExport }),
    themePlugin(themeFile ? { cssFile: themeFile } : {}),
  ],
  resolve: {
    // Read the library from source so edits hot-reload without a build.
    alias: [
      { find: /^@jplimack\/styles\/brand$/, replacement: join(stylesSrc, "brand/index.ts") },
      { find: /^@jplimack\/styles\/themes$/, replacement: join(stylesSrc, "themes/index.ts") },
      { find: /^@jplimack\/styles\/tokens$/, replacement: join(stylesSrc, "tokens/index.ts") },
      {
        find: /^@jplimack\/styles\/charts\.css$/,
        replacement: join(stylesSrc, "charts.generated.css"),
      },
      {
        find: /^@jplimack\/styles\/marketing\.css$/,
        replacement: join(stylesSrc, "marketing.generated.css"),
      },
      {
        find: /^@jplimack\/styles\/styles\.css$/,
        replacement: join(stylesSrc, "styles.generated.css"),
      },
      {
        find: /^@jplimack\/styles\/tokens\.json$/,
        replacement: join(stylesSrc, "tokens/tokens.generated.json"),
      },
      {
        find: /^@jplimack\/styles\/charts$/,
        replacement: join(stylesSrc, "charts/index.generated.ts"),
      },
      {
        find: /^@jplimack\/styles\/charts\/financial$/,
        replacement: join(stylesSrc, "charts/financial/index.generated.ts"),
      },
      { find: /^@jplimack\/styles$/, replacement: join(stylesSrc, "index.ts") },
      { find: "@styles-src", replacement: stylesSrc },
      { find: "@mcp-src", replacement: mcpSrc },
    ],
  },
  server: {
    fs: { allow: [repoRoot, dirname(brandModule), ...(themeFile ? [dirname(themeFile)] : [])] },
  },
});
