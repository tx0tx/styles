import { useState } from "react";
import { Step, Stepper } from "./stepper.tsx";

export function Horizontal() {
  return (
    <Stepper current={1} aria-label="Checkout progress">
      <Step label="Cart" />
      <Step label="Shipping" />
      <Step label="Payment" />
      <Step label="Review" />
    </Stepper>
  );
}

export function VerticalWithDescriptions() {
  return (
    <Stepper current={2} orientation="vertical" aria-label="Onboarding">
      <Step label="Create account" description="Email and password" />
      <Step label="Verify email" description="Enter the code we sent you" />
      <Step label="Connect data source" description="Choose a warehouse to import from" />
      <Step label="Invite your team" description="Optional" />
    </Stepper>
  );
}

export function WithError() {
  return (
    <Stepper current={2} aria-label="Application">
      <Step label="Details" />
      <Step label="Documents" error description="One file is missing" />
      <Step label="Review" />
    </Stepper>
  );
}

export function ClickableCompleted() {
  const [current, setCurrent] = useState(2);
  return (
    <Stepper current={current} onCurrentChange={setCurrent} clickableCompleted aria-label="Booking">
      <Step label="Dates" />
      <Step label="Guests" />
      <Step label="Payment" />
      <Step label="Confirmation" />
    </Stepper>
  );
}
