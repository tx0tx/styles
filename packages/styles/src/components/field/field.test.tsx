import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Input } from "../input/input.tsx";
import { Select } from "../select/select.tsx";
import { Slider } from "../slider/slider.tsx";
import { Textarea } from "../textarea/textarea.tsx";
import { WithError, WithLibraryControls } from "./field.examples.tsx";
import { Field, FieldError, FieldHint, FieldLabel } from "./field.tsx";

function parseServerHtml(element: React.ReactElement): Document {
  return new DOMParser().parseFromString(renderToString(element), "text/html");
}

function Username({ invalid }: { invalid: boolean }) {
  return (
    <Field invalid={invalid}>
      {(control) => (
        <>
          <FieldLabel>Username</FieldLabel>
          <Input {...control} />
          <FieldHint>Letters only.</FieldHint>
          <FieldError>Already taken.</FieldError>
        </>
      )}
    </Field>
  );
}

async function hydrateServerHtml(
  element: React.ReactElement,
  onRecoverableError: (error: unknown) => void,
): Promise<() => void> {
  const doc = parseServerHtml(<Username invalid />);
  const container = document.createElement("div");
  document.body.append(container);
  container.append(...Array.from(doc.body.childNodes));
  let root: Root | undefined;
  await act(async () => {
    root = hydrateRoot(container, element, { onRecoverableError });
  });
  return () => {
    act(() => {
      root?.unmount();
    });
    container.remove();
  };
}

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

  it("links the hint and the error in the server-rendered HTML", () => {
    const doc = parseServerHtml(<WithError />);
    const input = doc.querySelector("input");
    expect(input?.getAttribute("aria-describedby")).toBe(`${input?.id}-hint ${input?.id}-error`);
    expect(doc.getElementById(`${input?.id}-hint`)).not.toBeNull();
    expect(doc.getElementById(`${input?.id}-error`)).not.toBeNull();
  });

  it("links the hint of a library control on the server", () => {
    const doc = parseServerHtml(<WithLibraryControls />);
    const hint = Array.from(doc.querySelectorAll("p")).find(
      (p) => p.textContent === "Between 1 and 500.",
    );
    const control = doc.getElementById(hint?.id.replace(/-hint$/, "") ?? "");
    expect(control?.getAttribute("aria-describedby")).toBe(hint?.id);
  });

  it("omits aria-describedby on the server when there is nothing to describe", () => {
    const noHint = parseServerHtml(
      <Field>
        {(control) => (
          <>
            <FieldLabel>Username</FieldLabel>
            <Input {...control} />
          </>
        )}
      </Field>,
    );
    const validError = parseServerHtml(
      <Field>
        {(control) => (
          <>
            <FieldLabel>Username</FieldLabel>
            <Input {...control} />
            <FieldError>Already taken.</FieldError>
          </>
        )}
      </Field>,
    );
    expect(noHint.querySelector("input")?.hasAttribute("aria-describedby")).toBe(false);
    expect(validError.querySelector("input")?.hasAttribute("aria-describedby")).toBe(false);
  });

  it("hydrates the server HTML without a mismatch", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const onRecoverableError = vi.fn();
    const cleanMatch = await hydrateServerHtml(<Username invalid />, onRecoverableError);
    expect(consoleError).not.toHaveBeenCalled();
    expect(onRecoverableError).not.toHaveBeenCalled();
    cleanMatch();

    consoleError.mockClear();
    onRecoverableError.mockClear();
    const mismatch = await hydrateServerHtml(<Username invalid={false} />, onRecoverableError);
    expect(consoleError.mock.calls.length + onRecoverableError.mock.calls.length).toBeGreaterThan(
      0,
    );
    mismatch();
    consoleError.mockRestore();
  });

  it("still links a hint rendered by a custom component after mounting", () => {
    function Hint() {
      return <FieldHint>Letters only.</FieldHint>;
    }
    render(
      <Field>
        {(control) => (
          <>
            <FieldLabel>Username</FieldLabel>
            <Input {...control} />
            <Hint />
          </>
        )}
      </Field>,
    );
    expect(screen.getByRole("textbox", { name: "Username" })).toHaveAccessibleDescription(
      "Letters only.",
    );
  });
});
