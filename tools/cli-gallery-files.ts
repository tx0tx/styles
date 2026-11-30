import { copyFileSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import ts from "typescript-api";

type GalleryFile = { from: string; to: string };

const FIXED_FILES = [
  "tsconfig.base.json",
  "apps/gallery/index.html",
  "apps/gallery/tsconfig.json",
  "apps/gallery/vite.config.ts",
  "apps/gallery/vite-plugin-manifest.ts",
  "apps/gallery/vite-plugin-brand.ts",
  "apps/gallery/vite-plugin-theme.ts",
  "packages/styles/tsconfig.json",
  "packages/styles/manifest.generated.json",
  "packages/mcp/tsconfig.json",
  "packages/mcp/src/guide.ts",
  "packages/mcp/src/tool-docs.ts",
  "packages/mcp/src/setup-guide.ts",
  "packages/mcp/src/http-constants.ts",
];
const WALKED_DIRS = ["apps/gallery/src", "packages/styles/src"];
const EXCLUDED_FILES = ["packages/styles/src/test-env.d.ts", "apps/gallery/src/test-env.d.ts"];
const NOT_PACKAGES = ["virtual:", "@styles-src/", "@mcp-src/", "node:", ".", "/"];

/** Gallery and library sources the CLI ships, as source and destination (relative to the repo root). */
export function galleryFiles(root: string): GalleryFile[] {
  const walked = WALKED_DIRS.flatMap((dir) =>
    readdirSync(join(root, dir), { withFileTypes: true, recursive: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name)),
  );
  return [...FIXED_FILES.map((file) => join(root, file)), ...walked]
    .map((from) => ({ from, to: relative(root, from) }))
    .filter(({ to }) => !/\.test\.tsx?$/.test(to) && !EXCLUDED_FILES.includes(to))
    .sort((a, b) => a.to.localeCompare(b.to));
}

/** Package names the sources import at runtime that `dependencies` does not declare. */
export function missingDependencies(
  sources: readonly string[],
  dependencies: Record<string, string>,
): string[] {
  const missing = new Set<string>();
  for (const source of sources) {
    for (const file of ts.preProcessFile(source, true, true).importedFiles) {
      const name = file.fileName;
      if (NOT_PACKAGES.some((prefix) => name.startsWith(prefix))) continue;
      const head = source.slice(0, file.pos);
      const statement = head.slice(
        Math.max(head.lastIndexOf("import"), head.lastIndexOf("export")),
      );
      if (/^(?:import|export)\s+type\s/.test(statement)) continue;
      const parts = name.split("/");
      const pkg = name.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? name);
      if (!(pkg in dependencies)) missing.add(pkg);
    }
  }
  return [...missing].sort();
}

/** Copies the gallery sources into `outDir`, refusing first when the CLI lacks a dependency they import. */
export function copyGallery(
  root: string,
  outDir: string,
  dependencies: Record<string, string>,
): void {
  const files = galleryFiles(root);
  const missing = missingDependencies(
    files.filter(({ to }) => /\.tsx?$/.test(to)).map(({ from }) => readFileSync(from, "utf8")),
    dependencies,
  );
  if (missing.length > 0)
    throw new Error(
      `cli-gallery: add to packages/cli/package.json dependencies: ${missing.join(", ")}`,
    );
  for (const { from, to } of files) {
    mkdirSync(dirname(join(outDir, to)), { recursive: true });
    copyFileSync(from, join(outDir, to));
  }
}
