import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Sparkline } from "./sparkline.tsx";

describe("Sparkline", () => {
  it("describes a rising trend in its accessible name", () => {
    render(<Sparkline label="Daily signups" data={[12, 20, 48]} />);

    expect(
      screen.getByRole("img", { name: "Daily signups, up from 12 to 48" }),
    ).toBeInTheDocument();
  });

  it("describes a falling trend", () => {
    render(<Sparkline label="Latency" data={[200, 150, 120]} />);

    expect(screen.getByRole("img", { name: "Latency, down from 200 to 120" })).toBeInTheDocument();
  });

  it("describes a flat series", () => {
    render(<Sparkline label="Incidents" data={[5, 5, 5]} />);

    expect(screen.getByRole("img", { name: "Incidents, flat at 5" })).toBeInTheDocument();
  });

  it("lets the caller reword the description", () => {
    render(
      <Sparkline
        label="Inscriptions"
        data={[1, 3]}
        describe={(label, trend) => `${label} : ${trend.direction === "up" ? "hausse" : "baisse"}`}
      />,
    );

    expect(screen.getByRole("img", { name: "Inscriptions : hausse" })).toBeInTheDocument();
  });

  it("formats numbers in the name with the locale", () => {
    render(<Sparkline label="Visites" data={[1000, 2500]} locale="de-DE" />);

    expect(
      screen.getByRole("img", { name: "Visites, up from 1.000 to 2.500" }),
    ).toBeInTheDocument();
  });

  it("draws a bar per value in the bar variant", () => {
    const { container } = render(<Sparkline label="Orders" data={[1, 2, 3, 4]} variant="bar" />);

    expect(container.querySelectorAll(".jp-sparkline__bar")).toHaveLength(4);
  });

  it("renders without throwing for an empty series", () => {
    render(<Sparkline label="Nothing yet" data={[]} />);

    expect(screen.getByRole("img", { name: "Nothing yet, flat at 0" })).toBeInTheDocument();
  });
});
