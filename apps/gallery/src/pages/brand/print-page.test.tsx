import { jplimack } from "@styles-src/brand/jplimack.ts";
import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThemeEditorProvider } from "../../theme-state.tsx";
import { BRAND_ROUTES } from "../brand-routes.ts";
import { BrandPrintPage } from "./print-page.tsx";

/** Every brand page module loads through dynamic import; the first load takes seconds in jsdom. */
const LOAD_TIMEOUT_MS = 15_000;

function renderPrintPage(): HTMLElement {
  return render(
    <ThemeEditorProvider>
      <BrandPrintPage brand={jplimack} />
    </ThemeEditorProvider>,
  ).container;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("brand print view", () => {
  it(
    "renders every brand page for printing",
    async () => {
      const container = renderPrintPage();
      expect(screen.getByRole("status").textContent).toBe("Loading…");
      await waitFor(
        () => expect(container.querySelector(".g-print-book[data-ready]")).not.toBeNull(),
        { timeout: LOAD_TIMEOUT_MS },
      );
      const sections = Array.from(container.querySelectorAll("section.g-print-page"));
      expect(sections.map((section) => section.getAttribute("aria-label"))).toEqual(
        BRAND_ROUTES.map((route) => route.label),
      );
      for (const section of sections) expect(section.querySelectorAll("h1")).toHaveLength(1);
    },
    LOAD_TIMEOUT_MS + 5_000,
  );

  it("prints from the button", async () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    renderPrintPage();
    await userEvent.click(await screen.findByRole("button", { name: "Print or save as PDF" }));
    expect(print).toHaveBeenCalledTimes(1);
  });
});
