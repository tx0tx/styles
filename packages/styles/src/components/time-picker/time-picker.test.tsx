import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TimePicker } from "./time-picker.tsx";

function hours() {
  return screen.getByRole("spinbutton", { name: "Hours" });
}
function minutes() {
  return screen.getByRole("spinbutton", { name: "Minutes" });
}

describe("TimePicker", () => {
  it("steps hours and minutes with the arrow keys", async () => {
    const onValueChange = vi.fn();
    render(<TimePicker aria-label="Start" defaultValue="09:30" onValueChange={onValueChange} />);
    hours().focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("10:30");
    minutes().focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(onValueChange).toHaveBeenLastCalledWith("10:29");
  });

  it("moves minutes by the step and snaps to its grid", async () => {
    const onValueChange = vi.fn();
    render(
      <TimePicker
        aria-label="Start"
        defaultValue="09:07"
        step={15}
        onValueChange={onValueChange}
      />,
    );
    minutes().focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("09:15");
    await userEvent.keyboard("{ArrowDown}");
    expect(onValueChange).toHaveBeenLastCalledWith("09:00");
  });

  it("wraps minutes within the hour", async () => {
    render(<TimePicker aria-label="Start" defaultValue="09:59" />);
    minutes().focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(minutes()).toHaveValue("00");
    expect(hours()).toHaveValue("09");
  });

  it("clamps stepping to min and max", async () => {
    const onValueChange = vi.fn();
    render(
      <TimePicker
        aria-label="Start"
        defaultValue="17:00"
        max="17:30"
        onValueChange={onValueChange}
      />,
    );
    hours().focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("17:30");
  });

  it("shows 12-hour time and reports 24-hour values", async () => {
    const onValueChange = vi.fn();
    render(
      <TimePicker
        aria-label="Start"
        hourCycle={12}
        defaultValue="13:05"
        onValueChange={onValueChange}
      />,
    );
    expect(hours()).toHaveValue("01");
    expect(screen.getByRole("spinbutton", { name: "AM or PM" })).toHaveValue("PM");
    await userEvent.type(screen.getByRole("spinbutton", { name: "AM or PM" }), "a");
    expect(onValueChange).toHaveBeenLastCalledWith("01:05");
  });

  it("wraps the 12-hour clock inside the same period", async () => {
    const onValueChange = vi.fn();
    render(
      <TimePicker
        aria-label="Start"
        hourCycle={12}
        defaultValue="23:00"
        onValueChange={onValueChange}
      />,
    );
    hours().focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("12:00");
  });

  it("fills a field from typed digits and moves to the next", async () => {
    const onValueChange = vi.fn();
    render(<TimePicker aria-label="Start" defaultValue="00:00" onValueChange={onValueChange} />);
    hours().focus();
    await userEvent.keyboard("14");
    expect(onValueChange).toHaveBeenLastCalledWith("14:00");
    expect(minutes()).toHaveFocus();
    await userEvent.keyboard("45");
    expect(onValueChange).toHaveBeenLastCalledWith("14:45");
  });

  it("starts an empty picker at the earliest allowed time", async () => {
    const onValueChange = vi.fn();
    render(<TimePicker aria-label="Start" min="08:00" onValueChange={onValueChange} />);
    hours().focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenCalledWith("08:00");
  });

  it("includes seconds when asked", async () => {
    const onValueChange = vi.fn();
    render(
      <TimePicker
        aria-label="Start"
        showSeconds
        defaultValue="09:30:10"
        onValueChange={onValueChange}
      />,
    );
    screen.getByRole("spinbutton", { name: "Seconds" }).focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("09:30:11");
  });
});
