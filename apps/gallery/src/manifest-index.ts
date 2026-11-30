import type { ComponentDoc, Manifest, RecipeDoc } from "@jplimack/styles";

export type ComponentSummary = Pick<ComponentDoc, "slug" | "name" | "category" | "description">;
export type RecipeSummary = Pick<RecipeDoc, "slug" | "title" | "description">;

/** What the gallery shell needs before any page loads. */
export interface ManifestIndex {
  package: string;
  components: ComponentSummary[];
  recipes: RecipeSummary[];
}

/** The manifest without props, examples or recipe code, in the manifest's order. */
export function toManifestIndex(manifest: Manifest): ManifestIndex {
  return {
    package: manifest.package,
    components: manifest.components.map(({ slug, name, category, description }) => ({
      slug,
      name,
      category,
      description,
    })),
    recipes: manifest.recipes.map(({ slug, title, description }) => ({ slug, title, description })),
  };
}
