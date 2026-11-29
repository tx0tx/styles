import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Gauge } from "./gauge.tsx";

const ZONES = [
  { upTo: 60, tone: "success", label: "Healthy" },
  { upTo: 85, tone: "warning", label: "Busy" },
  { upTo: 100, tone: "danger", label: "Saturated" },
] as const;

describe("Gauge", () => {
  it("exposes meter semantics with the range and value", () => {
    render(<Gauge label="CPU usage" value={42} min={0} max={100} />);

    const meter = screen.getByRole("meter", { name: "CPU usage" });
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
    expect(meter).toHaveAttribute("aria-valuenow", "42");
    expect(meter).toHaveAttribute("aria-valuetext", "42");
  });

  it("announces the status of the zone that holds the value", () => {
    render(<Gauge label="CPU usage" value={70} thresholds={ZONES} formatValue={(n) => `${n}%`} />);

    const meter = screen.getByRole("meter", { name: "CPU usage" });
    expect(meter).toHaveAttribute("aria-valuetext", "70%, Busy");
    expect(meter).toHaveAttribute("data-tone", "warning");
  });

  it("uses the last zone for a value above every threshold", () => {
    render(<Gauge label="CPU usage" value={120} thresholds={ZONES} />);

    expect(screen.getByRole("meter")).toHaveAttribute("data-tone", "danger");
  });

  it("keeps the announced value as given when it is outside the range", () => {
    render(<Gauge label="Score" value={-5} min={0} max={10} />);

    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "-5");
  });
});
