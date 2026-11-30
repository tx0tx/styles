import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ColorSwatch } from "../color-swatch/color-swatch.tsx";
import { Palette } from "./palette.tsx";

describe("Palette", () => {
  it("names the list and wraps each swatch in a list item", () => {
    render(
      <Palette label="Brand colours">
        <ColorSwatch color="var(--jp-color-fg)" name="Ink" />
        <ColorSwatch color="var(--jp-color-bg)" name="Paper" />
        <ColorSwatch color="var(--jp-color-ring)" name="Signal" />
      </Palette>,
    );
    expect(screen.getByRole("list", { name: "Brand colours" })).toBeTruthy();
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items.map((item) => item.querySelector(".jp-color-swatch__name")?.textContent)).toEqual([
      "Ink",
      "Paper",
      "Signal",
    ]);
  });

  it("skips empty children", () => {
    render(
      <Palette label="Brand colours">
        {[
          <ColorSwatch key="ink" color="var(--jp-color-fg)" name="Ink" />,
          null,
          false,
          <ColorSwatch key="paper" color="var(--jp-color-bg)" name="Paper" />,
        ]}
      </Palette>,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("marks the layout as a data attribute", () => {
    const ramp = render(<Palette label="Ramp" layout="ramp" />);
    expect(ramp.container.firstElementChild?.getAttribute("data-layout")).toBe("ramp");
    const cards = render(<Palette label="Cards" />);
    expect(cards.container.firstElementChild?.getAttribute("data-layout")).toBe("cards");
  });
});
