import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Checkbox, CheckboxGroup } from "./checkbox.tsx";

describe("Checkbox", () => {
  it("exposes the mixed state when indeterminate", () => {
    render(<Checkbox indeterminate>Select all</Checkbox>);
    expect(screen.getByRole("checkbox", { name: "Select all" })).toHaveAttribute(
      "aria-checked",
      "mixed",
    );
  });

  it("toggles and reports the new state when its label text is clicked", async () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox onCheckedChange={onCheckedChange}>Subscribe</Checkbox>);
    await userEvent.click(screen.getByText("Subscribe"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("checkbox", { name: "Subscribe" })).toBeChecked();
  });

  it("toggles with the Space key", async () => {
    render(<Checkbox>Subscribe</Checkbox>);
    await userEvent.tab();
    await userEvent.keyboard(" ");
    expect(screen.getByRole("checkbox", { name: "Subscribe" })).toBeChecked();
  });

  it("does not toggle while disabled", async () => {
    const onCheckedChange = vi.fn();
    render(
      <Checkbox disabled onCheckedChange={onCheckedChange}>
        Subscribe
      </Checkbox>,
    );
    await userEvent.click(screen.getByText("Subscribe"));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("shows a parent checkbox as mixed when only some children are checked, then checks all", async () => {
    render(
      <CheckboxGroup defaultValue={["a"]} allValues={["a", "b"]}>
        <Checkbox parent>All</Checkbox>
        <Checkbox value="a">A</Checkbox>
        <Checkbox value="b">B</Checkbox>
      </CheckboxGroup>,
    );
    const parent = screen.getByRole("checkbox", { name: "All" });
    expect(parent).toHaveAttribute("aria-checked", "mixed");

    await userEvent.click(parent);
    expect(screen.getByRole("checkbox", { name: "A" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "B" })).toBeChecked();
    expect(parent).toBeChecked();
  });
});
