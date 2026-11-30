import { CATEGORIES, type Manifest, ThemeProvider } from "@jplimack/styles";
import { act, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import manifestJson from "../../../packages/styles/manifest.generated.json" with { type: "json" };
import { App } from "./app.tsx";
import { ThemeEditorProvider } from "./theme-state.tsx";

const manifest = manifestJson as Manifest;
/** Page modules load through dynamic import; the first import of a large page takes seconds in jsdom. */
const FIND_TIMEOUT_MS = 15_000;
const TEST_TIMEOUT_MS = 20_000;

const PAGE_TITLES: Array<[route: string, title: string]> = [
  ["/docs/getting-started", "Getting started"],
  ["/docs/project", "Using it in a project"],
  ["/docs/theming", "Theming"],
  ["/docs/examples", "Examples"],
  ["/docs/mcp", "MCP server"],
  ["/docs/recipes", "Page recipes"],
  ["/docs/recipes/settings", "Settings"],
  ["/theme-picker", "Theme picker"],
  ["/", "JPlimack Styles"],
  ["/brand", "JPlimack"],
  ["/brand/logo", "Logo"],
  ["/brand/colour", "Colour"],
  ["/brand/typography", "Typography"],
  ["/brand/voice", "Voice and tone"],
  ["/brand/iconography", "Iconography"],
  ["/brand/imagery", "Imagery"],
  ["/brand/motion", "Motion"],
  ["/brand/layout", "Layout and spacing"],
  ["/brand/applications", "Applications"],
  ["/brand/downloads", "Downloads"],
  ["/foundations/tokens", "Tokens"],
  ...CATEGORIES.flatMap((category): Array<[string, string]> => {
    const first = manifest.components.find((component) => component.category === category);
    return first ? [[`/components/${first.slug}`, first.name]] : [];
  }),
];

function renderAt(route: string): void {
  window.location.hash = `#${route}`;
  render(
    <ThemeProvider>
      <ThemeEditorProvider>
        <App />
      </ThemeEditorProvider>
    </ThemeProvider>,
  );
}

/** `#main` by id: component pages such as AppShell render their own `main` landmark in their examples. */
function mainElement(): HTMLElement {
  const main = document.getElementById("main");
  if (!main) throw new Error("missing #main");
  return main;
}

afterEach(() => {
  window.location.hash = "";
});

describe("gallery pages loaded on demand", () => {
  it(
    "shows a loading status until the page module arrives",
    async () => {
      renderAt("/docs/getting-started");
      const main = mainElement();
      expect(within(main).getByRole("status").textContent).toBe("Loading…");
      const heading = await within(main).findByRole(
        "heading",
        { level: 1 },
        { timeout: FIND_TIMEOUT_MS },
      );
      expect(heading.textContent).toBe("Getting started");
      expect(within(main).queryByText("Loading…")).toBeNull();
    },
    TEST_TIMEOUT_MS,
  );

  it.each(PAGE_TITLES)(
    "renders %s with its title",
    async (route, title) => {
      renderAt(route);
      // A recipe preview may hold its own h1 with the same name, so the page header is the first match.
      const headings = await within(mainElement()).findAllByRole(
        "heading",
        { level: 1, name: title },
        { timeout: FIND_TIMEOUT_MS },
      );
      expect(headings[0]?.tagName).toBe("H1");
    },
    TEST_TIMEOUT_MS,
  );

  it.each(["/components/nope", "/docs/recipes/nope", "/brand/guidelines"])(
    "shows Page not found at %s",
    async (route) => {
      renderAt(route);
      const heading = await within(mainElement()).findByRole(
        "heading",
        { level: 1 },
        { timeout: FIND_TIMEOUT_MS },
      );
      expect(heading.textContent).toBe("Page not found");
    },
    TEST_TIMEOUT_MS,
  );

  it(
    "opens the theme editor on demand",
    async () => {
      renderAt("/docs/theming");
      await act(async () => {
        screen.getByRole("button", { name: "Theme editor" }).click();
      });
      const editor = await screen.findByRole(
        "complementary",
        { name: "Theme editor" },
        { timeout: FIND_TIMEOUT_MS },
      );
      expect(editor.tagName).toBe("ASIDE");
    },
    TEST_TIMEOUT_MS,
  );
});
