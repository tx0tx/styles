import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "./date-picker.tsx";

const MARCH_2026 = new Date(2026, 2, 1);

describe("DatePicker", () => {
  it("selects a day, reports it and closes the popup", async () => {
    const onValueChange = vi.fn();
    render(
      <DatePicker
        aria-label="Start"
        locale="en-US"
        defaultMonth={MARCH_2026}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Start/ }));
    await userEvent.click(await screen.findByRole("button", { name: /March 12th, 2026/ }));
    const picked = onValueChange.mock.calls[0]?.[0] as Date;
    expect([picked.getFullYear(), picked.getMonth(), picked.getDate()]).toEqual([2026, 2, 12]);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: /Start/ })).toHaveTextContent("Mar 12, 2026");
  });

  it("formats the value with the given locale", () => {
    render(
      <DatePicker
        aria-label="Start"
        locale="de-DE"
        formatOptions={{ dateStyle: "long" }}
        value={new Date(2026, 2, 12)}
      />,
    );
    expect(screen.getByRole("button", { name: /Start/ })).toHaveTextContent("12. März 2026");
  });

  it("clears the date and reports null", async () => {
    const onValueChange = vi.fn();
    render(
      <DatePicker
        aria-label="Start"
        clearable
        defaultValue={new Date(2026, 2, 12)}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Clear date" }));
    expect(onValueChange).toHaveBeenCalledWith(null);
    expect(screen.queryByRole("button", { name: "Clear date" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Start/ })).toHaveTextContent("Select a date");
  });

  it("does not offer to clear an empty picker", () => {
    render(<DatePicker aria-label="Start" clearable />);
    expect(screen.queryByRole("button", { name: "Clear date" })).not.toBeInTheDocument();
  });

  it("will not select a day outside the allowed window", async () => {
    const onValueChange = vi.fn();
    render(
      <DatePicker
        aria-label="Start"
        defaultMonth={MARCH_2026}
        minDate={new Date(2026, 2, 10)}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Start/ }));
    await userEvent.click(await screen.findByRole("button", { name: /March 5th, 2026/ }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("submits the date as YYYY-MM-DD", () => {
    const { container } = render(
      <DatePicker aria-label="Start" name="start" value={new Date(2026, 2, 5)} />,
    );
    expect(container.querySelector("input[name=start]")).toHaveValue("2026-03-05");
  });
});
