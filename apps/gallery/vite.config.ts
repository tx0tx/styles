import { join } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { manifestPlugin } from "./vite-plugin-manifest.ts";

const repoRoot = join(import.meta.dirname, "../..");
const stylesSrc = join(repoRoot, "packages/styles/src");
const mcpSrc = join(repoRoot, "packages/mcp/src");

export default defineConfig({
  // Relative asset paths, so the built site works from any sub-path or a file server.
  base: "./",
  plugins: [react(), manifestPlugin(repoRoot)],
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
      { find: /^@jplimack\/styles$/, replacement: join(stylesSrc, "index.ts") },
      { find: "@styles-src", replacement: stylesSrc },
      { find: "@mcp-src", replacement: mcpSrc },
    ],
  },
  server: { fs: { allow: [repoRoot] } },
});
