import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DateRangePicker } from "./date-range-picker.tsx";

const MARCH_2026 = new Date(2026, 2, 1);

describe("DateRangePicker", () => {
  it("shows the chosen range and closes once both ends are picked", async () => {
    const onValueChange = vi.fn();
    render(
      <DateRangePicker
        aria-label="Period"
        locale="en-US"
        defaultMonth={MARCH_2026}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Period/ }));
    await userEvent.click(await screen.findByRole("button", { name: /March 10th, 2026/ }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /March 14th, 2026/ }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: /Period/ })).toHaveTextContent("Mar 10");
    expect(screen.getByRole("button", { name: /Period/ })).toHaveTextContent("14, 2026");
  });

  it("applies a preset through the slot", async () => {
    const onValueChange = vi.fn();
    render(
      <DateRangePicker
        aria-label="Period"
        defaultMonth={MARCH_2026}
        onValueChange={onValueChange}
        presets={({ setRange }) => (
          <button
            type="button"
            onClick={() => setRange({ from: new Date(2026, 2, 1), to: new Date(2026, 2, 7) })}
          >
            First week
          </button>
        )}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Period/ }));
    await userEvent.click(await screen.findByRole("button", { name: "First week" }));
    const range = onValueChange.mock.lastCall?.[0] as { from: Date; to: Date };
    expect([range.from.getDate(), range.to.getDate()]).toEqual([1, 7]);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("clears the range", async () => {
    const onValueChange = vi.fn();
    render(
      <DateRangePicker
        aria-label="Period"
        clearable
        defaultValue={{ from: new Date(2026, 2, 1), to: new Date(2026, 2, 7) }}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Clear dates" }));
    expect(onValueChange).toHaveBeenCalledWith({ from: null, to: null });
  });
});
