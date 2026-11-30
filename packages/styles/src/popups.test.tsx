import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axeViolations } from "../../../tools/axe.ts";
import { openPopup, popupTriggers } from "../../../tools/popups.ts";
import { Popover, PopoverContent, PopoverTrigger } from "./components/popover/popover.tsx";

function UnlabelledInputPopover() {
  return (
    <Popover>
      <PopoverTrigger>Rename</PopoverTrigger>
      <PopoverContent>
        <input />
      </PopoverContent>
    </Popover>
  );
}

describe("popup triggers", () => {
  it("finds enabled, closed popup triggers in document order", () => {
    const { container } = render(
      <div>
        <button type="button" aria-haspopup="menu">
          Menu
        </button>
        <button type="button" aria-expanded="false">
          Details
        </button>
        <button type="button" aria-haspopup="menu" disabled>
          Disabled
        </button>
        <button type="button" aria-haspopup="listbox" aria-expanded="true">
          Open
        </button>
        <div role="treeitem" aria-expanded="false" aria-selected="false" tabIndex={-1}>
          Folder
        </div>
      </div>,
    );
    expect(popupTriggers(container)).toEqual([
      screen.getByRole("button", { name: "Menu" }),
      screen.getByRole("button", { name: "Details" }),
    ]);
  });

  it("reports a violation inside an open popover", async () => {
    const user = userEvent.setup();
    render(<UnlabelledInputPopover />);
    await openPopup(user, screen.getByRole("button", { name: "Rename" }));
    expect((await axeViolations(document.body)).some((v) => v.startsWith("label:"))).toBe(true);
  });

  it("does not see the violation while the popover is closed", async () => {
    const { container } = render(<UnlabelledInputPopover />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("rejects when a trigger never opens", async () => {
    const user = userEvent.setup();
    render(
      <button type="button" aria-haspopup="menu" aria-expanded="false">
        Broken
      </button>,
    );
    await expect(openPopup(user, screen.getByRole("button", { name: "Broken" }))).rejects.toThrow(
      "Broken did not open",
    );
  });
});
