import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { jplimack } from "./jplimack.ts";
import { AppIcon, SocialCard } from "./templates.tsx";

function parse(element: React.ReactElement): Element {
  return new DOMParser().parseFromString(renderToStaticMarkup(element), "image/svg+xml")
    .documentElement;
}

function headline(root: Element): Array<string | null> {
  return [...root.querySelectorAll(":scope > text tspan")].map((node) => node.textContent);
}

describe("SocialCard", () => {
  it("draws the brand tagline as a 1200 × 630 card", () => {
    const root = parse(<SocialCard brand={jplimack} />);
    expect(root.getAttribute("viewBox")).toBe("0 0 1200 630");
    expect(root.getAttribute("width")).toBe("1200");
    expect(root.getAttribute("height")).toBe("630");
    expect(root.firstElementChild?.tagName).toBe("rect");
    expect(root.firstElementChild?.getAttribute("fill")).toBe("var(--jp-color-bg)");
    expect(headline(root)).toEqual(["Software that stays out of", "your way."]);
  });

  it("wraps and truncates long headlines", () => {
    const long =
      "Tokens, components and a brand book that keep every app looking like one product in light and dark on every screen size we ship";
    expect(headline(parse(<SocialCard brand={jplimack} title={long} />))).toEqual([
      "Tokens, components and a",
      "brand book that keep every",
      "app looking like one…",
    ]);
    expect(
      headline(
        parse(<SocialCard brand={jplimack} title="Supercalifragilisticexpialidocious and more" />),
      ),
    ).toEqual(["Supercalifragilisticexpialidocious", "and more"]);
    expect(headline(parse(<SocialCard brand={jplimack} title="" />))).toEqual([]);
  });

  it("shows the eyebrow only when given", () => {
    const withEyebrow = parse(<SocialCard brand={jplimack} eyebrow="Docs" />);
    expect(withEyebrow.querySelectorAll(":scope > text")).toHaveLength(2);
    expect(withEyebrow.querySelector(":scope > text")?.textContent).toBe("Docs");
    expect(parse(<SocialCard brand={jplimack} />).querySelectorAll(":scope > text")).toHaveLength(
      1,
    );
  });
});

describe("AppIcon", () => {
  it("insets the mark by the padding", () => {
    const root = parse(<AppIcon brand={jplimack} size={180} padding={0.12} background="#f6f3ec" />);
    expect(root.getAttribute("width")).toBe("180");
    expect(root.getAttribute("height")).toBe("180");
    expect(root.getAttribute("viewBox")).toBe("0 0 180 180");
    const rect = root.firstElementChild;
    expect(rect?.tagName).toBe("rect");
    expect(rect?.getAttribute("width")).toBe("180");
    expect(rect?.getAttribute("height")).toBe("180");
    expect(rect?.getAttribute("fill")).toBe("#f6f3ec");
    const mark = root.querySelector(":scope > svg");
    expect(mark?.getAttribute("x")).toBe("21.6");
    expect(mark?.getAttribute("y")).toBe("21.6");
    expect(mark?.getAttribute("width")).toBe("136.8");
    expect(mark?.getAttribute("height")).toBe("136.8");

    const maskable = parse(<AppIcon brand={jplimack} size={512} padding={0.22} />).querySelector(
      ":scope > svg",
    );
    expect(maskable?.getAttribute("x")).toBe("112.64");
    expect(maskable?.getAttribute("y")).toBe("112.64");
    expect(maskable?.getAttribute("width")).toBe("286.72");
    expect(maskable?.getAttribute("height")).toBe("286.72");

    const plain = parse(<AppIcon brand={jplimack} size={180} padding={0.12} />);
    expect(plain.querySelector(":scope > rect")).toBeNull();
    expect(plain.firstElementChild?.tagName).toBe("svg");
  });

  it("rejects padding outside 0 to 0.4", () => {
    const message = new RangeError("AppIcon padding must be between 0 and 0.4");
    expect(() =>
      renderToStaticMarkup(<AppIcon brand={jplimack} size={32} padding={-0.1} />),
    ).toThrow(message);
    expect(() =>
      renderToStaticMarkup(<AppIcon brand={jplimack} size={32} padding={0.5} />),
    ).toThrow(message);
    expect(() =>
      renderToStaticMarkup(<AppIcon brand={jplimack} size={32} padding={0} />),
    ).not.toThrow();
    expect(() =>
      renderToStaticMarkup(<AppIcon brand={jplimack} size={32} padding={0.4} />),
    ).not.toThrow();
  });

  it("names the missing logo", () => {
    const noMark = { ...jplimack, logos: jplimack.logos.filter((logo) => logo.variant !== "mark") };
    const wordmarkOnly = {
      ...jplimack,
      logos: jplimack.logos.filter((logo) => logo.variant === "wordmark"),
    };
    const message = 'brand "JPlimack" has no "mark" logo';
    expect(() => renderToStaticMarkup(<AppIcon brand={noMark} size={32} />)).toThrow(message);
    expect(() => renderToStaticMarkup(<SocialCard brand={noMark} />)).not.toThrow();
    expect(() => renderToStaticMarkup(<SocialCard brand={wordmarkOnly} />)).toThrow(message);
  });
});
