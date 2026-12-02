import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Meter, meterFraction } from "./meter.tsx";

describe("meterFraction", () => {
  it.each([
    [5, 0, 10, 0.5],
    [0, 0, 1, 0],
    [1, 0, 1, 1],
    [15, 10, 20, 0.5],
  ])("maps %d in [%d, %d] linearly to %d", (value, min, max, expected) => {
    expect(meterFraction(value, min, max)).toBeCloseTo(expected);
  });

  it("clamps a value below the minimum to 0 and above the maximum to 1", () => {
    expect(meterFraction(-5, 0, 10)).toBe(0);
    expect(meterFraction(50, 0, 10)).toBe(1);
  });

  it("returns 0 when min equals max or max is below min", () => {
    expect(meterFraction(5, 5, 5)).toBe(0);
    expect(meterFraction(5, 10, 0)).toBe(0);
  });

  it.each([[Number.NaN], [Number.POSITIVE_INFINITY], [Number.NEGATIVE_INFINITY]])(
    "returns 0 for the non-finite value %d",
    (value) => {
      expect(meterFraction(value, 0, 10)).toBe(0);
      expect(meterFraction(value, 1, 10, "log")).toBe(0);
    },
  );

  it("returns 0 for non-finite bounds", () => {
    expect(meterFraction(5, 0, Number.POSITIVE_INFINITY)).toBe(0);
    expect(meterFraction(5, Number.NaN, 10)).toBe(0);
  });

  it("places a value on a base-10 scale in log mode", () => {
    expect(meterFraction(10, 1, 100, "log")).toBeCloseTo(0.5);
    expect(meterFraction(1000, 10, 100_000, "log")).toBeCloseTo(1 / 2);
  });

  it("clamps in log mode", () => {
    expect(meterFraction(0.5, 1, 100, "log")).toBe(0);
    expect(meterFraction(1000, 1, 100, "log")).toBe(1);
  });

  it("returns 0 in log mode when the value or the minimum is not above 0", () => {
    expect(meterFraction(0, 1, 100, "log")).toBe(0);
    expect(meterFraction(-3, 1, 100, "log")).toBe(0);
    expect(meterFraction(10, 0, 100, "log")).toBe(0);
    expect(meterFraction(10, -1, 100, "log")).toBe(0);
  });
});

describe("Meter", () => {
  it("exposes meter semantics with the range, value and name", () => {
    render(<Meter label="Storage used" value={0.25} valueText="25%" />);

    const meter = screen.getByRole("meter", { name: "Storage used" });
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "1");
    expect(meter).toHaveAttribute("aria-valuenow", "0.25");
    expect(meter).toHaveAttribute("aria-valuetext", "25%");
  });

  it("omits aria-valuetext when none is given", () => {
    render(<Meter label="Storage used" value={0.25} />);

    expect(screen.getByRole("meter")).not.toHaveAttribute("aria-valuetext");
  });

  it("keeps aria-valuenow inside the range for an out-of-range or non-finite value", () => {
    const { rerender } = render(<Meter label="Score" value={50} min={0} max={10} />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "10");

    rerender(<Meter label="Score" value={-5} min={0} max={10} />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "0");

    rerender(<Meter label="Score" value={Number.NaN} min={0} max={10} />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "0");
  });

  it("sizes the fill from the fraction", () => {
    const { container } = render(<Meter label="Half" value={5} max={10} />);

    expect(container.querySelector(".jp-meter__fill")).toHaveStyle({ inlineSize: "50.00%" });
  });

  it("sizes the fill on the log scale", () => {
    const { container } = render(<Meter label="Log" value={10} min={1} max={100} scale="log" />);

    expect(container.querySelector(".jp-meter__fill")).toHaveStyle({ inlineSize: "50.00%" });
  });

  it("maps tone and size to data attributes, with neutral and md as defaults", () => {
    const { rerender } = render(<Meter label="A" value={0.5} />);
    expect(screen.getByRole("meter")).toHaveAttribute("data-tone", "neutral");
    expect(screen.getByRole("meter")).toHaveAttribute("data-size", "md");

    rerender(<Meter label="A" value={0.5} tone="negative" size="sm" />);
    expect(screen.getByRole("meter")).toHaveAttribute("data-tone", "negative");
    expect(screen.getByRole("meter")).toHaveAttribute("data-size", "sm");
  });
});
