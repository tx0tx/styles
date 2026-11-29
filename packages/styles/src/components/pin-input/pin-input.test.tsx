import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PinInput } from "./pin-input.tsx";

describe("PinInput", () => {
  it("calls onComplete once with the full code", async () => {
    const onComplete = vi.fn();
    render(<PinInput aria-label="Code" length={4} onComplete={onComplete} />);
    await userEvent.click(screen.getByRole("textbox", { name: "Code" }));
    await userEvent.keyboard("123");
    expect(onComplete).not.toHaveBeenCalled();
    await userEvent.keyboard("4");
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith("1234");
  });

  it("completes from a pasted code", async () => {
    const onComplete = vi.fn();
    render(<PinInput aria-label="Code" length={4} onComplete={onComplete} />);
    await userEvent.click(screen.getByRole("textbox", { name: "Code" }));
    await userEvent.paste("9876");
    expect(onComplete).toHaveBeenCalledWith("9876");
  });

  it("rejects letters in numeric mode", async () => {
    const onValueChange = vi.fn();
    render(<PinInput aria-label="Code" length={4} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("textbox", { name: "Code" }));
    await userEvent.keyboard("ab");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("accepts letters in alphanumeric mode", async () => {
    const onValueChange = vi.fn();
    render(
      <PinInput aria-label="Code" length={4} type="alphanumeric" onValueChange={onValueChange} />,
    );
    await userEvent.click(screen.getByRole("textbox", { name: "Code" }));
    await userEvent.keyboard("a1");
    expect(onValueChange).toHaveBeenLastCalledWith("a1");
  });

  it("names every slot after the first with the translated label", () => {
    render(
      <PinInput
        aria-label="Código"
        length={3}
        slotLabel={(index, length) => `Carácter ${index} de ${length}`}
      />,
    );
    expect(screen.getByRole("textbox", { name: "Carácter 3 de 3" })).toBeInTheDocument();
  });

  it("masks the entered characters", () => {
    const { container } = render(<PinInput aria-label="Code" length={4} mask defaultValue="12" />);
    const slots = container.querySelectorAll(".jp-pin-input__slot");
    expect(slots).toHaveLength(4);
    for (const slot of slots) expect(slot).toHaveAttribute("type", "password");
  });
});
