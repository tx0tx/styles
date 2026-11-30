import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ColorSwatch } from "./color-swatch.tsx";

const values = [
  { label: "Light", value: "#1c1a17" },
  { label: "Dark", value: "#f3efe6" },
];

describe("ColorSwatch", () => {
  it("puts the colour on the chip as a custom property", () => {
    const { container } = render(<ColorSwatch color="var(--jp-color-fg)" name="Ink" />);
    const chip = container.querySelector<HTMLElement>(".jp-color-swatch__chip");
    expect(chip?.style.getPropertyValue("--jp-color-swatch-value")).toBe("var(--jp-color-fg)");
    expect(chip?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".jp-color-swatch__name")?.textContent).toBe("Ink");
  });

  it("lists each resolved value as a term and description", () => {
    const { container } = render(<ColorSwatch color="#000" name="Ink" values={values} />);
    expect(
      Array.from(container.querySelectorAll(".jp-color-swatch__values dt"), (el) => el.textContent),
    ).toEqual(["Light", "Dark"]);
    expect(
      Array.from(container.querySelectorAll(".jp-color-swatch__values dd"), (el) => el.textContent),
    ).toEqual(["#1c1a17", "#f3efe6"]);
  });

  it("omits the values list, code and usage when they are not given", () => {
    const bare = render(<ColorSwatch color="#000" name="Ink" />).container;
    const empty = render(<ColorSwatch color="#000" name="Ink" values={[]} />).container;
    for (const root of [bare, empty]) {
      expect(root.querySelector("dl")).toBeNull();
      expect(root.querySelector("code")).toBeNull();
      expect(root.querySelector("p")).toBeNull();
    }

    const full = render(
      <ColorSwatch
        color="#000"
        name="Ink"
        values={values}
        code="--jp-color-fg"
        usage="Body text"
      />,
    ).container;
    expect(full.querySelector("dl")).not.toBeNull();
    expect(full.querySelector("code")).not.toBeNull();
    expect(full.querySelector("p")).not.toBeNull();
  });
});
