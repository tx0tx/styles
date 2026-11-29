import { useState } from "react";
import { Button } from "../button/button.tsx";
import { Field, FieldError, FieldHint, FieldLabel } from "../field/field.tsx";
import { Input } from "../input/input.tsx";
import { Form, FormErrorSummary } from "./form.tsx";

const labels = { email: "Email", password: "Password" };

export function ValidateOnSubmit() {
  const [errors, setErrors] = useState<Record<string, string>>({});

  return (
    <Form
      noValidate
      errors={errors}
      style={{ maxWidth: "22rem" }}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const next: Record<string, string> = {};
        if (!String(data.get("email")).includes("@")) next.email = "Enter a valid email address.";
        if (String(data.get("password")).length < 8) next.password = "Use at least 8 characters.";
        setErrors(next);
      }}
    >
      <FormErrorSummary labels={labels} />
      <Field name="email" required>
        {(control) => (
          <>
            <FieldLabel>Email</FieldLabel>
            <Input name="email" type="email" autoComplete="email" {...control} />
            <FieldError />
          </>
        )}
      </Field>
      <Field name="password" required>
        {(control) => (
          <>
            <FieldLabel>Password</FieldLabel>
            <Input name="password" type="password" autoComplete="new-password" {...control} />
            <FieldHint>At least 8 characters.</FieldHint>
            <FieldError />
          </>
        )}
      </Field>
      <Button type="submit">Create account</Button>
    </Form>
  );
}

export function ServerErrors() {
  return (
    <Form
      errors={{
        email: "That email already has an account.",
        password: "Use at least 8 characters.",
      }}
      style={{ maxWidth: "22rem" }}
    >
      <FormErrorSummary title="We couldn't create your account" labels={labels} />
      <Field name="email">
        {(control) => (
          <>
            <FieldLabel>Email</FieldLabel>
            <Input type="email" defaultValue="sam@example.com" {...control} />
            <FieldError />
          </>
        )}
      </Field>
      <Field name="password">
        {(control) => (
          <>
            <FieldLabel>Password</FieldLabel>
            <Input type="password" defaultValue="short" {...control} />
            <FieldError />
          </>
        )}
      </Field>
      <Button type="submit">Create account</Button>
    </Form>
  );
}

export function Valid() {
  return (
    <Form style={{ maxWidth: "22rem" }}>
      <Field name="team">
        {(control) => (
          <>
            <FieldLabel>Team name</FieldLabel>
            <Input defaultValue="Platform" {...control} />
            <FieldError />
          </>
        )}
      </Field>
      <Button type="submit">Save</Button>
    </Form>
  );
}
