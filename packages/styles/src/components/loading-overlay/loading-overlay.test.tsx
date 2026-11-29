import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LoadingOverlay } from "./loading-overlay.tsx";

function renderOverlay(loading: boolean) {
  render(
    <LoadingOverlay loading={loading} data-testid="root" message="Refreshing">
      <button type="button">Export</button>
    </LoadingOverlay>,
  );
  return screen.getByTestId("root");
}

describe("LoadingOverlay", () => {
  it("makes the content inert and sets aria-busy while loading", () => {
    const root = renderOverlay(true);
    expect(root).toHaveAttribute("aria-busy", "true");
    expect(root.querySelector(".jp-loading-overlay__content")).toHaveAttribute("inert");
  });

  it("shows the spinner status and the message while loading", () => {
    renderOverlay(true);
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
    expect(screen.getByText("Refreshing")).toBeInTheDocument();
  });

  it("leaves the content interactive when not loading", () => {
    const root = renderOverlay(false);
    expect(root).not.toHaveAttribute("aria-busy");
    expect(root.querySelector(".jp-loading-overlay__content")).not.toHaveAttribute("inert");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
