"use client";

import {
  Alert,
  AlertTitle,
  Button,
  Field,
  FieldError,
  FieldHint,
  FieldLabel,
  Form,
  FormErrorSummary,
  Input,
  NumberInput,
  Select,
  Textarea,
} from "@jplimack/styles";
import { type FormEvent, useState } from "react";

const LABELS = { name: "Project name", region: "Region", seats: "Seats" };
const REGIONS = [
  { value: "eu-west", label: "Europe (Ireland)" },
  { value: "us-east", label: "US East (Virginia)" },
];
const MAX_SEATS = 500;

interface Values {
  name: string;
  region: string | null;
  seats: number | null;
}

function validate(values: Values): Record<string, string> {
  const errors: Record<string, string> = {};
  if (values.name.trim() === "") errors.name = "Enter a project name.";
  if (!values.region) errors.region = "Choose a region.";
  if (values.seats === null || values.seats < 1 || values.seats > MAX_SEATS) {
    errors.seats = `Enter a number from 1 to ${MAX_SEATS}.`;
  }
  return errors;
}

export function DataEntryForm() {
  const [values, setValues] = useState<Values>({ name: "", region: null, seats: 5 });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [created, setCreated] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = validate(values);
    setErrors(next);
    setCreated(Object.keys(next).length === 0);
  };

  return (
    <Form noValidate errors={errors} onSubmit={submit} style={{ maxWidth: "26rem" }}>
      {created ? (
        <Alert tone="success">
          <AlertTitle>Project created</AlertTitle>
        </Alert>
      ) : null}
      <FormErrorSummary labels={LABELS} />
      <Field name="name" required>
        {(control) => (
          <>
            <FieldLabel>Project name</FieldLabel>
            <Input
              {...control}
              value={values.name}
              onChange={(event) => setValues({ ...values, name: event.target.value })}
            />
            <FieldError />
          </>
        )}
      </Field>
      <Field name="region" required>
        {(control) => (
          <>
            <FieldLabel>Region</FieldLabel>
            <Select
              {...control}
              items={REGIONS}
              placeholder="Choose a region"
              value={values.region}
              onValueChange={(region) => setValues({ ...values, region })}
            />
            <FieldHint>Pick the region closest to your users.</FieldHint>
            <FieldError />
          </>
        )}
      </Field>
      <Field name="seats" required>
        <FieldLabel>Seats</FieldLabel>
        <NumberInput
          min={1}
          max={MAX_SEATS}
          value={values.seats}
          onValueChange={(seats) => setValues({ ...values, seats })}
        />
        <FieldError />
      </Field>
      <Field optional>
        <FieldLabel>Notes</FieldLabel>
        <Textarea placeholder="Anything the reviewer should know?" />
      </Field>
      <Button type="submit">Create project</Button>
    </Form>
  );
}
