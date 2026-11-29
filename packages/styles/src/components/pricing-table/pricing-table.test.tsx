import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PricingPlan, PricingTable } from "./pricing-table.tsx";

function Plans(props: Partial<Parameters<typeof PricingTable>[0]>) {
  return (
    <PricingTable billingToggle {...props}>
      <PricingPlan name="Team" price="$29" yearlyPrice="$279" />
    </PricingTable>
  );
}

function pressed(name: string) {
  return screen.getByRole("button", { name }).getAttribute("aria-pressed");
}

function billingOf(element: HTMLElement) {
  return element.closest("[data-billing]")?.getAttribute("data-billing");
}

describe("PricingTable billing toggle", () => {
  it("starts on monthly", () => {
    render(<Plans />);
    expect(pressed("Monthly")).toBe("true");
    expect(pressed("Yearly")).toBe("false");
  });

  it("switches the body to yearly when Yearly is pressed", async () => {
    const { container } = render(<Plans />);
    await userEvent.click(screen.getByRole("button", { name: "Yearly" }));
    expect(pressed("Yearly")).toBe("true");
    expect(container.querySelector("[data-period]")?.getAttribute("data-period")).toBe("yearly");
  });

  it("keeps the period when the pressed option is pressed again", async () => {
    render(<Plans defaultPeriod="yearly" />);
    await userEvent.click(screen.getByRole("button", { name: "Yearly" }));
    expect(pressed("Yearly")).toBe("true");
  });

  it("reports the chosen period", async () => {
    const onPeriodChange = vi.fn();
    render(<Plans onPeriodChange={onPeriodChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Yearly" }));
    expect(onPeriodChange).toHaveBeenCalledExactlyOnceWith("yearly");
  });

  it("follows the controlled period", async () => {
    render(<Plans period="monthly" />);
    await userEvent.click(screen.getByRole("button", { name: "Yearly" }));
    expect(pressed("Monthly")).toBe("true");
  });

  it("renders both prices for the stylesheet to choose between", () => {
    render(<Plans />);
    expect(billingOf(screen.getByText("$29"))).toBe("monthly");
    expect(billingOf(screen.getByText("$279"))).toBe("yearly");
  });

  it("names the toggle group", () => {
    render(<Plans toggleLabel="Billing frequency" />);
    expect(screen.getByRole("group", { name: "Billing frequency" })).toBeTruthy();
  });

  it("marks excluded features for screen readers", () => {
    render(
      <PricingTable>
        <PricingPlan
          name="Free"
          price="$0"
          features={[{ label: "SSO", included: false }, { label: "Projects" }]}
        />
      </PricingTable>,
    );
    expect(screen.getByText("SSO").parentElement?.textContent).toContain("Not included:");
    expect(screen.getByText("Projects").parentElement?.textContent).toContain("Included:");
  });
});
