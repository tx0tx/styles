import { render } from "@testing-library/react";
import type { ComponentType } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../../../tools/axe.ts";
import manifest from "../../manifest.generated.json" with { type: "json" };

const RECIPE_SUFFIX = ".recipe.tsx";
const PUBLIC_SPECIFIER = /^(@jplimack\/styles(\/charts(\/financial)?)?|react|lucide-react)$/;
const SETTINGS_COMPONENTS = [
  "AlertDialog",
  "Button",
  "Card",
  "Container",
  "Field",
  "Fieldset",
  "Input",
  "PageHeader",
  "Select",
  "Stack",
  "Switch",
];
/** Components each recipe must use. A new recipe adds its row before its file. */
const EXPECTED_COMPONENTS: Record<string, string[]> = {
  dashboard: ["AppShell", "Navbar", "Sidebar", "PageHeader", "Stat", "Card", "DataTable", "Badge"],
  "landing-page": ["Navbar", "Hero", "FeatureGrid", "PricingTable", "FAQ", "CTA", "Footer"],
  "resource-list": [
    "PageHeader",
    "SearchInput",
    "Select",
    "DataTable",
    "Badge",
    "Avatar",
    "EmptyState",
  ],
  settings: ["Card", "Field", "PageHeader", "Switch"],
  "sign-in": ["Card", "Form", "Field", "Input", "Checkbox", "Button", "Link", "Logo"],
};

const recipeModules = import.meta.glob<Record<string, ComponentType>>("./*.recipe.tsx", {
  eager: true,
});

function recipeComponent(slug: string): ComponentType {
  const module = recipeModules[`./${slug}${RECIPE_SUFFIX}`];
  const Recipe = module ? Object.values(module)[0] : undefined;
  if (!Recipe)
    throw new Error(`manifest lists recipe ${slug} but ./${slug}${RECIPE_SUFFIX} exports nothing`);
  return Recipe;
}

describe("recipes", () => {
  it("lists every recipe file", () => {
    const files = Object.keys(recipeModules)
      .map((path) => path.slice("./".length, -RECIPE_SUFFIX.length))
      .sort();
    expect(manifest.recipes.map((recipe) => recipe.slug)).toEqual(files);
  });

  it("has an expected-components row for every recipe", () => {
    expect(Object.keys(EXPECTED_COMPONENTS).sort()).toEqual(
      manifest.recipes.map((recipe) => recipe.slug),
    );
  });

  it("lists settings components by component name, sorted", () => {
    const settings = manifest.recipes.find((recipe) => recipe.slug === "settings");
    expect(settings?.components).toEqual(SETTINGS_COMPONENTS);
  });
});

describe.each(manifest.recipes)("recipe $slug", (recipe) => {
  const Recipe = recipeComponent(recipe.slug);

  it("uses at least its expected components", () => {
    expect(recipe.components).toEqual(
      expect.arrayContaining(EXPECTED_COMPONENTS[recipe.slug] ?? [`no row for ${recipe.slug}`]),
    );
  });

  it("imports only public entry points", () => {
    for (const match of recipe.code.matchAll(/from "([^"]+)"/g)) {
      expect(match[1], recipe.slug).toMatch(PUBLIC_SPECIFIER);
    }
  });

  it("renders on the server", () => {
    expect(renderToString(<Recipe />)).not.toBe("");
  });

  it("renders on the client without accessibility violations", async () => {
    const { container } = render(<Recipe />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
