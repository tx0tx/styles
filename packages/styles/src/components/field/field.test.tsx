import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Input } from "../input/input.tsx";
import { Select } from "../select/select.tsx";
import { Slider } from "../slider/slider.tsx";
import { Textarea } from "../textarea/textarea.tsx";
import { Field, FieldError, FieldHint, FieldLabel } from "./field.tsx";

describe("Field", () => {
  it("focuses the control when its label is clicked", async () => {
    render(
      <Field>
        {(control) => (
          <>
            <FieldLabel>Email</FieldLabel>
            <Input {...control} />
          </>
        )}
      </Field>,
    );
    await userEvent.click(screen.getByText("Email"));
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus();
  });

  it("announces the hint and the error through aria-describedby", () => {
    render(
      <Field invalid>
        {(control) => (
          <>
            <FieldLabel>Username</FieldLabel>
            <Input {...control} />
            <FieldHint>Letters only.</FieldHint>
            <FieldError>Already taken.</FieldError>
          </>
        )}
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Username" });
    expect(input).toHaveAccessibleDescription("Letters only. Already taken.");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("drops the error from the description when the field becomes valid", () => {
    const view = (invalid: boolean) => (
      <Field invalid={invalid}>
        {(control) => (
          <>
            <FieldLabel>Username</FieldLabel>
            <Input {...control} />
            <FieldError>Already taken.</FieldError>
          </>
        )}
      </Field>
    );
    const { rerender } = render(view(true));
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Already taken.");

    rerender(view(false));
    expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-describedby");
    expect(screen.queryByText("Already taken.")).not.toBeInTheDocument();
  });

  it("wires a Select trigger through the render-prop argument", () => {
    render(
      <Field invalid>
        {(control) => (
          <>
            <FieldLabel>Region</FieldLabel>
            <Select {...control} items={[{ value: "eu", label: "Europe" }]} />
            <FieldError>Pick a region.</FieldError>
          </>
        )}
      </Field>,
    );
    const trigger = screen.getByRole("combobox", { name: "Region" });
    expect(trigger).toHaveAccessibleDescription("Pick a region.");
    expect(trigger).toHaveAttribute("aria-invalid", "true");
  });

  it("wires library controls without any spreading", async () => {
    render(
      <Field required optional>
        <FieldLabel>Notes</FieldLabel>
        <Textarea />
        <FieldHint>Visible to reviewers.</FieldHint>
      </Field>,
    );
    await userEvent.click(screen.getByText("Notes"));
    const textarea = screen.getByRole("textbox", { name: /Notes/ });
    expect(textarea).toHaveFocus();
    expect(textarea).toBeRequired();
    expect(textarea).toHaveAccessibleDescription("Visible to reviewers.");
  });

  it("shows the optional text only when the field is not required", () => {
    render(
      <Field optional>
        <FieldLabel optionalLabel="(facultatif)">Nom</FieldLabel>
        <Textarea />
      </Field>,
    );
    expect(screen.getByText("(facultatif)")).toBeInTheDocument();
  });

  it("names a slider through aria-labelledby", () => {
    render(
      <Field>
        <FieldLabel>Volume</FieldLabel>
        <Slider defaultValue={30} />
      </Field>,
    );
    expect(screen.getByRole("slider", { name: "Volume" })).toBeInTheDocument();
  });
});
