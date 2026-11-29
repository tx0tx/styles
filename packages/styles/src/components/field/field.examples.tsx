import { Input } from "../input/input.tsx";
import { NumberInput } from "../number-input/number-input.tsx";
import { Select } from "../select/select.tsx";
import { Slider } from "../slider/slider.tsx";
import { Textarea } from "../textarea/textarea.tsx";
import { Field, FieldError, FieldHint, FieldLabel } from "./field.tsx";

const stack = { display: "grid", gap: "1.25rem", maxWidth: "22rem" } as const;

/**
 * Input and Select are plain controls that know nothing about Field. Pass Field a function and
 * spread the argument onto them: it carries `id`, `aria-describedby`, `invalid`, `disabled`
 * and `required`.
 */
export function WithInput() {
  return (
    <Field required>
      {(control) => (
        <>
          <FieldLabel>Work email</FieldLabel>
          <Input type="email" autoComplete="email" placeholder="you@company.com" {...control} />
          <FieldHint>We send the invoice here.</FieldHint>
        </>
      )}
    </Field>
  );
}

export function WithError() {
  return (
    <Field invalid>
      {(control) => (
        <>
          <FieldLabel>Username</FieldLabel>
          <Input defaultValue="jp limack" {...control} />
          <FieldHint>Letters, numbers and dashes.</FieldHint>
          <FieldError>Usernames can't contain spaces.</FieldError>
        </>
      )}
    </Field>
  );
}

export function WithSelect() {
  return (
    <Field>
      {(control) => (
        <>
          <FieldLabel>Region</FieldLabel>
          <Select
            {...control}
            placeholder="Choose a region"
            items={[
              { value: "eu-west", label: "Europe (Ireland)" },
              { value: "us-east", label: "US East (Virginia)" },
              { value: "ap-south", label: "Asia Pacific (Mumbai)" },
            ]}
          />
          <FieldHint>Pick the region closest to your users.</FieldHint>
        </>
      )}
    </Field>
  );
}

/** Controls from this library read the Field themselves, so they need no spreading. */
export function WithLibraryControls() {
  return (
    <div style={stack}>
      <Field optional>
        <FieldLabel>Notes for the reviewer</FieldLabel>
        <Textarea placeholder="Anything we should know?" />
      </Field>
      <Field required>
        <FieldLabel>Seats</FieldLabel>
        <NumberInput defaultValue={5} min={1} max={500} />
        <FieldHint>Between 1 and 500.</FieldHint>
      </Field>
      <Field>
        <FieldLabel>Volume</FieldLabel>
        <Slider defaultValue={40} />
      </Field>
    </div>
  );
}

export function Disabled() {
  return (
    <Field disabled>
      {(control) => (
        <>
          <FieldLabel>Plan</FieldLabel>
          <Input defaultValue="Enterprise" {...control} />
          <FieldHint>Contact sales to change your plan.</FieldHint>
        </>
      )}
    </Field>
  );
}
