import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Heatmap } from "./heatmap.tsx";

function heatmap() {
  return (
    <Heatmap
      title="Requests"
      summary="Midday is busiest."
      rows={["Mon", "Tue"]}
      columns={["AM", "PM"]}
      values={[
        [1200, 3400],
        [null, 560],
      ]}
      width={300}
    />
  );
}

describe("Heatmap", () => {
  it("announces each cell as row, column and formatted value", () => {
    render(heatmap());

    expect(screen.getByRole("gridcell", { name: "Mon, PM: 3,400" })).toBeInTheDocument();
  });

  it("announces a missing value with the empty label", () => {
    render(heatmap());

    expect(screen.getByRole("gridcell", { name: "Tue, AM: No data" })).toBeInTheDocument();
  });

  it("makes the grid a single tab stop that lands on the first cell", async () => {
    const user = userEvent.setup();
    render(heatmap());

    await user.tab();

    expect(screen.getByRole("gridcell", { name: "Mon, AM: 1,200" })).toHaveFocus();
    expect(screen.getAllByRole("gridcell").filter((cell) => cell.tabIndex === 0)).toHaveLength(1);
  });

  it("moves focus between cells with the arrow keys", async () => {
    const user = userEvent.setup();
    render(heatmap());
    await user.tab();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("gridcell", { name: "Mon, PM: 3,400" })).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("gridcell", { name: "Tue, PM: 560" })).toHaveFocus();

    await user.keyboard("{Home}");
    expect(screen.getByRole("gridcell", { name: "Tue, AM: No data" })).toHaveFocus();
  });

  it("stays on the edge cell when an arrow key would leave the grid", async () => {
    const user = userEvent.setup();
    render(heatmap());
    await user.tab();

    await user.keyboard("{ArrowLeft}{ArrowUp}");

    expect(screen.getByRole("gridcell", { name: "Mon, AM: 1,200" })).toHaveFocus();
  });

  it("prints values inside cells only when showValues is set", () => {
    const { rerender } = render(heatmap());
    expect(screen.queryByText("3,400")).not.toBeInTheDocument();

    rerender(
      <Heatmap
        title="Requests"
        summary="Midday is busiest."
        rows={["Mon", "Tue"]}
        columns={["AM", "PM"]}
        values={[
          [1200, 3400],
          [null, 560],
        ]}
        showValues
        width={300}
      />,
    );
    expect(screen.getByText("3,400")).toBeInTheDocument();
  });
});
