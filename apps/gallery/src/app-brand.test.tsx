import { ThemeProvider } from "@jplimack/styles";
import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./app.tsx";
import { setFavicon } from "./favicon.ts";
import { ThemeEditorProvider } from "./theme-state.tsx";

/** Starts the gallery as `make gallery BRAND=apps/gallery/test-fixtures/acme-brand.tsx` would. */
vi.mock("virtual:jp-brand", () => import("../test-fixtures/acme-brand.tsx"));

const FIND_TIMEOUT_MS = 15_000;
const TEST_TIMEOUT_MS = 20_000;

function renderAt(route: string): HTMLElement {
  window.location.hash = `#${route}`;
  render(
    <ThemeProvider>
      <ThemeEditorProvider>
        <App />
      </ThemeEditorProvider>
    </ThemeProvider>,
  );
  const main = document.getElementById("main");
  if (!main) throw new Error("missing #main");
  return main;
}

afterEach(() => {
  window.location.hash = "";
  for (const link of document.head.querySelectorAll('link[rel="icon"]')) link.remove();
});

describe("gallery with an injected brand", () => {
  it(
    "names the sidebar link and the tab after the brand and shows its tagline",
    async () => {
      const main = renderAt("/brand");
      expect(screen.getByRole("link", { name: "Acme Styles home" })).toBeInTheDocument();
      expect(document.title).toBe("Acme Styles");
      expect(
        await within(main).findByText("Tools that fit the job.", {}, { timeout: FIND_TIMEOUT_MS }),
      ).toBeInTheDocument();
    },
    TEST_TIMEOUT_MS,
  );

  it(
    "shows the brand's logos on the logo page",
    async () => {
      const main = renderAt("/brand/logo");
      expect(
        await within(main).findByRole(
          "img",
          { name: "Acme Mark, light" },
          { timeout: FIND_TIMEOUT_MS },
        ),
      ).toBeInTheDocument();
      expect(
        within(main).getByRole("img", { name: "Acme Primary lockup, dark" }),
      ).toBeInTheDocument();
      expect(within(main).queryByRole("img", { name: /^JPlimack/ })).toBeNull();
    },
    TEST_TIMEOUT_MS,
  );

  it("draws the favicon from the brand's mark", () => {
    setFavicon();
    const link = document.head.querySelector<HTMLLinkElement>('link[rel="icon"]');
    expect(decodeURIComponent(link?.href ?? "")).toContain('d="M32 14 50 50H14Z"');
  });
});
