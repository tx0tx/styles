import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tones } from "./button.examples.tsx";
import { Button } from "./button.tsx";

describe("Button", () => {
  it("Button icons are decorative and follow the font size", () => {
    const { container } = render(<Tones />);
    const icons = Array.from(container.querySelectorAll("svg"));
    expect(icons).toHaveLength(2);
    for (const icon of icons) {
      expect(icon.getAttribute("aria-hidden")).toBe("true");
      expect(icon.getAttribute("width")).toBe("1em");
    }
  });

  it("calls onClick when clicked", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not call onClick while loading", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("disables a rendered link through ARIA and blocks its click", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick} render={<a href="/pricing" />}>
        Pricing
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Pricing" });
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).toHaveAttribute("tabindex", "-1");
    expect(link).not.toHaveAttribute("disabled");
    await userEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });
});
