import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tag } from "./tag.tsx";

describe("Tag", () => {
  it("calls onRemove when the remove button is pressed", async () => {
    const onRemove = vi.fn();
    render(<Tag onRemove={onRemove}>Design</Tag>);
    await userEvent.click(screen.getByRole("button", { name: "Remove Design" }));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it("names the remove button with the translated label", () => {
    render(
      <Tag removeLabel="Entfernen" onRemove={() => {}}>
        Barrierefreiheit
      </Tag>,
    );
    expect(screen.getByRole("button", { name: "Entfernen Barrierefreiheit" })).toBeTruthy();
  });

  it("does not call onRemove when disabled", async () => {
    const onRemove = vi.fn();
    render(
      <Tag disabled onRemove={onRemove}>
        Design
      </Tag>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Remove Design" }));
    expect(onRemove).not.toHaveBeenCalled();
  });

  it("has no remove button without onRemove", () => {
    render(<Tag>Design</Tag>);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("toggles a selectable tag and reports the new state", async () => {
    const onSelectedChange = vi.fn();
    render(
      <Tag selectable onSelectedChange={onSelectedChange}>
        Open
      </Tag>,
    );
    const toggle = screen.getByRole("button", { name: "Open" });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    await userEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(onSelectedChange).toHaveBeenCalledWith(true);
  });

  it("follows the controlled selected prop", async () => {
    render(
      <Tag selectable selected>
        Open
      </Tag>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("button", { name: "Open" }).getAttribute("aria-pressed")).toBe("true");
  });
});
