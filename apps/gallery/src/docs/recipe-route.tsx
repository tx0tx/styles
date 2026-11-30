import manifest from "virtual:jp-manifest";
import { findRecipe } from "./recipe-routes.ts";
import { RecipePage, RecipesIndexPage } from "./recipes-page.tsx";

/** The recipes index or one recipe, from the full manifest, which loads with this chunk. */
export function RecipeRoute({ route, previewWidth }: { route: string; previewWidth: string }) {
  if (route === "/docs/recipes") return <RecipesIndexPage recipes={manifest.recipes} />;
  const recipe = findRecipe(manifest.recipes, route);
  return recipe ? (
    <RecipePage key={recipe.slug} recipe={recipe} previewWidth={previewWidth} />
  ) : null;
}
