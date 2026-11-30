import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Manifest } from "@jplimack/styles";
import { describe, expect, it, vi } from "vitest";
import { manifestPlugin } from "../vite-plugin-manifest.ts";
import { toManifestIndex } from "./manifest-index.ts";

type Hooks = {
  resolveId(id: string): string | undefined;
  load(this: { addWatchFile(file: string): void }, id: string): string | undefined;
};

const repoRoot = join(import.meta.dirname, "../../..");
const manifestFile = join(repoRoot, "packages/styles/manifest.generated.json");

describe("manifestPlugin", () => {
  it("serves the names-only index as virtual:jp-manifest-index", () => {
    const hooks = manifestPlugin(repoRoot) as unknown as Hooks;
    const context = { addWatchFile: vi.fn() };
    const manifest = JSON.parse(readFileSync(manifestFile, "utf8")) as Manifest;
    expect(hooks.resolveId("virtual:jp-manifest-index")).toBe("\0virtual:jp-manifest-index");
    expect(hooks.load.call(context, "\0virtual:jp-manifest-index")).toBe(
      `export default ${JSON.stringify(toManifestIndex(manifest))};`,
    );
    expect(context.addWatchFile).toHaveBeenCalledWith(manifestFile);
  });
});
