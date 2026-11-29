"use client";

import type { ReactNode } from "react";
import { Button } from "../button/button.tsx";
import { Field, FieldError, FieldLabel } from "../field/field.tsx";
import { Input } from "../input/input.tsx";
import { VisuallyHidden } from "../visually-hidden/visually-hidden.tsx";

export type SubscribeStatus = "idle" | "success" | "error";

export interface NewsletterFieldsProps {
  name: string;
  label: string;
  placeholder: string;
  submitLabel: string;
  showLabel: boolean;
  success: ReactNode;
  error: ReactNode;
  status: SubscribeStatus;
  pending?: boolean;
}

/**
 * The email field, submit button and result messages, shared by the plain and client forms.
 * It is a client module because Field passes its wiring to a render-prop child, and a function
 * cannot be handed from a Server Component to Field.
 */
export function NewsletterFields({
  name,
  label,
  placeholder,
  submitLabel,
  showLabel,
  success,
  error,
  status,
  pending = false,
}: NewsletterFieldsProps) {
  return (
    <>
      <div className="jp-newsletter__row">
        <Field invalid={status === "error"} className="jp-newsletter__field">
          {(control) => (
            <>
              <FieldLabel>
                {showLabel ? label : <VisuallyHidden>{label}</VisuallyHidden>}
              </FieldLabel>
              <Input
                id={control.id}
                aria-describedby={control["aria-describedby"]}
                invalid={control.invalid}
                name={name}
                type="email"
                autoComplete="email"
                placeholder={placeholder}
                required
                size="lg"
              />
              <FieldError role="alert">{error}</FieldError>
            </>
          )}
        </Field>
        <Button type="submit" size="lg" loading={pending} className="jp-newsletter__submit">
          {submitLabel}
        </Button>
      </div>
      <div className="jp-newsletter__message" aria-live="polite">
        {status === "success" ? <p className="jp-newsletter__success">{success}</p> : null}
      </div>
    </>
  );
}
