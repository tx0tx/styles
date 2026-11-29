import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NumberInput } from "./number-input.tsx";

describe("NumberInput", () => {
  it("steps up and down with the stepper buttons", async () => {
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="Seats" defaultValue={5} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Increase" }));
    expect(onValueChange).toHaveBeenLastCalledWith(6);

    await userEvent.click(screen.getByRole("button", { name: "Decrease" }));
    await userEvent.click(screen.getByRole("button", { name: "Decrease" }));
    expect(screen.getByRole("textbox", { name: "Seats" })).toHaveValue("4");
  });

  it("steps by the `step` amount with the arrow keys", async () => {
    render(<NumberInput aria-label="Seats" defaultValue={10} step={5} />);
    await userEvent.click(screen.getByRole("textbox", { name: "Seats" }));
    await userEvent.keyboard("{ArrowUp}");
    expect(screen.getByRole("textbox", { name: "Seats" })).toHaveValue("15");
  });

  it("disables the stepper at each bound", async () => {
    render(<NumberInput aria-label="Seats" defaultValue={1} min={1} max={2} />);
    expect(screen.getByRole("button", { name: "Decrease" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Increase" }));
    expect(screen.getByRole("textbox", { name: "Seats" })).toHaveValue("2");
    expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
  });

  it("clamps a typed value to the maximum when focus leaves", async () => {
    render(<NumberInput aria-label="Seats" defaultValue={5} max={10} />);
    const input = screen.getByRole("textbox", { name: "Seats" });
    await userEvent.clear(input);
    await userEvent.type(input, "99");
    await userEvent.tab();
    expect(input).toHaveValue("10");
  });

  it("uses the translated stepper labels", () => {
    render(
      <NumberInput
        aria-label="Sitze"
        defaultValue={1}
        incrementLabel="Erhöhen"
        decrementLabel="Verringern"
      />,
    );
    expect(screen.getByRole("button", { name: "Erhöhen" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Verringern" })).toBeInTheDocument();
  });

  it("formats the value with the given options", () => {
    render(
      <NumberInput
        aria-label="Budget"
        defaultValue={1200}
        locale="en-US"
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      />,
    );
    expect(screen.getByRole("textbox", { name: "Budget" })).toHaveValue("$1,200");
  });
});
