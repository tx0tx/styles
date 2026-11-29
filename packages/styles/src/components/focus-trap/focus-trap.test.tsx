import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FocusTrap } from "./focus-trap.tsx";

function Harness({ active = true, restoreFocus }: { active?: boolean; restoreFocus?: boolean }) {
  return (
    <>
      <button type="button">Before</button>
      <FocusTrap active={active} {...(restoreFocus !== undefined ? { restoreFocus } : {})}>
        <button type="button">First</button>
        <button type="button">Second</button>
        <button type="button">Last</button>
      </FocusTrap>
      <button type="button">After</button>
    </>
  );
}

function focused() {
  return document.activeElement?.textContent;
}

describe("FocusTrap", () => {
  it("moves focus to the first tabbable child when it activates", () => {
    render(<Harness />);
    expect(focused()).toBe("First");
  });

  it("wraps Tab from the last child to the first", async () => {
    render(<Harness />);
    screen.getByRole("button", { name: "Last" }).focus();
    await userEvent.tab();
    expect(focused()).toBe("First");
  });

  it("wraps Shift+Tab from the first child to the last", async () => {
    render(<Harness />);
    await userEvent.tab({ shift: true });
    expect(focused()).toBe("Last");
  });

  it("lets Tab move normally between children", async () => {
    render(<Harness />);
    await userEvent.tab();
    expect(focused()).toBe("Second");
  });

  it("does not trap Tab while inactive", async () => {
    render(<Harness active={false} />);
    screen.getByRole("button", { name: "Last" }).focus();
    await userEvent.tab();
    expect(focused()).toBe("After");
  });

  it("restores focus to the previous element when it deactivates", () => {
    const { rerender } = render(<Harness active={false} />);
    screen.getByRole("button", { name: "Before" }).focus();
    rerender(<Harness active />);
    expect(focused()).toBe("First");
    rerender(<Harness active={false} />);
    expect(focused()).toBe("Before");
  });

  it("restores focus when it unmounts", () => {
    const { rerender } = render(<Harness active={false} />);
    screen.getByRole("button", { name: "Before" }).focus();
    rerender(<Harness active />);
    rerender(<button type="button">Before</button>);
    expect(focused()).toBe("Before");
  });

  it("leaves focus where it is when restoreFocus is off", () => {
    const { rerender } = render(<Harness active={false} restoreFocus={false} />);
    screen.getByRole("button", { name: "Before" }).focus();
    rerender(<Harness active restoreFocus={false} />);
    rerender(<Harness active={false} restoreFocus={false} />);
    expect(focused()).toBe("First");
  });

  it("keeps focus on the container when it has nothing tabbable", async () => {
    render(
      <FocusTrap data-testid="trap">
        <p>No controls here</p>
      </FocusTrap>,
    );
    const trap = screen.getByTestId("trap");
    expect(document.activeElement).toBe(trap);
    await userEvent.tab();
    expect(document.activeElement).toBe(trap);
  });
});
