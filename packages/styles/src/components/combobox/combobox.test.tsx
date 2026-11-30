import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axeViolations } from "../../../../../tools/axe.ts";
import { Basic, Invalid } from "./combobox.examples.tsx";
import meta from "./combobox.meta.ts";
import { Combobox } from "./combobox.tsx";

const COMBOBOX_LABEL_NOTE =
  "Needs a label: give the visible <label> an id and pass it as aria-labelledby (keep htmlFor so clicking the label focuses the input), or pass aria-label. Base UI hides everything outside the combobox from assistive technology while the list is open, so a label linked only by htmlFor loses its name then.";

async function openList(): Promise<HTMLElement> {
  const input = screen.getByRole("combobox");
  await userEvent.click(input);
  await waitFor(() => expect(input).toHaveAttribute("aria-expanded", "true"));
  return input;
}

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

describe("Combobox examples", () => {
  it("keeps the Invalid example labelled while the list is open", async () => {
    render(<Invalid />);
    await openList();
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("names the Basic example's input by its visible label while the list is open", async () => {
    render(<Basic />);
    const input = await openList();
    expect(input).toHaveAccessibleName("Country");
  });

  it("tells agents to label the combobox with aria-labelledby", () => {
    expect(meta.a11y[0]).toBe(COMBOBOX_LABEL_NOTE);
  });
});
