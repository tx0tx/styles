import { ThemeProvider } from "@jplimack/styles";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "./app.tsx";
import { ThemeEditorProvider } from "./theme-state.tsx";

/** The palette arrives through a dynamic import; the first import takes seconds in jsdom. */
const FIND_TIMEOUT_MS = 15_000;
const TEST_TIMEOUT_MS = 20_000;

function renderApp() {
  window.location.hash = "#/docs/getting-started";
  render(
    <ThemeProvider>
      <ThemeEditorProvider>
        <App />
      </ThemeEditorProvider>
    </ThemeProvider>,
  );
}

afterEach(() => {
  window.location.hash = "";
});

describe("gallery search", () => {
  it(
    "opens on Ctrl+K and goes to the chosen token",
    async () => {
      renderApp();
      await userEvent.keyboard("{Control>}k{/Control}");
      const dialog = await screen.findByRole(
        "dialog",
        { name: "Search the gallery" },
        { timeout: FIND_TIMEOUT_MS },
      );
      const field = screen.getByRole("combobox");
      expect(dialog).toContainElement(field);
      await waitFor(() => expect(field).toHaveFocus());
      await userEvent.type(field, "color-bg");
      await userEvent.click(screen.getByRole("option", { name: /^--jp-color-bg\s*color$/ }));
      expect(window.location.hash).toBe("#/foundations/tokens?q=color-bg");
      expect(screen.queryByRole("dialog", { name: "Search the gallery" })).toBeNull();
    },
    TEST_TIMEOUT_MS,
  );

  it(
    "opens from the sidebar's Search button",
    async () => {
      renderApp();
      expect(screen.queryByRole("textbox", { name: "Filter components" })).toBeNull();
      await userEvent.click(screen.getByRole("button", { name: /^Search/ }));
      expect(
        await screen.findByRole(
          "dialog",
          { name: "Search the gallery" },
          { timeout: FIND_TIMEOUT_MS },
        ),
      ).toBeInTheDocument();
    },
    TEST_TIMEOUT_MS,
  );
});
