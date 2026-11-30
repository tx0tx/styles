import { ThemeProvider } from "@jplimack/styles";
import { act, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "./app.tsx";
import { ThemeEditorProvider } from "./theme-state.tsx";

/** Stands in for a page chunk the network failed to deliver: importing it rejects. */
vi.mock("./pages/component-page.tsx", () => {
  throw new Error("chunk blocked");
});

const FIND_TIMEOUT_MS = 15_000;
const TEST_TIMEOUT_MS = 20_000;

afterEach(() => {
  window.location.hash = "";
});

it(
  "shows the error notice when a page chunk fails to load and keeps navigation working",
  async () => {
    window.location.hash = "#/components/button";
    render(
      <ThemeProvider>
        <ThemeEditorProvider>
          <App />
        </ThemeEditorProvider>
      </ThemeProvider>,
    );
    const main = document.getElementById("main");
    if (!main) throw new Error("missing #main");
    const alert = await within(main).findByRole("alert", {}, { timeout: FIND_TIMEOUT_MS });
    expect(alert.textContent?.startsWith("This preview failed to render:")).toBe(true);
    await act(async () => {
      screen.getByRole("link", { name: "Getting started" }).click();
    });
    const heading = await within(main).findByRole(
      "heading",
      { level: 1, name: "Getting started" },
      { timeout: FIND_TIMEOUT_MS },
    );
    expect(heading.textContent).toBe("Getting started");
  },
  TEST_TIMEOUT_MS,
);
