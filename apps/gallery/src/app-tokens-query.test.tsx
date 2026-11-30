import { ThemeProvider } from "@jplimack/styles";
import { act, render, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "./app.tsx";
import { ThemeEditorProvider } from "./theme-state.tsx";

/** The tokens page arrives through a dynamic import; the first import takes seconds in jsdom. */
const FIND_TIMEOUT_MS = 15_000;
const TEST_TIMEOUT_MS = 20_000;

function mainElement(): HTMLElement {
  const main = document.getElementById("main");
  if (!main) throw new Error("missing #main");
  return main;
}

afterEach(() => {
  window.location.hash = "";
});

describe("tokens page query", () => {
  it(
    "opens the tokens page filtered by the q parameter and follows a new one",
    async () => {
      window.location.hash = "#/foundations/tokens?q=radius";
      render(
        <ThemeProvider>
          <ThemeEditorProvider>
            <App />
          </ThemeEditorProvider>
        </ThemeProvider>,
      );
      const main = mainElement();
      const heading = await within(main).findByRole(
        "heading",
        { level: 1 },
        { timeout: FIND_TIMEOUT_MS },
      );
      expect(heading.textContent).toBe("Tokens");
      expect(within(main).getByLabelText("Filter tokens")).toHaveValue("radius");
      await act(async () => {
        window.location.hash = "#/foundations/tokens?q=space";
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      });
      expect(within(main).getByLabelText("Filter tokens")).toHaveValue("space");
    },
    TEST_TIMEOUT_MS,
  );
});
