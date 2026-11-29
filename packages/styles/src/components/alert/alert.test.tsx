import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "./alert.tsx";

describe("Alert", () => {
  it("calls onDismiss when the dismiss button is clicked", async () => {
    const onDismiss = vi.fn();
    render(<Alert onDismiss={onDismiss}>Saved</Alert>);
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("uses the translated dismiss label", () => {
    render(
      <Alert onDismiss={() => {}} dismissLabel="Schließen">
        Gespeichert
      </Alert>,
    );
    expect(screen.getByRole("button", { name: "Schließen" })).toBeInTheDocument();
  });

  it("renders no dismiss button without onDismiss", () => {
    render(<Alert>Saved</Alert>);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("announces danger as an alert and info as a status", () => {
    render(
      <>
        <Alert tone="danger">Failed</Alert>
        <Alert tone="info">FYI</Alert>
      </>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Failed");
    expect(screen.getByRole("status")).toHaveTextContent("FYI");
  });

  it("lets the caller override the role", () => {
    render(
      <Alert tone="danger" role="status">
        Failed
      </Alert>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Failed");
  });
});
