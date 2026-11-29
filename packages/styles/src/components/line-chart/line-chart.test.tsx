import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LineChart } from "./line-chart.tsx";

const DATA = [
  { hour: "00:00", p50: 42, p95: 118 },
  { hour: "12:00", p50: 64, p95: 1188 },
];
const SERIES = [
  { key: "p50", label: "Median" },
  { key: "p95", label: "Slow requests" },
];

function chart() {
  return (
    <LineChart
      title="API latency"
      description="Milliseconds"
      summary="Latency peaks at noon."
      data={DATA}
      xKey="hour"
      series={SERIES}
      categoryLabel="Hour"
      width={400}
    />
  );
}

describe("LineChart", () => {
  it("hides a series and clears aria-pressed when its legend button is pressed", async () => {
    const user = userEvent.setup();
    const { container } = render(chart());
    const button = screen.getByRole("button", { name: "Slow requests" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelectorAll(".recharts-line")).toHaveLength(2);

    await user.click(button);

    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(container.querySelectorAll(".recharts-line")).toHaveLength(1);
  });

  it("brings the series back when the legend button is pressed again", async () => {
    const user = userEvent.setup();
    const { container } = render(chart());
    const button = screen.getByRole("button", { name: "Median" });

    await user.click(button);
    await user.click(button);

    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelectorAll(".recharts-line")).toHaveLength(2);
  });

  it("keeps a hidden series in the data table", async () => {
    const user = userEvent.setup();
    render(chart());
    await user.click(screen.getByRole("button", { name: "Slow requests" }));

    const table = screen.getByRole("table", { name: "API latency" });
    expect(within(table).getByRole("cell", { name: "1,188" })).toBeInTheDocument();
  });

  it("lists every value in the data table with its category", () => {
    render(chart());

    const table = screen.getByRole("table", { name: "API latency" });
    const noon = within(table).getByRole("row", { name: /12:00/ });
    expect(
      within(noon)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["64", "1,188"]);
    expect(within(table).getByRole("columnheader", { name: "Hour" })).toBeInTheDocument();
  });

  it("names the figure by its title and describes it with the description and summary", () => {
    render(chart());

    const figure = screen.getByRole("figure", { name: "API latency" });
    expect(figure).toHaveAccessibleDescription("Milliseconds Latency peaks at noon.");
  });

  it("formats values with the supplied formatter and locale", () => {
    render(
      <LineChart
        title="Revenue"
        summary="Revenue grew."
        data={[{ month: "Jan", revenue: 1234.5 }]}
        xKey="month"
        series={[{ key: "revenue", label: "Revenue" }]}
        locale="de-DE"
        width={300}
      />,
    );

    expect(screen.getByRole("cell", { name: "1.234,5" })).toBeInTheDocument();
  });
});
