import { useState } from "react";
import { Field, FieldError, FieldHint } from "../field/field.tsx";
import { Checkbox, CheckboxGroup } from "./checkbox.tsx";

const stack = { display: "grid", gap: "0.75rem", maxWidth: "22rem" } as const;

export function Basic() {
  return (
    <div style={stack}>
      <Checkbox defaultChecked>Email me product updates</Checkbox>
      <Checkbox>Share anonymous usage data</Checkbox>
      <Checkbox disabled>Billing notices (always on)</Checkbox>
    </div>
  );
}

export function ParentWithIndeterminate() {
  const modules = ["billing", "reports", "settings"];
  const [granted, setGranted] = useState(["reports"]);

  return (
    <CheckboxGroup value={granted} onValueChange={setGranted} allValues={modules}>
      <Checkbox parent>All modules</Checkbox>
      <Checkbox value="billing">Billing</Checkbox>
      <Checkbox value="reports">Reports</Checkbox>
      <Checkbox value="settings">Settings</Checkbox>
    </CheckboxGroup>
  );
}

export function Sizes() {
  return (
    <div style={stack}>
      <Checkbox size="sm" defaultChecked>
        Small
      </Checkbox>
      <Checkbox size="md" defaultChecked>
        Medium
      </Checkbox>
      <Checkbox size="lg" defaultChecked>
        Large
      </Checkbox>
    </div>
  );
}

export function HorizontalGroup() {
  return (
    <CheckboxGroup
      orientation="horizontal"
      aria-label="Notification channels"
      defaultValue={["email"]}
    >
      <Checkbox value="email">Email</Checkbox>
      <Checkbox value="sms">SMS</Checkbox>
      <Checkbox value="push">Push</Checkbox>
    </CheckboxGroup>
  );
}

export function InField() {
  return (
    <Field invalid>
      <Checkbox required>I accept the terms of service</Checkbox>
      <FieldHint>You can read them on our legal page.</FieldHint>
      <FieldError>You must accept the terms to continue.</FieldError>
    </Field>
  );
}
