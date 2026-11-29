import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PieChart } from "./pie-chart.tsx";

const DATA = [
  { name: "Search", value: 60 },
  { name: "Direct", value: 30 },
  { name: "Social", value: 10 },
];

describe("PieChart", () => {
  it("removes a slice from the plot when its legend button is pressed", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <PieChart title="Sources" summary="Search leads." data={DATA} width={300} />,
    );
    expect(container.querySelectorAll(".recharts-pie-sector")).toHaveLength(3);

    await user.click(screen.getByRole("button", { name: "Direct" }));

    expect(screen.getByRole("button", { name: "Direct" })).toHaveAttribute("aria-pressed", "false");
    expect(container.querySelectorAll(".recharts-pie-sector")).toHaveLength(2);
  });

  it("lists each slice's value and share in the data table", () => {
    render(<PieChart title="Sources" summary="Search leads." data={DATA} width={300} />);

    const row = within(screen.getByRole("table", { name: "Sources" })).getByRole("row", {
      name: /Direct/,
    });
    expect(
      within(row)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["30", "30%"]);
  });

  it("shows the centre label only for a donut", () => {
    const { rerender } = render(
      <PieChart title="Sources" summary="x" data={DATA} width={300} centerLabel="100 visits" />,
    );
    expect(screen.queryByText("100 visits")).not.toBeInTheDocument();

    rerender(
      <PieChart
        title="Sources"
        summary="x"
        data={DATA}
        width={300}
        donut
        centerLabel="100 visits"
      />,
    );
    expect(screen.getByText("100 visits")).toBeInTheDocument();
  });
});
