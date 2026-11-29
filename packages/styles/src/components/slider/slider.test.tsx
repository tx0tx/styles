import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RangeSlider } from "../range-slider/range-slider.tsx";
import { Slider } from "./slider.tsx";

describe("Slider", () => {
  it("steps the value with the arrow keys", async () => {
    const onValueChange = vi.fn();
    render(<Slider aria-label="Volume" defaultValue={50} step={5} onValueChange={onValueChange} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(55);

    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("slider", { name: "Volume" })).toHaveValue("45");
  });

  it("jumps to the limits with Home and End", async () => {
    render(<Slider aria-label="Volume" defaultValue={50} min={10} max={90} />);
    const slider = screen.getByRole("slider", { name: "Volume" });
    await userEvent.tab();
    await userEvent.keyboard("{End}");
    expect(slider).toHaveValue("90");
    await userEvent.keyboard("{Home}");
    expect(slider).toHaveValue("10");
  });

  it("does not move past the maximum", async () => {
    render(<Slider aria-label="Volume" defaultValue={99} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("slider", { name: "Volume" })).toHaveValue("100");
  });

  it("is named by its visible label", () => {
    render(<Slider label="Opacity" defaultValue={20} />);
    expect(screen.getByRole("slider", { name: "Opacity" })).toBeInTheDocument();
  });
});

describe("RangeSlider", () => {
  it("keeps the thumbs the minimum distance apart", async () => {
    render(<RangeSlider aria-label="Price" defaultValue={[20, 40]} step={5} minDistance={10} />);
    const [low, high] = screen.getAllByRole("slider");
    low?.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(low).toHaveValue("30");
    expect(high).toHaveValue("40");
  });

  it("names the thumbs with the translatable labels", () => {
    render(<RangeSlider aria-label="Prix" thumbLabels={["Minimum prix", "Maximum prix"]} />);
    expect(screen.getByRole("slider", { name: "Minimum prix" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Maximum prix" })).toBeInTheDocument();
  });
});
