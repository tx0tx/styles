import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Radio, RadioGroup } from "./radio.tsx";

function Plans({ onValueChange }: { onValueChange?: (value: string) => void }) {
  return (
    <RadioGroup aria-label="Plan" defaultValue="free" {...(onValueChange ? { onValueChange } : {})}>
      <Radio value="free">Free</Radio>
      <Radio value="pro">Pro</Radio>
      <Radio value="team">Team</Radio>
    </RadioGroup>
  );
}

describe("RadioGroup", () => {
  it("moves the selection to the next radio with the Down arrow", async () => {
    const onValueChange = vi.fn();
    render(<Plans onValueChange={onValueChange} />);
    await userEvent.tab();
    expect(screen.getByRole("radio", { name: "Free" })).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: "Pro" })).toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith("pro");
  });

  it("moves back with the Up arrow and wraps from the first to the last", async () => {
    render(<Plans />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowUp}");
    expect(screen.getByRole("radio", { name: "Team" })).toBeChecked();
  });

  it("follows the Right arrow in a horizontal group", async () => {
    render(
      <RadioGroup aria-label="Period" orientation="horizontal" defaultValue="monthly">
        <Radio value="monthly">Monthly</Radio>
        <Radio value="yearly">Yearly</Radio>
      </RadioGroup>,
    );
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Yearly" })).toBeChecked();
  });

  it("selects a radio when its label text is clicked", async () => {
    render(<Plans />);
    await userEvent.click(screen.getByText("Team"));
    expect(screen.getByRole("radio", { name: "Team" })).toBeChecked();
  });

  it("skips a disabled radio when moving with the arrow keys", async () => {
    render(
      <RadioGroup aria-label="Plan" defaultValue="free">
        <Radio value="free">Free</Radio>
        <Radio value="pro" disabled>
          Pro
        </Radio>
        <Radio value="team">Team</Radio>
      </RadioGroup>,
    );
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: "Team" })).toBeChecked();
  });
});
