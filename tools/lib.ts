import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { ComponentMeta } from "../packages/styles/src/internal/define.ts";

export const ROOT = join(import.meta.dirname, "..");
export const STYLES_DIR = join(ROOT, "packages/styles");
export const SRC_DIR = join(STYLES_DIR, "src");
export const COMPONENTS_DIR = join(SRC_DIR, "components");
export const RECIPES_DIR = join(SRC_DIR, "recipes");

/** Component folder names (kebab-case slugs), sorted. */
export function componentSlugs(): string[] {
  return readdirSync(COMPONENTS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

/** Loads `components/<slug>/<slug>.meta.ts`. */
export async function loadMeta(slug: string): Promise<ComponentMeta> {
  const file = join(COMPONENTS_DIR, slug, `${slug}.meta.ts`);
  return ((await import(file)) as { default: ComponentMeta }).default;
}

export function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}
