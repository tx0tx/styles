import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Diff } from "./diff.tsx";

describe("Diff", () => {
  it("marks added and removed lines with text, not just colour", () => {
    const { container } = render(<Diff oldText={"a\nb"} newText={"a\nc"} />);
    const markers = Array.from(container.querySelectorAll(".jp-diff__marker")).map(
      (node) => node.textContent,
    );
    expect(markers).toEqual([" ", "-", "+"]);
    expect(screen.getByText("Removed:")).toBeTruthy();
    expect(screen.getByText("Added:")).toBeTruthy();
  });

  it("puts old and new text in separate columns in the split view", () => {
    const { container } = render(<Diff view="split" oldText="old" newText="new" />);
    const cells = Array.from(container.querySelectorAll(".jp-diff__code")).map(
      (cell) => cell.textContent,
    );
    expect(cells).toEqual(["-Removed: old", "+Added: new"]);
  });

  it("is a focusable, named scroll region", () => {
    render(<Diff label="Changes to a.txt" oldText="a" newText="b" />);
    expect(screen.getByRole("region", { name: "Changes to a.txt" }).tabIndex).toBe(0);
  });
});
