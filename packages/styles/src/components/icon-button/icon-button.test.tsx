import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { IconButton } from "./icon-button.tsx";

describe("IconButton", () => {
  it("is named by aria-label and keeps Button's classes next to its own", () => {
    render(<IconButton aria-label="Edit profile">E</IconButton>);
    const button = screen.getByRole("button", { name: "Edit profile" });
    expect(button.classList.contains("jp-button")).toBe(true);
    expect(button.classList.contains("jp-icon-button")).toBe(true);
  });

  it("calls onClick when clicked", async () => {
    const onClick = vi.fn();
    render(
      <IconButton aria-label="Edit profile" onClick={onClick}>
        E
      </IconButton>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("blocks clicks and swaps the icon for a spinner while loading", async () => {
    const onClick = vi.fn();
    render(
      <IconButton aria-label="Saving" loading onClick={onClick}>
        E
      </IconButton>,
    );
    const button = screen.getByRole("button", { name: "Saving" });
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(button.textContent).toBe("");
    expect(button.getAttribute("aria-busy")).toBe("true");
  });
});
