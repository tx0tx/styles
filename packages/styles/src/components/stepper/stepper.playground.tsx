import { Step, Stepper, type StepperProps } from "./stepper.tsx";

export function Playground(props: StepperProps) {
  return (
    <Stepper {...props}>
      <Step label="Cart" />
      <Step label="Shipping" />
      <Step label="Payment" />
      <Step label="Review" />
    </Stepper>
  );
}
