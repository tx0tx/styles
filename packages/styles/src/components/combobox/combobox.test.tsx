import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Combobox } from "./combobox.tsx";

const items = [
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "cl", label: "Chile" },
  { value: "de", label: "Germany", disabled: true },
];

describe("Combobox", () => {
  it("filters the options as the user types", async () => {
    render(<Combobox aria-label="Country" items={items} />);
    await userEvent.type(screen.getByRole("combobox", { name: "Country" }), "ca");
    expect(screen.getByRole("option", { name: "Canada" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Brazil" })).not.toBeInTheDocument();
  });

  it("reports the option value when one is picked", async () => {
    const onValueChange = vi.fn();
    render(<Combobox aria-label="Country" items={items} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("combobox", { name: "Country" }));
    await userEvent.click(await screen.findByRole("option", { name: "Chile" }));
    expect(onValueChange).toHaveBeenCalledWith("cl");
    expect(screen.getByRole("combobox", { name: "Country" })).toHaveValue("Chile");
  });

  it("selects the highlighted option with the keyboard", async () => {
    const onValueChange = vi.fn();
    render(<Combobox aria-label="Country" items={items} onValueChange={onValueChange} />);
    await userEvent.type(screen.getByRole("combobox", { name: "Country" }), "br");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("br");
  });

  it("shows the empty text when nothing matches", async () => {
    render(<Combobox aria-label="Country" items={items} emptyText="Nothing here" />);
    await userEvent.type(screen.getByRole("combobox", { name: "Country" }), "zzz");
    expect(await screen.findByText("Nothing here")).toBeInTheDocument();
  });

  it("shows the label of a controlled value", () => {
    render(<Combobox aria-label="Country" items={items} value="ca" />);
    expect(screen.getByRole("combobox", { name: "Country" })).toHaveValue("Canada");
  });

  it("does not select a disabled option", async () => {
    const onValueChange = vi.fn();
    render(<Combobox aria-label="Country" items={items} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("combobox", { name: "Country" }));
    await userEvent.click(await screen.findByRole("option", { name: "Germany" }));
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
