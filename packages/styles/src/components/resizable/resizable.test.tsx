import { fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ResizableHandle, ResizablePanel, ResizablePanels } from "./resizable.tsx";

function Pair(props: Partial<React.ComponentProps<typeof ResizablePanels>>) {
  return (
    <ResizablePanels {...props}>
      <ResizablePanel minSize={20} maxSize={80}>
        Left
      </ResizablePanel>
      <ResizableHandle aria-label="Resize left" />
      <ResizablePanel>Right</ResizablePanel>
    </ResizablePanels>
  );
}

function handle() {
  return screen.getByRole("separator", { name: "Resize left" });
}

describe("ResizablePanels keyboard", () => {
  it("exposes the size of the preceding panel and its limits", () => {
    render(<Pair defaultSizes={[40, 60]} />);
    expect(handle()).toHaveAttribute("aria-valuenow", "40");
    expect(handle()).toHaveAttribute("aria-valuemin", "20");
    expect(handle()).toHaveAttribute("aria-valuemax", "80");
    expect(handle()).toHaveAttribute("aria-orientation", "vertical");
  });

  it("grows the preceding panel with ArrowRight", async () => {
    render(<Pair defaultSizes={[40, 60]} keyboardStep={10} />);
    handle().focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(handle()).toHaveAttribute("aria-valuenow", "50");
  });

  it("shrinks the preceding panel with ArrowLeft", async () => {
    render(<Pair defaultSizes={[40, 60]} keyboardStep={10} />);
    handle().focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(handle()).toHaveAttribute("aria-valuenow", "30");
  });

  it("uses vertical arrows in a vertical group", async () => {
    render(<Pair orientation="vertical" defaultSizes={[40, 60]} keyboardStep={10} />);
    handle().focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(handle()).toHaveAttribute("aria-valuenow", "50");
    expect(handle()).toHaveAttribute("aria-orientation", "horizontal");
  });

  it("ignores arrows across the layout axis", async () => {
    render(<Pair orientation="vertical" defaultSizes={[40, 60]} />);
    handle().focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(handle()).toHaveAttribute("aria-valuenow", "40");
  });

  it("jumps to the minimum with Home", async () => {
    render(<Pair defaultSizes={[40, 60]} />);
    handle().focus();
    await userEvent.keyboard("{Home}");
    expect(handle()).toHaveAttribute("aria-valuenow", "20");
  });

  it("jumps to the maximum with End", async () => {
    render(<Pair defaultSizes={[40, 60]} />);
    handle().focus();
    await userEvent.keyboard("{End}");
    expect(handle()).toHaveAttribute("aria-valuenow", "80");
  });

  it("stops at the maximum instead of overshooting", async () => {
    render(<Pair defaultSizes={[78, 22]} keyboardStep={10} />);
    handle().focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(handle()).toHaveAttribute("aria-valuenow", "80");
  });

  it("reports the new sizes to onSizesChange", async () => {
    const onSizesChange = vi.fn();
    render(<Pair defaultSizes={[40, 60]} keyboardStep={10} onSizesChange={onSizesChange} />);
    handle().focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onSizesChange).toHaveBeenCalledWith([50, 50]);
  });

  it("does not move when controlled sizes are not updated", async () => {
    render(<Pair sizes={[40, 60]} keyboardStep={10} />);
    handle().focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(handle()).toHaveAttribute("aria-valuenow", "40");
  });

  it("follows controlled sizes when the parent applies the change", async () => {
    function Controlled() {
      const [sizes, setSizes] = useState([40, 60]);
      return <Pair sizes={sizes} onSizesChange={setSizes} keyboardStep={10} />;
    }
    render(<Controlled />);
    handle().focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(handle()).toHaveAttribute("aria-valuenow", "50");
  });

  it("resizes with the pointer relative to the group size", () => {
    HTMLElement.prototype.setPointerCapture = () => {};
    render(<Pair defaultSizes={[40, 60]} data-testid="group" />);
    const group = screen.getByTestId("group");
    group.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 400);
    fireEvent.pointerDown(handle(), { button: 0, clientX: 400, pointerId: 1 });
    fireEvent.pointerMove(handle(), { clientX: 500, pointerId: 1 });
    expect(handle()).toHaveAttribute("aria-valuenow", "50");
  });
});
