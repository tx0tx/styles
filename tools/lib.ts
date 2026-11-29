import { readdirSync } from "node:fs";
import { join } from "node:path";

export const ROOT = join(import.meta.dirname, "..");
export const STYLES_DIR = join(ROOT, "packages/styles");
export const SRC_DIR = join(STYLES_DIR, "src");
export const COMPONENTS_DIR = join(SRC_DIR, "components");

/** Component folder names (kebab-case slugs), sorted. */
export function componentSlugs(): string[] {
  return readdirSync(COMPONENTS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}
