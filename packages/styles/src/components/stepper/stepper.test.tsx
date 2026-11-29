import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Step, Stepper, type StepperProps } from "./stepper.tsx";

function Fixture(props: StepperProps) {
  return (
    <Stepper aria-label="Checkout" {...props}>
      <Step label="Cart" />
      <Step label="Shipping" />
      <Step label="Payment" />
      <Step label="Review" />
    </Stepper>
  );
}

const statusOf = (name: string) => screen.getByText(name).closest("li")?.dataset.status;

describe("Stepper states", () => {
  it("derives complete, current and upcoming from the current index", () => {
    render(<Fixture current={2} />);
    expect(["Cart", "Shipping", "Payment", "Review"].map(statusOf)).toEqual([
      "complete",
      "complete",
      "current",
      "upcoming",
    ]);
  });

  it("starts at the first step by default", () => {
    render(<Fixture />);
    expect(statusOf("Cart")).toBe("current");
    expect(statusOf("Shipping")).toBe("upcoming");
  });

  it("marks only the current step with aria-current=step", () => {
    render(<Fixture current={1} />);
    const items = screen.getAllByRole("listitem");
    expect(items.map((item) => item.getAttribute("aria-current"))).toEqual([
      null,
      "step",
      null,
      null,
    ]);
  });

  it("lets error override the position-derived state and announces it", () => {
    render(
      <Stepper current={2} errorLabel="Problème">
        <Step label="Details" />
        <Step label="Documents" error />
        <Step label="Review" />
      </Stepper>,
    );
    expect(statusOf("Documents")).toBe("error");
    expect(screen.getByText("Problème")).toBeInTheDocument();
  });

  it("announces completed steps as text", () => {
    render(<Fixture current={1} completeLabel="Terminé" />);
    expect(screen.getAllByText("Terminé")).toHaveLength(1);
  });

  it("is an ordered list and reflects the orientation", () => {
    render(<Fixture orientation="vertical" />);
    expect(screen.getByRole("list", { name: "Checkout" })).toHaveAttribute(
      "data-orientation",
      "vertical",
    );
  });
});

describe("Stepper clickable completed steps", () => {
  it("has no buttons unless clickableCompleted is set", () => {
    render(<Fixture current={2} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("makes only completed steps buttons and reports the chosen index", async () => {
    const onCurrentChange = vi.fn();
    render(<Fixture current={2} clickableCompleted onCurrentChange={onCurrentChange} />);
    expect(screen.getAllByRole("button")).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: /Cart/ }));
    expect(onCurrentChange).toHaveBeenCalledWith(0);
  });

  it("goes back to the chosen step when uncontrolled", async () => {
    render(<Fixture defaultCurrent={3} clickableCompleted />);
    await userEvent.click(screen.getByRole("button", { name: /Shipping/ }));
    expect(statusOf("Shipping")).toBe("current");
    expect(statusOf("Payment")).toBe("upcoming");
  });
});
