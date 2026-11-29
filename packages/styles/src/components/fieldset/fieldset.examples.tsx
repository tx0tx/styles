import { Field, FieldLabel } from "../field/field.tsx";
import { Input } from "../input/input.tsx";
import { Fieldset, FieldsetLegend } from "./fieldset.tsx";

const stack = { display: "grid", gap: "1rem", maxWidth: "22rem" } as const;

export function Address() {
  return (
    <Fieldset style={stack}>
      <FieldsetLegend>Shipping address</FieldsetLegend>
      <Field>
        {(control) => (
          <>
            <FieldLabel>Street</FieldLabel>
            <Input autoComplete="address-line1" {...control} />
          </>
        )}
      </Field>
      <Field>
        {(control) => (
          <>
            <FieldLabel>City</FieldLabel>
            <Input autoComplete="address-level2" {...control} />
          </>
        )}
      </Field>
    </Fieldset>
  );
}

export function Boxed() {
  return (
    <Fieldset variant="boxed" style={{ maxWidth: "22rem" }}>
      <FieldsetLegend>Billing contact</FieldsetLegend>
      <Field>
        {(control) => (
          <>
            <FieldLabel>Name</FieldLabel>
            <Input autoComplete="name" {...control} />
          </>
        )}
      </Field>
    </Fieldset>
  );
}

export function HiddenLegend() {
  return (
    <Fieldset style={{ maxWidth: "22rem" }}>
      <FieldsetLegend visuallyHidden>Search filters</FieldsetLegend>
      <Field>
        {(control) => (
          <>
            <FieldLabel>Keyword</FieldLabel>
            <Input type="search" {...control} />
          </>
        )}
      </Field>
    </Fieldset>
  );
}

export function Disabled() {
  return (
    <Fieldset disabled variant="boxed" style={{ maxWidth: "22rem" }}>
      <FieldsetLegend>Locked while the invoice is paid</FieldsetLegend>
      <Field>
        {(control) => (
          <>
            <FieldLabel>PO number</FieldLabel>
            <Input defaultValue="PO-48213" {...control} />
          </>
        )}
      </Field>
    </Fieldset>
  );
}
