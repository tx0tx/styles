import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Calendar } from "./calendar.tsx";

const MARCH_2026 = new Date(2026, 2, 1);

describe("Calendar", () => {
  it("selects a range with two clicks", async () => {
    const onValueChange = vi.fn();
    render(<Calendar mode="range" defaultMonth={MARCH_2026} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: /March 10th, 2026/ }));
    await userEvent.click(screen.getByRole("button", { name: /March 14th, 2026/ }));
    const range = onValueChange.mock.lastCall?.[0] as { from: Date; to: Date };
    expect([range.from.getDate(), range.to.getDate()]).toEqual([10, 14]);
  });

  it("collects several separate days in multiple mode", async () => {
    const onValueChange = vi.fn();
    render(<Calendar mode="multiple" defaultMonth={MARCH_2026} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: /March 3rd, 2026/ }));
    await userEvent.click(screen.getByRole("button", { name: /March 17th, 2026/ }));
    const days = onValueChange.mock.lastCall?.[0] as Date[];
    expect(days.map((day) => day.getDate())).toEqual([3, 17]);
  });

  it("disables days outside min and max and days the disabled function rejects", () => {
    render(
      <Calendar
        defaultMonth={MARCH_2026}
        minDate={new Date(2026, 2, 5)}
        maxDate={new Date(2026, 2, 25)}
        disabled={(day) => day.getDate() === 15}
      />,
    );
    expect(screen.getByRole("button", { name: /March 4th, 2026/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /March 26th, 2026/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /March 15th, 2026/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /March 16th, 2026/ })).toBeEnabled();
  });

  it("starts the week on the requested day", () => {
    render(<Calendar defaultMonth={MARCH_2026} weekStartsOn={1} />);
    expect(document.querySelector(".jp-calendar__weekday")).toHaveTextContent("Mo");
  });
});
