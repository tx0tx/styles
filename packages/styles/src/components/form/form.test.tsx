import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Field, FieldError, FieldLabel } from "../field/field.tsx";
import { Input } from "../input/input.tsx";
import { Radio, RadioGroup } from "../radio/radio.tsx";
import { Form, FormErrorSummary } from "./form.tsx";

describe("Form", () => {
  it("shows the error for a named Field and marks its control invalid", () => {
    render(
      <Form errors={{ email: "Enter a valid email." }}>
        <Field name="email">
          {(control) => (
            <>
              <FieldLabel>Email</FieldLabel>
              <Input {...control} />
              <FieldError />
            </>
          )}
        </Field>
      </Form>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Enter a valid email.");
  });

  it("moves focus to the invalid control when its summary link is clicked", async () => {
    render(
      <Form errors={{ email: "Enter a valid email." }}>
        <FormErrorSummary labels={{ email: "Email" }} />
        <Field name="email">
          {(control) => (
            <>
              <FieldLabel>Email</FieldLabel>
              <Input {...control} />
            </>
          )}
        </Field>
      </Form>,
    );
    await userEvent.click(screen.getByRole("link", { name: "Email: Enter a valid email." }));
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus();
  });

  it("moves focus into a group when its summary link is clicked", async () => {
    render(
      <Form errors={{ plan: "Choose a plan." }}>
        <FormErrorSummary labels={{ plan: "Plan" }} />
        <Field name="plan">
          <FieldLabel>Plan</FieldLabel>
          <RadioGroup>
            <Radio value="free">Free</Radio>
            <Radio value="pro">Pro</Radio>
          </RadioGroup>
        </Field>
      </Form>,
    );
    await userEvent.click(screen.getByRole("link", { name: "Plan: Choose a plan." }));
    expect(screen.getAllByRole("radio")[0]).toHaveFocus();
  });

  it("renders no summary when there are no errors", () => {
    render(
      <Form>
        <FormErrorSummary />
      </Form>,
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
