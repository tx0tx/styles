import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MultiSelect } from "./multi-select.tsx";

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
