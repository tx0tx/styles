import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Treemap } from "./treemap.tsx";

const DATA = [
  {
    name: "Compute",
    children: [
      { name: "Nodes", value: 60 },
      { name: "Batch", value: 20 },
    ],
  },
  { name: "Storage", children: [{ name: "Objects", value: 20 }] },
];

describe("Treemap", () => {
  it("draws one tile per item and drops a group's tiles when it is toggled off", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Treemap title="Spend" summary="Compute leads." data={DATA} width={400} />,
    );
    expect(container.querySelectorAll(".jp-treemap__tile")).toHaveLength(3);

    await user.click(screen.getByRole("button", { name: "Compute" }));

    expect(container.querySelectorAll(".jp-treemap__tile")).toHaveLength(1);
  });

  it("lists group, item, value and share in the data table", () => {
    render(<Treemap title="Spend" summary="Compute leads." data={DATA} width={400} />);

    const row = within(screen.getByRole("table", { name: "Spend" })).getByRole("row", {
      name: /Nodes/,
    });
    expect(
      within(row)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["Nodes", "60", "60%"]);
  });
});
