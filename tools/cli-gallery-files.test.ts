import { existsSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { copyGallery, galleryFiles, missingDependencies } from "./cli-gallery-files.ts";
import { ROOT } from "./lib.ts";

const { dependencies: cliDependencies } = JSON.parse(
  readFileSync(join(ROOT, "packages/cli/package.json"), "utf8"),
) as { dependencies: Record<string, string> };

describe("cli gallery files", () => {
  it("lists the gallery and library sources without tests", () => {
    const files = galleryFiles(ROOT);
    const names = files.map(({ to }) => to);
    expect(names).toEqual(
      expect.arrayContaining([
        "tsconfig.base.json",
        "apps/gallery/index.html",
        "apps/gallery/tsconfig.json",
        "apps/gallery/vite-plugin-theme.ts",
        "packages/styles/src/components/button/button.tsx",
        "packages/styles/manifest.generated.json",
        "packages/mcp/src/guide.ts",
        "packages/mcp/src/http-constants.ts",
      ]),
    );
    for (const { from, to } of files) expect(to).toBe(relative(ROOT, from));
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    for (const name of names) {
      expect(name).not.toMatch(/\.test\.tsx?$/);
      expect(name).not.toBe("packages/styles/src/test-env.d.ts");
      expect(name).not.toBe("apps/gallery/src/test-env.d.ts");
      expect(name.startsWith("apps/gallery/test-fixtures/")).toBe(false);
      expect(name.startsWith("packages/mcp/src/server")).toBe(false);
    }
  });

  it("names packages the sources import but the CLI does not declare", () => {
    const sources = [
      'import { createRoot } from "react-dom/client";',
      'import { mergeProps } from "@base-ui/react/merge-props";',
      'import { readFileSync } from "node:fs";',
      'import manifest from "virtual:jp-manifest";',
      'import { color } from "@styles-src/theme/color.ts";',
      'import { guide } from "@mcp-src/guide.ts";',
      'import { local } from "./local.ts";',
      'const css = `import "tailwindcss";`;',
      'import type { Plugin } from "rollup";',
    ];
    const dependencies = { "react-dom": "19.3.1", "@base-ui/react": "1.9.0" };
    expect(missingDependencies(sources, dependencies)).toEqual([]);
    expect(missingDependencies(sources, { "@base-ui/react": "1.9.0" })).toEqual(["react-dom"]);
  });

  it("refuses to copy when a dependency is missing", () => {
    const outDir = mkdtempSync(join(tmpdir(), "jp-cli-gallery-"));
    expect(() => copyGallery(ROOT, outDir, {})).toThrow(
      /^cli-gallery: add to packages\/cli\/package\.json dependencies: .*react-dom/,
    );
    expect(readdirSync(outDir)).toEqual([]);
    copyGallery(ROOT, outDir, cliDependencies);
    expect(existsSync(join(outDir, "apps/gallery/index.html"))).toBe(true);
    expect(existsSync(join(outDir, "packages/styles/src/components/button/button.tsx"))).toBe(true);
  });
});
