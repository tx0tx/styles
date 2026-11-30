import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../../../tools/axe.ts";
import type { ManifestIndex } from "../manifest-index.ts";
import { DOCS_PAGES } from "../site-map.ts";
import { HomePage } from "./home-page.tsx";

const fixture: ManifestIndex = {
  package: "@jplimack/styles",
  components: [
    { slug: "button", name: "Button", category: "actions", description: "Starts an action." },
    { slug: "input", name: "Input", category: "forms", description: "Takes one line of text." },
    { slug: "select", name: "Select", category: "forms", description: "Picks one option." },
    { slug: "checkbox", name: "Checkbox", category: "forms", description: "Turns a choice on." },
  ],
  recipes: [],
};

const empty: ManifestIndex = { package: "@jplimack/styles", components: [], recipes: [] };

describe("home page", () => {
  it("indexes components by category in catalogue order", () => {
    const { container } = render(<HomePage index={fixture} brandName="JPlimack" />);
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual([
      "JPlimack Styles",
    ]);
    expect(container.querySelector(".g-home__meta")?.textContent).toBe(
      "4 components in 2 categories · Press ⌘K to search",
    );
    expect(
      Array.from(
        container.querySelectorAll('section[aria-labelledby="components"] h3'),
        (h) => h.textContent,
      ),
    ).toEqual(["Actions 1", "Forms 3"]);
    expect(screen.getByRole("link", { name: "Select" })).toHaveAttribute(
      "href",
      "#/components/select",
    );
  });

  it("renders on the server", () => {
    expect(renderToString(<HomePage index={fixture} brandName="JPlimack" />)).not.toBe("");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<HomePage index={fixture} brandName="JPlimack" />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("starts with the three setup guides", () => {
    const { container } = render(<HomePage index={fixture} brandName="JPlimack" />);
    const items = Array.from(container.querySelectorAll("ol.g-home__steps li"));
    expect(items.map((item) => item.querySelector("a")?.getAttribute("href"))).toEqual([
      "#/docs/getting-started",
      "#/docs/project",
      "#/docs/theming",
    ]);
    items.forEach((item, i) => {
      expect(item.textContent).toContain(DOCS_PAGES[i]?.description);
    });
    expect(screen.getByRole("link", { name: "Brand book" })).toHaveAttribute("href", "#/brand");
  });

  it("explains an empty index", () => {
    const { container } = render(<HomePage index={empty} brandName="JPlimack" />);
    expect(container.querySelector(".g-home__meta")?.textContent).toBe(
      "0 components in 0 categories · Press ⌘K to search",
    );
    expect(screen.getByText("No components yet.")).toBeInTheDocument();
  });
});
