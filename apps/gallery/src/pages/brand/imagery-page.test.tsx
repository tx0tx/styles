import { jplimack } from "@styles-src/brand/jplimack.ts";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThemeEditorProvider } from "../../theme-state.tsx";
import { BrandImageryPage } from "./imagery-page.tsx";

function renderPage(): HTMLElement {
  return render(
    <ThemeEditorProvider>
      <BrandImageryPage brand={jplimack} />
    </ThemeEditorProvider>,
  ).container;
}

describe("imagery page", () => {
  it("orders the imagery sections", () => {
    const container = renderPage();
    expect(
      Array.from(container.querySelectorAll("section.jp-brand-section"), (section) =>
        section.getAttribute("aria-labelledby"),
      ),
    ).toEqual(["imagery-rules", "imagery-frames", "imagery-composition"]);
  });

  it("shows the three frame ratios with their uses", () => {
    const section = renderPage().querySelector('section[aria-labelledby="imagery-frames"]');
    expect(section).not.toBeNull();
    expect(
      Array.from(section?.querySelectorAll<HTMLElement>(".jp-aspect-ratio") ?? [], (frame) =>
        Number(frame.style.getPropertyValue("--jp-aspect-ratio")).toFixed(4),
      ),
    ).toEqual(["1.7778", "1.3333", "1.0000"]);
    expect(
      Array.from(section?.querySelectorAll("figcaption") ?? [], (caption) => caption.textContent),
    ).toEqual([
      "16:9 · Heroes, social cards, slides",
      "4:3 · Cards and articles",
      "1:1 · Avatars and thumbnails",
    ]);
  });

  it("pairs composition guidance", () => {
    const section = renderPage().querySelector('section[aria-labelledby="imagery-composition"]');
    expect(section).not.toBeNull();
    expect(
      Array.from(section?.querySelectorAll(".jp-do-dont") ?? [], (card) =>
        card.getAttribute("data-kind"),
      ),
    ).toEqual(["do", "dont", "do", "dont"]);
    expect(section?.querySelectorAll(".jp-do-dont__example") ?? []).toHaveLength(4);
  });
});
