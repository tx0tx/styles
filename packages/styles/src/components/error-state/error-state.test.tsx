import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ErrorState } from "./error-state.tsx";

describe("ErrorState", () => {
  it("calls onRetry when the retry button is clicked", async () => {
    const onRetry = vi.fn();
    render(<ErrorState onRetry={onRetry} />);
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("does not call onRetry while a retry is running", async () => {
    const onRetry = vi.fn();
    render(<ErrorState onRetry={onRetry} retrying />);
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).not.toHaveBeenCalled();
  });

  it("uses the translated retry label", () => {
    render(<ErrorState onRetry={() => {}} retryLabel="Erneut versuchen" />);
    expect(screen.getByRole("button", { name: "Erneut versuchen" })).toBeInTheDocument();
  });

  it("renders no retry button without onRetry", () => {
    render(<ErrorState />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("reveals the detail when the disclosure is opened", async () => {
    render(<ErrorState detail="req_8f3a21c9" />);
    const summary = screen.getByText("Error details");
    expect(summary.closest("details")).not.toHaveAttribute("open");
    await userEvent.click(summary);
    expect(summary.closest("details")).toHaveAttribute("open");
  });
});
