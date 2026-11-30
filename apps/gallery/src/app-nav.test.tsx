import { CATEGORIES, ThemeProvider } from "@jplimack/styles";
import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "./app.tsx";
import { ThemeEditorProvider } from "./theme-state.tsx";

/** The sidebar's page links before the component categories, in order. */
const PAGE_LINKS = [
  "Getting started",
  "Using it in a project",
  "Theming",
  "Examples",
  "Page recipes",
  "MCP server",
  "Theme picker",
  "Overview",
  "Logo",
  "Colour",
  "Typography",
  "Voice and tone",
  "Iconography",
  "Imagery",
  "Motion",
  "Layout and spacing",
  "Applications",
  "Downloads",
  "Tokens",
];

function renderAt(route: string): HTMLElement {
  window.location.hash = `#${route}`;
  render(
    <ThemeProvider>
      <ThemeEditorProvider>
        <App />
      </ThemeEditorProvider>
    </ThemeProvider>,
  );
  return screen.getByRole("navigation", { name: "Gallery" });
}

afterEach(() => {
  window.location.hash = "";
});

describe("gallery sidebar", () => {
  it("lists the same sections and page links in the same order", () => {
    const everySection = ["docs", "explore", "brand", "foundations", ...CATEGORIES];
    window.localStorage.setItem("jp-gallery-nav-v1", JSON.stringify(everySection));
    const nav = renderAt("/docs/getting-started");
    const headings = within(nav)
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
    expect(headings.slice(0, 4)).toEqual(["Docs", "Explore", "Brand book", "Foundations"]);
    expect(headings.some((heading) => heading?.startsWith("Data display"))).toBe(true);
    const links = within(nav).getAllByRole("link");
    expect(links.slice(0, PAGE_LINKS.length).map((link) => link.textContent)).toEqual(PAGE_LINKS);
    expect(within(nav).getByRole("link", { name: "Button" }).getAttribute("href")).toBe(
      "#/components/button",
    );
  });

  it("marks only the current page's link", () => {
    const nav = renderAt("/docs/getting-started");
    const current = within(nav)
      .getAllByRole("link")
      .filter((link) => link.getAttribute("aria-current") === "page");
    expect(current.map((link) => link.textContent)).toEqual(["Getting started"]);
  });

  it("marks the theme picker link on a picker route with a query", () => {
    const nav = renderAt("/theme-picker?a=1");
    expect(
      within(nav).getByRole("link", { name: "Theme picker" }).getAttribute("aria-current"),
    ).toBe("page");
  });

  it("links the brand overview at /brand", () => {
    const nav = renderAt("/brand/logo");
    expect(within(nav).getByRole("link", { name: "Overview" }).getAttribute("href")).toBe(
      "#/brand",
    );
  });
});
