import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ColorPicker } from "./color-picker.tsx";

async function openPicker() {
  await userEvent.click(screen.getByRole("button", { name: "Color" }));
  return screen.findByRole("dialog", { name: "Color picker" });
}

describe("ColorPicker", () => {
  it("accepts a valid hex code and reports it normalized", async () => {
    const onValueChange = vi.fn();
    render(<ColorPicker aria-label="Color" defaultValue="#000000" onValueChange={onValueChange} />);
    await openPicker();
    const hex = screen.getByRole("textbox", { name: "Hex color" });
    await userEvent.clear(hex);
    await userEvent.type(hex, "#FF8800");
    expect(onValueChange).toHaveBeenLastCalledWith("#ff8800");
    expect(hex).not.toHaveAttribute("aria-invalid");
  });

  it("expands a three digit hex code", async () => {
    const onValueChange = vi.fn();
    render(<ColorPicker aria-label="Color" defaultValue="#000000" onValueChange={onValueChange} />);
    await openPicker();
    const hex = screen.getByRole("textbox", { name: "Hex color" });
    await userEvent.clear(hex);
    await userEvent.type(hex, "f80");
    expect(onValueChange).toHaveBeenLastCalledWith("#ff8800");
  });

  it("flags an invalid hex code and leaves the colour alone", async () => {
    const onValueChange = vi.fn();
    render(<ColorPicker aria-label="Color" defaultValue="#336699" onValueChange={onValueChange} />);
    await openPicker();
    const hex = screen.getByRole("textbox", { name: "Hex color" });
    await userEvent.clear(hex);
    await userEvent.type(hex, "#12");
    expect(hex).toHaveAttribute("aria-invalid", "true");
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(hex).toHaveValue("#336699");
  });

  it("moves saturation and lightness with the arrow keys on the area", async () => {
    const onValueChange = vi.fn();
    render(<ColorPicker aria-label="Color" defaultValue="#ff0000" onValueChange={onValueChange} />);
    await openPicker();
    const area = screen.getByRole("slider", { name: "Saturation and lightness" });
    expect(area).toHaveAttribute("aria-valuetext", "Saturation 100%, lightness 50%");
    area.focus();
    await userEvent.keyboard("{ArrowDown}{ArrowLeft}");
    expect(area).toHaveAttribute("aria-valuetext", "Saturation 99%, lightness 49%");
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it("steps the hue slider and jumps with Home and End", async () => {
    render(<ColorPicker aria-label="Color" defaultValue="#ff0000" />);
    await openPicker();
    const hue = screen.getByRole("slider", { name: "Hue" });
    hue.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(hue).toHaveAttribute("aria-valuenow", "1");
    await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(hue).toHaveAttribute("aria-valuenow", "11");
    await userEvent.keyboard("{End}");
    expect(hue).toHaveAttribute("aria-valuenow", "360");
    await userEvent.keyboard("{Home}");
    expect(hue).toHaveAttribute("aria-valuenow", "0");
  });

  it("picks a preset swatch", async () => {
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        aria-label="Color"
        defaultValue="#000000"
        presets={["#22c55e", "#3b82f6"]}
        onValueChange={onValueChange}
      />,
    );
    await openPicker();
    await userEvent.click(screen.getByRole("button", { name: "#3b82f6" }));
    expect(onValueChange).toHaveBeenCalledWith("#3b82f6");
    expect(screen.getByRole("button", { name: "#3b82f6" })).toHaveAttribute("aria-pressed", "true");
  });

  it("shows a controlled value in the trigger", () => {
    render(<ColorPicker aria-label="Color" value="#0A0B0C" />);
    expect(screen.getByRole("button", { name: "Color" })).toHaveTextContent("#0a0b0c");
  });
});
