import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Compare, type CompareProps } from "./compare.tsx";

function Example(props: Partial<CompareProps>) {
  return (
    <Compare
      before={<img src="data:image/svg+xml,a" alt="Kitchen before" />}
      after={<img src="data:image/svg+xml,b" alt="Kitchen after" />}
      label="Kitchen renovation"
      {...props}
    />
  );
}

const slider = () => screen.getByRole("slider", { name: "Kitchen renovation" });
const now = () => Number(slider().getAttribute("aria-valuenow"));

describe("Compare", () => {
  it("is a slider from 0 to 100 starting at the middle", () => {
    render(<Example />);
    expect(slider().getAttribute("aria-valuemin")).toBe("0");
    expect(slider().getAttribute("aria-valuemax")).toBe("100");
    expect(now()).toBe(50);
    expect(slider().getAttribute("aria-orientation")).toBe("horizontal");
  });

  it("describes the value in words", () => {
    render(<Example defaultValue={30} />);
    expect(slider().getAttribute("aria-valuetext")).toBe("30% before, 70% after");
  });

  it("translates the spoken value", () => {
    render(<Example defaultValue={30} beforeLabel="antes" afterLabel="despues" />);
    expect(slider().getAttribute("aria-valuetext")).toBe("30% antes, 70% despues");
  });

  it("lets valueText replace the sentence", () => {
    render(<Example defaultValue={25} valueText={(value) => `${value} por ciento`} />);
    expect(slider().getAttribute("aria-valuetext")).toBe("25 por ciento");
  });

  it("moves by the step with the arrow keys", async () => {
    render(<Example step={5} />);
    slider().focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(now()).toBe(55);
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(now()).toBe(45);
    await userEvent.keyboard("{ArrowUp}");
    expect(now()).toBe(50);
    await userEvent.keyboard("{ArrowDown}");
    expect(now()).toBe(45);
  });

  it("jumps by the large step with Page Up and Page Down", async () => {
    render(<Example largeStep={20} />);
    slider().focus();
    await userEvent.keyboard("{PageUp}");
    expect(now()).toBe(70);
    await userEvent.keyboard("{PageDown}{PageDown}");
    expect(now()).toBe(30);
  });

  it("goes to the ends with Home and End", async () => {
    render(<Example />);
    slider().focus();
    await userEvent.keyboard("{End}");
    expect(now()).toBe(100);
    await userEvent.keyboard("{Home}");
    expect(now()).toBe(0);
  });

  it("does not go past the ends", async () => {
    render(<Example defaultValue={99} step={5} />);
    slider().focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(now()).toBe(100);
    await userEvent.keyboard("{ArrowRight}");
    expect(now()).toBe(100);
  });

  it("ignores other keys", async () => {
    render(<Example />);
    slider().focus();
    await userEvent.keyboard("a{Enter}");
    expect(now()).toBe(50);
  });

  it("reports changes", async () => {
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} />);
    slider().focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(52);
  });

  it("only changes a controlled value when the parent updates it", async () => {
    render(<Example value={40} onValueChange={() => {}} />);
    slider().focus();
    await userEvent.keyboard("{End}");
    expect(now()).toBe(40);
  });

  it("reports a vertical orientation", () => {
    render(<Example orientation="vertical" />);
    expect(slider().getAttribute("aria-orientation")).toBe("vertical");
  });

  it("keeps both images in the accessibility tree", () => {
    render(<Example defaultValue={0} />);
    expect(screen.getByRole("img", { name: "Kitchen before" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Kitchen after" })).toBeTruthy();
  });
});
