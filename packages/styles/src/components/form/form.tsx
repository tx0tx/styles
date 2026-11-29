"use client";

import {
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  type MouseEvent,
  useContext,
  useId,
  useMemo,
} from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

const NO_ERRORS: Readonly<Record<string, string>> = {};
const FOCUSABLE = "input, select, textarea, button:not([tabindex='-1']), [tabindex='0']";

interface FormContextValue {
  /** Prefix that makes every field id in this form unique and predictable. */
  id: string;
  errors: Readonly<Record<string, string>>;
}

const FormContext = createContext<FormContextValue | null>(null);

/** Id of the control (or group) that the Field named `name` renders inside form `formId`. */
export function formFieldId(formId: string, name: string): string {
  return `${formId}-${name}`;
}

/** The enclosing Form's context, or null outside a Form. */
export function useFormContext(): FormContextValue | null {
  return useContext(FormContext);
}

export interface FormProps extends ComponentPropsWithoutRef<"form"> {
  /**
   * Error messages keyed by field name. A Field with a matching `name` turns invalid and
   * shows its message; FormErrorSummary lists them all.
   */
  errors?: Record<string, string>;
}

/** A `<form>` that spaces its fields and distributes `errors` to the Fields named in it. */
export const Form = forwardRef<HTMLFormElement, FormProps>(function Form(props, ref) {
  const { errors = NO_ERRORS, className, ...rest } = useDefaults("Form", props);
  const id = useId();
  const context = useMemo(() => ({ id, errors }), [id, errors]);
  return (
    <FormContext.Provider value={context}>
      <form ref={ref} className={cx("jp-form", className)} {...rest} />
    </FormContext.Provider>
  );
});

export interface FormErrorSummaryProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  /**
   * Heading shown above the list. Translate it for other locales.
   * @default "Please fix the following"
   */
  title?: string;
  /** Display names for fields, keyed by field name. A field without one shows its name. */
  labels?: Record<string, string>;
}

/** Lists the Form's errors as links that move focus to each invalid field. Renders nothing when valid. */
export const FormErrorSummary = forwardRef<HTMLDivElement, FormErrorSummaryProps>(
  function FormErrorSummary(
    { title = "Please fix the following", labels, className, ...rest },
    ref,
  ) {
    const form = useFormContext();
    const headingId = useId();
    if (!form) throw new Error("FormErrorSummary must be rendered inside a Form.");
    const entries = Object.entries(form.errors);
    if (entries.length === 0) return null;

    const focusField = (event: MouseEvent<HTMLAnchorElement>, name: string) => {
      const fieldId = formFieldId(form.id, name);
      const target =
        document.getElementById(fieldId) ??
        document.getElementById(`${fieldId}-field`)?.querySelector<HTMLElement>(FOCUSABLE);
      if (!target) return;
      event.preventDefault();
      target.focus();
    };

    return (
      <div
        ref={ref}
        role="alert"
        tabIndex={-1}
        aria-labelledby={headingId}
        className={cx("jp-form__summary", className)}
        {...rest}
      >
        <p id={headingId} className="jp-form__summary-title">
          {title}
        </p>
        <ul className="jp-form__summary-list">
          {entries.map(([name, message]) => (
            <li key={name}>
              <a
                className="jp-form__summary-link"
                href={`#${formFieldId(form.id, name)}`}
                onClick={(event) => focusField(event, name)}
              >
                {labels?.[name] ?? name}: {message}
              </a>
            </li>
          ))}
        </ul>
      </div>
    );
  },
);
