import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FunnelChart } from "./funnel-chart.tsx";

const DATA = [
  { name: "Visited", value: 1000 },
  { name: "Trial", value: 400 },
  { name: "Subscribed", value: 100 },
];

describe("FunnelChart", () => {
  it("labels each stage with its conversion from the first stage", () => {
    const { container } = render(
      <FunnelChart title="Funnel" summary="Most drop." data={DATA} width={400} />,
    );

    const labels = [...container.querySelectorAll(".recharts-label-list text")].map(
      (label) => label.textContent,
    );
    expect(labels).toEqual(["Visited: 1,000 (100%)", "Trial: 400 (40%)", "Subscribed: 100 (10%)"]);
  });

  it("gives conversion from the previous stage in the data table", () => {
    render(<FunnelChart title="Funnel" summary="Most drop." data={DATA} width={400} />);

    const row = within(screen.getByRole("table", { name: "Funnel" })).getByRole("row", {
      name: /Subscribed/,
    });
    expect(
      within(row)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["100", "10%", "25%"]);
  });
});
