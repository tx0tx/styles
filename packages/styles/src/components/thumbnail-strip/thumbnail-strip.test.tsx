import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  ThumbnailStrip,
  ThumbnailStripItem,
  type ThumbnailStripProps,
} from "./thumbnail-strip.tsx";

const NAMES = ["Ridge", "Valley", "Lake"];

function Strip(props: ThumbnailStripProps) {
  return (
    <ThumbnailStrip aria-label="Choose photo" {...props}>
      {NAMES.map((name) => (
        <ThumbnailStripItem key={name}>
          <img src="data:image/svg+xml,x" alt={name} />
        </ThumbnailStripItem>
      ))}
    </ThumbnailStrip>
  );
}

const checked = (name: string) => screen.getByRole("radio", { name }).getAttribute("aria-checked");

describe("ThumbnailStrip", () => {
  it("is a labelled radio group whose items are named by their images", () => {
    render(<Strip />);
    expect(screen.getByRole("radiogroup", { name: "Choose photo" })).toBeTruthy();
    expect(screen.getAllByRole("radio").map((radio) => radio.getAttribute("aria-checked"))).toEqual(
      ["true", "false", "false"],
    );
  });

  it("selects defaultValue", () => {
    render(<Strip defaultValue={2} />);
    expect(checked("Lake")).toBe("true");
  });

  it("selects the clicked thumbnail and reports its index", async () => {
    const onValueChange = vi.fn();
    render(<Strip onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "Valley" }));
    expect(checked("Valley")).toBe("true");
    expect(checked("Ridge")).toBe("false");
    expect(onValueChange).toHaveBeenLastCalledWith(1);
  });

  it("moves the selection with the arrow keys", async () => {
    const onValueChange = vi.fn();
    render(<Strip onValueChange={onValueChange} />);
    screen.getByRole("radio", { name: "Ridge" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(checked("Valley")).toBe("true");
    expect(onValueChange).toHaveBeenLastCalledWith(1);
  });

  it("follows a controlled value set from elsewhere", async () => {
    function Synced() {
      const [value, setValue] = useState(0);
      return (
        <>
          <button type="button" onClick={() => setValue(2)}>
            Jump to last
          </button>
          <Strip value={value} onValueChange={setValue} />
        </>
      );
    }
    render(<Synced />);
    await userEvent.click(screen.getByRole("button", { name: "Jump to last" }));
    expect(checked("Lake")).toBe("true");
    await userEvent.click(screen.getByRole("radio", { name: "Ridge" }));
    expect(checked("Ridge")).toBe("true");
  });

  it("keeps a controlled value the parent ignores", async () => {
    render(<Strip value={0} onValueChange={() => {}} />);
    await userEvent.click(screen.getByRole("radio", { name: "Lake" }));
    expect(checked("Ridge")).toBe("true");
  });
});
