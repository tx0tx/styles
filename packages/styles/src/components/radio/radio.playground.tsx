import { Radio, RadioGroup, type RadioGroupProps } from "./radio.tsx";

export function Playground(props: RadioGroupProps) {
  return (
    <RadioGroup {...props}>
      <Radio value="monthly">Monthly</Radio>
      <Radio value="yearly">Yearly</Radio>
    </RadioGroup>
  );
}
