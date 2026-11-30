import { ThemeProvider, type TokenRecord } from "@jplimack/styles";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ComponentSummary } from "../manifest-index.ts";
import { buildSearchIndex } from "./search-index.ts";
import { SearchPalette } from "./search-palette.tsx";

const components: ComponentSummary[] = [
  { name: "Dialog", slug: "dialog", category: "overlays", description: "A modal window." },
  { name: "Button", slug: "button", category: "actions", description: "Runs an action." },
  {
    name: "AlertDialog",
    slug: "alert-dialog",
    category: "overlays",
    description: "Asks to confirm.",
  },
  { name: "Input", slug: "input", category: "forms", description: "One line of text." },
];

const tokens: TokenRecord[] = [
  {
    name: "color-bg",
    cssVar: "--jp-color-bg",
    tier: "semantic",
    group: "color",
    value: "light-dark(white, black)",
    description: "Page background.",
  },
  {
    name: "radius-md",
    cssVar: "--jp-radius-md",
    tier: "primitive",
    group: "radius",
    value: "0.5rem",
    description: "Default corner radius.",
  },
];

function renderPalette() {
  const onNavigate = vi.fn();
  const onOpenChange = vi.fn();
  render(
    <ThemeProvider>
      <SearchPalette
        open
        groups={buildSearchIndex(components, tokens)}
        onNavigate={onNavigate}
        onOpenChange={onOpenChange}
      />
    </ThemeProvider>,
  );
  return { onNavigate, onOpenChange };
}

describe("SearchPalette", () => {
  it("hides tokens until two characters are typed", async () => {
    renderPalette();
    expect(screen.queryByRole("option", { name: /^--jp-color-bg/ })).toBeNull();
    await userEvent.type(screen.getByRole("combobox"), "co");
    expect(await screen.findByRole("option", { name: /^--jp-color-bg/ })).toBeInTheDocument();
  });

  it("navigates to the chosen item and closes", async () => {
    const { onNavigate, onOpenChange } = renderPalette();
    await userEvent.type(screen.getByRole("combobox"), "dialog");
    await userEvent.click(screen.getByRole("option", { name: /^Dialog/ }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith("/components/dialog");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("says when nothing matches", async () => {
    renderPalette();
    await userEvent.type(screen.getByRole("combobox"), "zzzz");
    expect(screen.getByText("Nothing matches that search.")).toBeInTheDocument();
    expect(screen.queryAllByRole("option")).toEqual([]);
  });
});
