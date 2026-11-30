import { type RecipeDoc, Tab, Tabs, TabsList, TabsPanel } from "@jplimack/styles";
import type { ComponentType } from "react";
import { href } from "../router.ts";
import { CodeBlock, ErrorBoundary, PageHeader } from "../ui.tsx";

const RECIPE_ROUTE = /^\/docs\/recipes\/([a-z0-9-]+)$/;

const recipeModules = import.meta.glob<Record<string, ComponentType>>(
  "../../../../packages/styles/src/recipes/*.recipe.tsx",
  { eager: true },
);

function recipeComponent(slug: string): ComponentType | undefined {
  const entry = Object.entries(recipeModules).find(([path]) =>
    path.endsWith(`/${slug}.recipe.tsx`),
  );
  return entry ? Object.values(entry[1])[0] : undefined;
}

export function findRecipe(recipes: RecipeDoc[], route: string): RecipeDoc | undefined {
  const slug = RECIPE_ROUTE.exec(route)?.[1];
  return recipes.find((recipe) => recipe.slug === slug);
}

export function RecipesIndexPage({ recipes }: { recipes: RecipeDoc[] }) {
  return (
    <article>
      <PageHeader
        eyebrow="Docs"
        title="Page recipes"
        lead="Whole pages built only from library components. Each one renders on the server and passes the accessibility suite; copy it, then replace the sample copy and data."
      />
      {recipes.length === 0 ? (
        <p>No recipes yet.</p>
      ) : (
        <ul className="g-list">
          {recipes.map((recipe) => (
            <li key={recipe.slug}>
              <a href={href(`/docs/recipes/${recipe.slug}`)}>{recipe.title}</a>
              <p>{recipe.description}</p>
              <p className="g-meta">{`Uses ${recipe.components.join(", ")}`}</p>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export function RecipePage({ recipe, previewWidth }: { recipe: RecipeDoc; previewWidth: string }) {
  const Recipe = recipeComponent(recipe.slug);
  return (
    <article>
      <PageHeader eyebrow="Page recipe" title={recipe.title} lead={recipe.description} />
      <p className="g-meta">{`Uses ${recipe.components.join(", ")}`}</p>
      <Tabs defaultValue="preview" variant="pills">
        <TabsList aria-label={`${recipe.title} recipe view`}>
          <Tab value="preview">Preview</Tab>
          <Tab value="code">Code</Tab>
        </TabsList>
        <TabsPanel value="preview" keepMounted>
          {/* biome-ignore lint/a11y/useSemanticElements: a fieldset adds form semantics and a named section is a landmark that would nest the dashboard recipe's main */}
          <div
            className="g-preview"
            role="group"
            aria-label={`${recipe.title} preview`}
            style={{ maxWidth: previewWidth }}
          >
            <ErrorBoundary>{Recipe ? <Recipe /> : <p>Preview unavailable.</p>}</ErrorBoundary>
          </div>
        </TabsPanel>
        <TabsPanel value="code">
          <CodeBlock code={recipe.code} label={`${recipe.slug}.tsx`} />
        </TabsPanel>
      </Tabs>
    </article>
  );
}
