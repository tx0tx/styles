import type { Manifest } from "@jplimack/styles";
import { render } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import manifest from "../../../../packages/styles/manifest.generated.json" with { type: "json" };
import { axeViolations } from "../../../../tools/axe.ts";
import { findRecipe } from "./recipe-routes.ts";
import { RecipePage, RecipesIndexPage } from "./recipes-page.tsx";

const { recipes } = manifest as Manifest;
const found = recipes.find((r) => r.slug === "settings");
if (!found) throw new Error("no settings recipe");
const settings = found;

function pageHeadings(container: HTMLElement): HTMLHeadingElement[] {
  return [...container.querySelectorAll("h1")].filter(
    (h) => !h.closest("[role='group'][aria-label$=' preview']"),
  );
}

it("the index lists every recipe with a link", () => {
  const view = render(<RecipesIndexPage recipes={recipes} />);
  const h1s = view.getAllByRole("heading", { level: 1 });
  expect(h1s).toHaveLength(1);
  expect(h1s[0]?.textContent).toBe("Page recipes");
  for (const recipe of recipes) {
    expect(view.getByRole("link", { name: recipe.title }).getAttribute("href")).toBe(
      `#/docs/recipes/${recipe.slug}`,
    );
    expect(view.getByText(recipe.description).tagName).toBe("P");
    expect(view.getByText(`Uses ${recipe.components.join(", ")}`).tagName).toBe("P");
  }
});

it("the settings page shows a sized preview and the published code", async () => {
  const user = userEvent.setup();
  const view = render(<RecipePage recipe={settings} previewWidth="23.4375rem" />);
  expect(pageHeadings(view.container).map((h) => h.textContent)).toEqual(["Settings"]);
  expect(view.getByRole("tab", { name: "Preview" }).getAttribute("aria-selected")).toBe("true");
  const group = view.getByRole("group", { name: "Settings preview" });
  expect(group.classList.contains("g-preview")).toBe(true);
  expect(group.style.maxWidth).toBe("23.4375rem");
  expect(group.contains(view.getByRole("heading", { level: 2, name: "Profile" }))).toBe(true);
  await user.click(view.getByRole("tab", { name: "Code" }));
  expect(view.getByText("settings.tsx").textContent).toBe("settings.tsx");
  expect(view.container.querySelector("pre code")?.textContent).toBe(settings.code.trimEnd());
});

describe.each(recipes)("$slug recipe page", (recipe) => {
  it("renders on the server", () => {
    expect(renderToString(<RecipePage recipe={recipe} previewWidth="100%" />)).toContain(
      recipe.title,
    );
  });
  it("has one page heading and no accessibility violations", async () => {
    const { container } = render(<RecipePage recipe={recipe} previewWidth="100%" />);
    expect(pageHeadings(container)).toHaveLength(1);
    expect(await axeViolations(container)).toEqual([]);
  });
});

it("the index has no accessibility violations", async () => {
  const { container } = render(<RecipesIndexPage recipes={recipes} />);
  expect(await axeViolations(container)).toEqual([]);
});

it("an unknown recipe slug resolves to no recipe", () => {
  expect(findRecipe(recipes, "/docs/recipes/no-such-recipe")).toBeUndefined();
  expect(findRecipe(recipes, "/docs/recipes/settings")?.slug).toBe("settings");
});
