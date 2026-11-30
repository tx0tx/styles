import type { RecipeDoc } from "@jplimack/styles";

const RECIPE_ROUTE = /^\/docs\/recipes\/([a-z0-9-]+)$/;

export function findRecipe(recipes: RecipeDoc[], route: string): RecipeDoc | undefined {
  const slug = RECIPE_ROUTE.exec(route)?.[1];
  return recipes.find((recipe) => recipe.slug === slug);
}
