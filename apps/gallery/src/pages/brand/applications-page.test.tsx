import { Logo } from "@jplimack/styles";
import { jplimack } from "@styles-src/brand/jplimack.ts";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThemeEditorProvider } from "../../theme-state.tsx";
import { BrandApplicationsPage } from "./applications-page.tsx";

function renderPage(): HTMLElement {
  return render(
    <ThemeEditorProvider>
      <BrandApplicationsPage brand={jplimack} />
    </ThemeEditorProvider>,
  ).container;
}

function section(container: HTMLElement, id: string): Element {
  const found = container.querySelector(`section[aria-labelledby="${id}"]`);
  if (!found) throw new Error(`no section ${id}`);
  return found;
}

describe("applications page", () => {
  it("previews the default and a page-specific social card in light", () => {
    const social = section(renderPage(), "applications-social");
    const cards = Array.from(social.querySelectorAll('svg[role="img"]'));
    expect(
      cards.map((svg) => [svg.getAttribute("viewBox"), svg.getAttribute("aria-label")]),
    ).toEqual([
      ["0 0 1200 630", `Social card: ${jplimack.tagline}`],
      ["0 0 1200 630", "Social card: Getting started with @jplimack/styles"],
    ]);
    for (const card of cards) expect(card.closest('[data-theme="light"]')).not.toBeNull();
  });

  it("previews every exported icon with its file name and size", () => {
    const icons = section(renderPage(), "applications-icons");
    const figures = Array.from(icons.querySelectorAll("figure"));
    expect(figures.map((figure) => figure.querySelector("figcaption")?.textContent)).toEqual([
      "favicon.ico · 16 × 16",
      "favicon.ico · 32 × 32",
      "apple-touch-icon.png · 180 × 180",
      "icon-192.png · 192 × 192",
      "icon-maskable-512.png · 512 × 512",
    ]);
    expect(figures[2]?.querySelector("svg svg")?.getAttribute("x")).toBe("21.6");
    expect(figures[4]?.querySelector("svg svg")?.getAttribute("x")).toBe("112.64");
    expect(icons.querySelector(".g-icon-previews")?.getAttribute("data-theme")).toBe("light");
  });

  it("orders the application sections", () => {
    expect(
      Array.from(renderPage().querySelectorAll("section.jp-brand-section"), (item) =>
        item.getAttribute("aria-labelledby"),
      ),
    ).toEqual([
      "applications-social",
      "applications-icons",
      "applications-signature",
      "applications-slides",
      "applications-documents",
    ]);
  });

  it("shows the signature and its plain-text version", () => {
    const signatureSection = section(renderPage(), "applications-signature");
    const signature = signatureSection.querySelector(".g-signature");
    if (!signature) throw new Error("no .g-signature");
    expect(
      Array.from(
        signature.children,
        (child) => child.getAttribute("aria-label") ?? child.textContent,
      ),
    ).toEqual(["Alex Rivera", "Engineering lead", jplimack.name, "alex@example.com"]);
    const reference = render(<Logo brand={jplimack} variant="wordmark" label="reference" />);
    expect(signature.querySelector("svg")?.getAttribute("viewBox")).toBe(
      reference.container.querySelector("svg")?.getAttribute("viewBox"),
    );
    expect(signatureSection.querySelector(".g-code__bar span")?.textContent).toBe("Copy text");
    expect(signatureSection.querySelector(".g-code pre code")?.textContent).toBe(
      `Alex Rivera\nEngineering lead · ${jplimack.name}\nalex@example.com`,
    );
  });

  it("frames the slide and document headers at their ratios", () => {
    const container = renderPage();
    const slides = section(container, "applications-slides");
    const documents = section(container, "applications-documents");
    const ratio = (frame: Element) =>
      Number(
        frame
          .querySelector<HTMLElement>(".jp-aspect-ratio")
          ?.style.getPropertyValue("--jp-aspect-ratio"),
      ).toFixed(4);
    expect(ratio(slides)).toBe("1.7778");
    expect(ratio(documents)).toBe("0.7071");
    for (const frame of [slides, documents]) {
      expect(frame.querySelectorAll(`[role="img"][aria-label="${jplimack.name}"]`)).toHaveLength(1);
    }
    expect(slides.textContent).toContain("Quarterly review");
    expect(slides.querySelector("p.g-slide-header__title")?.textContent).toBe(
      "Revenue held steady while costs fell",
    );
    expect(documents.textContent).toContain("Internal · 29 November 2026");
    expect(documents.querySelector("p.g-doc-header__title")?.textContent).toBe(
      "Infrastructure plan for 2027",
    );
  });
});
