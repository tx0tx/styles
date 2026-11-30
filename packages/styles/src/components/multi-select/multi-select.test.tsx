import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Basic } from "./multi-select.examples.tsx";
import meta from "./multi-select.meta.ts";
import { MultiSelect } from "./multi-select.tsx";

const MULTI_SELECT_LABEL_NOTE =
  "Needs a label: give the visible <label> an id and pass it as aria-labelledby (keep htmlFor so clicking the label focuses the input), or pass aria-label. Base UI hides everything outside the control from assistive technology while the list is open, so a label linked only by htmlFor loses its name then.";

async function openList(): Promise<HTMLElement> {
  const input = screen.getByRole("combobox");
  await userEvent.click(input);
  await waitFor(() => expect(input).toHaveAttribute("aria-expanded", "true"));
  return input;
}

const items = [
  { value: "bug", label: "Bug" },
  { value: "design", label: "Design" },
  { value: "docs", label: "Documentation" },
  { value: "perf", label: "Performance" },
];

describe("MultiSelect", () => {
  it("adds each picked option and keeps the popup open", async () => {
    const onValueChange = vi.fn();
    render(<MultiSelect aria-label="Labels" items={items} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("combobox", { name: "Labels" }));
    await userEvent.click(await screen.findByRole("option", { name: "Bug" }));
    await userEvent.click(screen.getByRole("option", { name: "Design" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["bug", "design"]);
    expect(screen.getByRole("button", { name: "Remove Bug" })).toBeInTheDocument();
  });

  it("removes a chip with its remove button", async () => {
    const onValueChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Labels"
        items={items}
        defaultValue={["bug", "design"]}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Remove Bug" }));
    expect(onValueChange).toHaveBeenCalledWith(["design"]);
    expect(screen.queryByRole("button", { name: "Remove Bug" })).not.toBeInTheDocument();
  });

  it("uses the translated remove label", () => {
    render(
      <MultiSelect
        aria-label="Etiquetas"
        items={items}
        defaultValue={["docs"]}
        removeLabel={(label) => `Quitar ${label}`}
      />,
    );
    expect(screen.getByRole("button", { name: "Quitar Documentation" })).toBeInTheDocument();
  });

  it("collapses chips beyond the maximum into a count", () => {
    render(
      <MultiSelect
        aria-label="Labels"
        items={items}
        defaultValue={["bug", "design", "docs", "perf"]}
        maxVisibleChips={2}
      />,
    );
    expect(screen.getByText("+2")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove Documentation" })).not.toBeInTheDocument();
  });
});

describe("MultiSelect examples", () => {
  it("names the Basic example's input by its visible label while the list is open", async () => {
    render(<Basic />);
    const input = await openList();
    expect(input).toHaveAccessibleName("Labels");
  });

  it("tells agents to label the control with aria-labelledby", () => {
    expect(meta.a11y[0]).toBe(MULTI_SELECT_LABEL_NOTE);
  });
});
