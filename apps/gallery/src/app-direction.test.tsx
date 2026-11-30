import { ThemeProvider } from "@jplimack/styles";
import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "./app.tsx";
import { ThemeEditorProvider } from "./theme-state.tsx";

const FIND_TIMEOUT_MS = 15_000;
const TEST_TIMEOUT_MS = 20_000;

function previewDirections(): (string | null)[] {
  const main = document.getElementById("main");
  if (!main) throw new Error("missing #main");
  return [...main.querySelectorAll(".g-preview")].map((preview) => preview.getAttribute("dir"));
}

afterEach(() => {
  window.location.hash = "";
});

describe("reading direction switch", () => {
  it(
    "switches every preview to right-to-left from the top bar",
    async () => {
      window.location.hash = "#/components/drawer";
      render(
        <ThemeProvider>
          <ThemeEditorProvider>
            <App />
          </ThemeEditorProvider>
        </ThemeProvider>,
      );
      const select = screen.getByRole("combobox", { name: "Reading direction" });
      expect(select).toHaveTextContent("Left to right");
      await waitFor(() => expect(previewDirections()).toEqual(["ltr", "ltr", "ltr", "ltr"]), {
        timeout: FIND_TIMEOUT_MS,
      });
      await userEvent.click(select);
      await userEvent.click(await screen.findByRole("option", { name: "Right to left" }));
      expect(previewDirections()).toEqual(["rtl", "rtl", "rtl", "rtl"]);
    },
    TEST_TIMEOUT_MS,
  );
});
