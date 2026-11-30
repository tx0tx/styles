import { type Manifest, ThemeProvider } from "@jplimack/styles";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import manifestJson from "../../../../packages/styles/manifest.generated.json" with {
  type: "json",
};
import { ComponentPage } from "./component-page.tsx";

const manifest = manifestJson as Manifest;
const FIND_TIMEOUT_MS = 15_000;
const TEST_TIMEOUT_MS = 20_000;

function renderDrawerPage(direction: "ltr" | "rtl") {
  const drawer = manifest.components.find((candidate) => candidate.slug === "drawer");
  if (!drawer) throw new Error("no component drawer in the manifest");
  return render(
    <ThemeProvider>
      <ComponentPage component={drawer} previewWidth="100%" direction={direction} />
    </ThemeProvider>,
  );
}

describe("component page direction", () => {
  it("previews every example in the chosen reading direction", () => {
    const { container } = renderDrawerPage("rtl");
    const previews = container.querySelectorAll(".g-preview");
    expect(previews).toHaveLength(4);
    for (const preview of previews) expect(preview).toHaveAttribute("dir", "rtl");
  });

  it(
    "gives the previews the right-to-left context",
    async () => {
      renderDrawerPage("rtl");
      await userEvent.click(
        await screen.findByRole("button", { name: "From start" }, { timeout: FIND_TIMEOUT_MS }),
      );
      expect(await screen.findByRole("dialog")).toHaveAttribute("data-swipe-direction", "right");
    },
    TEST_TIMEOUT_MS,
  );

  it(
    "keeps the left-to-right context by default",
    async () => {
      renderDrawerPage("ltr");
      await userEvent.click(
        await screen.findByRole("button", { name: "From start" }, { timeout: FIND_TIMEOUT_MS }),
      );
      expect(await screen.findByRole("dialog")).toHaveAttribute("data-swipe-direction", "left");
    },
    TEST_TIMEOUT_MS,
  );
});
