import { Field, FieldError, FieldLabel } from "../field/field.tsx";
import { Fieldset, FieldsetLegend } from "../fieldset/fieldset.tsx";
import { Radio, RadioGroup } from "./radio.tsx";

export function Basic() {
  return (
    <Fieldset>
      <FieldsetLegend>Storage type</FieldsetLegend>
      <RadioGroup defaultValue="ssd" name="storage">
        <Radio value="ssd">SSD (fast, recommended)</Radio>
        <Radio value="hdd">HDD (cheap, slower)</Radio>
        <Radio value="archive" disabled>
          Archive (unavailable in this region)
        </Radio>
      </RadioGroup>
    </Fieldset>
  );
}

export function Horizontal() {
  return (
    <RadioGroup orientation="horizontal" defaultValue="monthly" aria-label="Billing period">
      <Radio value="monthly">Monthly</Radio>
      <Radio value="yearly">Yearly</Radio>
    </RadioGroup>
  );
}

export function Sizes() {
  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <RadioGroup size="sm" defaultValue="a" aria-label="Small options">
        <Radio value="a">Small A</Radio>
        <Radio value="b">Small B</Radio>
      </RadioGroup>
      <RadioGroup size="lg" defaultValue="a" aria-label="Large options">
        <Radio value="a">Large A</Radio>
        <Radio value="b">Large B</Radio>
      </RadioGroup>
    </div>
  );
}

export function InField() {
  return (
    <Field invalid>
      <FieldLabel>Deployment target</FieldLabel>
      <RadioGroup required>
        <Radio value="staging">Staging</Radio>
        <Radio value="production">Production</Radio>
      </RadioGroup>
      <FieldError>Choose where to deploy.</FieldError>
    </Field>
  );
}
