"use client";

import {
  Children,
  type ComponentPropsWithoutRef,
  createContext,
  Fragment,
  forwardRef,
  isValidElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { formFieldId, useFormContext } from "../form/form.tsx";

/** The props a control needs so its label, hint, error and state line up with the Field. */
export interface FieldControlProps {
  /** Id that the label's `htmlFor` points at. */
  id: string;
  /** Ids of the hint and error text currently rendered, space separated. Absent while there are none. */
  "aria-describedby"?: string;
  /** True while the Field is invalid. Input, Select and the other controls turn this into `aria-invalid`. */
  invalid: boolean;
  /** True while the Field is disabled. */
  disabled: boolean;
  /** True while the Field is required. */
  required: boolean;
}

type FieldPart = "hint" | "error";

interface FieldContextValue extends FieldControlProps {
  labelId: string;
  hintId: string;
  errorId: string;
  optional: boolean;
  /** Message from the enclosing Form's `errors`, shown by an empty FieldError. */
  formError: string | undefined;
  /** Marks a hint or error as rendered, so `aria-describedby` only lists text that exists. */
  register: (part: FieldPart) => () => void;
}

const FieldContext = createContext<FieldContextValue | null>(null);

/** Hides the surrounding Field from its children, for groups that carry its wiring themselves. */
export function ClearFieldContext({ children }: { children: ReactNode }) {
  return <FieldContext.Provider value={null}>{children}</FieldContext.Provider>;
}

function useRegisterPart(part: FieldPart, active: boolean, field: FieldContextValue | null) {
  const register = field?.register;
  useEffect(() => {
    if (!register || !active) return;
    return register(part);
  }, [register, part, active]);
}

function controlProps(field: FieldContextValue): FieldControlProps {
  return {
    id: field.id,
    ...(field["aria-describedby"] ? { "aria-describedby": field["aria-describedby"] } : {}),
    invalid: field.invalid,
    disabled: field.disabled,
    required: field.required,
  };
}

/**
 * The wiring of the enclosing Field, for any control: `id`, `aria-describedby`, `invalid`,
 * `disabled` and `required`. Spread it onto a control that does not read the Field itself.
 */
export function useFieldControlProps(): FieldControlProps {
  const field = useContext(FieldContext);
  if (!field) throw new Error("useFieldControlProps must be used inside a Field.");
  return controlProps(field);
}

interface FieldBindingInput {
  id?: string | undefined;
  "aria-describedby"?: string | undefined;
  invalid?: boolean | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
}

/**
 * Merges a control's own props with the enclosing Field's wiring, so the controls in this
 * library work inside a Field with no extra code. Props set on the control win over the Field.
 */
export function useFieldBinding(own: FieldBindingInput) {
  const field = useContext(FieldContext);
  const describedBy = [own["aria-describedby"], field?.["aria-describedby"]]
    .filter(Boolean)
    .join(" ");
  return {
    id: own.id ?? field?.id,
    "aria-describedby": describedBy || undefined,
    invalid: own.invalid ?? field?.invalid ?? false,
    disabled: own.disabled ?? field?.disabled ?? false,
    required: own.required ?? field?.required ?? false,
    labelId: field?.labelId,
  };
}

export interface FieldProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /**
   * FieldLabel, the control, FieldHint and FieldError, or a function that receives the control wiring.
   * A render function must be pure and call no hooks: Field may call it more than once per render.
   */
  children?: ReactNode | ((control: FieldControlProps) => ReactNode);
  /**
   * Field name. Inside a Form it selects this field's entry in `errors` and gives the control
   * the id the error summary links to.
   */
  name?: string;
  /**
   * Marks the field invalid. When omitted, the field is invalid if the Form has an error for `name`.
   */
  invalid?: boolean;
  /**
   * Disables the control inside.
   * @default false
   */
  disabled?: boolean;
  /**
   * Marks the control required and shows the required indicator in FieldLabel.
   * @default false
   */
  required?: boolean;
  /**
   * Shows the optional text in FieldLabel. Use it on forms where most fields are required.
   * @default false
   */
  optional?: boolean;
}

/**
 * Wires a label, hint and error message to the control inside it. Controls from this library
 * read it automatically; for Input and Select, pass the render-prop child's argument to them.
 */
export const Field = forwardRef<HTMLDivElement, FieldProps>(function Field(props, ref) {
  const {
    children,
    name,
    invalid: invalidProp,
    disabled = false,
    required = false,
    optional = false,
    className,
    ...rest
  } = useDefaults("Field", props);
  const form = useFormContext();
  const generatedId = useId();
  const baseId = form && name ? formFieldId(form.id, name) : generatedId;
  const formError = name ? form?.errors[name] : undefined;
  const invalid = invalidProp ?? formError !== undefined;

  const [rendered, setRendered] = useState<Record<FieldPart, boolean>>({
    hint: false,
    error: false,
  });
  const register = useCallback((part: FieldPart) => {
    setRendered((current) => ({ ...current, [part]: true }));
    return () => setRendered((current) => ({ ...current, [part]: false }));
  }, []);

  const hintId = `${baseId}-hint`;
  const errorId = `${baseId}-error`;
  const registeredDescribedBy = [rendered.hint && hintId, rendered.error && errorId]
    .filter(Boolean)
    .join(" ");
  const provisionalControl: FieldControlProps = {
    id: baseId,
    ...(registeredDescribedBy ? { "aria-describedby": registeredDescribedBy } : {}),
    invalid,
    disabled,
    required,
  };
  const provisional = typeof children === "function" ? children(provisionalControl) : children;
  const found: Record<FieldPart, boolean> = { hint: false, error: false };
  findParts(provisional, invalid, formError, found);
  const describedBy = [
    (rendered.hint || found.hint) && hintId,
    (rendered.error || found.error) && errorId,
  ]
    .filter(Boolean)
    .join(" ");

  const context = useMemo<FieldContextValue>(
    () => ({
      id: baseId,
      labelId: `${baseId}-label`,
      hintId,
      errorId,
      ...(describedBy ? { "aria-describedby": describedBy } : {}),
      invalid,
      disabled,
      required,
      optional,
      formError,
      register,
    }),
    [
      baseId,
      hintId,
      errorId,
      describedBy,
      invalid,
      disabled,
      required,
      optional,
      formError,
      register,
    ],
  );

  return (
    <FieldContext.Provider value={context}>
      <div
        ref={ref}
        id={`${baseId}-field`}
        className={cx("jp-field", className)}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        {...rest}
      >
        {typeof children === "function" && describedBy !== registeredDescribedBy
          ? children(controlProps(context))
          : provisional}
      </div>
    </FieldContext.Provider>
  );
});

export interface FieldLabelProps extends ComponentPropsWithoutRef<"label"> {
  /**
   * Text of the required indicator. It is hidden from screen readers because the control
   * itself is marked required. Translate it if you change it.
   * @default "*"
   */
  requiredLabel?: string;
  /**
   * Text shown when the Field is `optional`. Translate it for other locales.
   * @default "(optional)"
   */
  optionalLabel?: string;
}

/** The visible label. Clicking it focuses the control. Shows the required or optional indicator. */
export const FieldLabel = forwardRef<HTMLLabelElement, FieldLabelProps>(function FieldLabel(
  { requiredLabel = "*", optionalLabel = "(optional)", className, children, ...rest },
  ref,
) {
  const field = useContext(FieldContext);
  if (!field) throw new Error("FieldLabel must be rendered inside a Field.");
  return (
    <label
      ref={ref}
      id={field.labelId}
      htmlFor={field.id}
      className={cx("jp-field__label", className)}
      {...rest}
    >
      {children}
      {field.required ? (
        <span className="jp-field__required" aria-hidden="true">
          {requiredLabel}
        </span>
      ) : null}
      {field.optional && !field.required ? (
        <span className="jp-field__optional">{optionalLabel}</span>
      ) : null}
    </label>
  );
});

export interface FieldHintProps extends ComponentPropsWithoutRef<"p"> {
  /** Help text shown under the control, e.g. a format or a limit. */
  children?: ReactNode;
}

/** Help text linked to the control with `aria-describedby`. */
export const FieldHint = forwardRef<HTMLParagraphElement, FieldHintProps>(function FieldHint(
  { className, ...rest },
  ref,
) {
  const field = useContext(FieldContext);
  useRegisterPart("hint", true, field);
  if (!field) throw new Error("FieldHint must be rendered inside a Field.");
  return <p ref={ref} id={field.hintId} className={cx("jp-field__hint", className)} {...rest} />;
});

export interface FieldErrorProps extends ComponentPropsWithoutRef<"p"> {
  /** The message. When omitted, the Form's error for this Field's `name` is shown. */
  children?: ReactNode;
}

function hasErrorContent(content: ReactNode): boolean {
  return content !== undefined && content !== null && content !== false;
}

/** The error message. Rendered only while the Field is invalid, and linked to the control. */
export const FieldError = forwardRef<HTMLParagraphElement, FieldErrorProps>(function FieldError(
  { className, children, ...rest },
  ref,
) {
  const field = useContext(FieldContext);
  const content = children ?? field?.formError;
  const visible = field?.invalid === true && hasErrorContent(content);
  useRegisterPart("error", visible, field);
  if (!field) throw new Error("FieldError must be rendered inside a Field.");
  if (!visible) return null;
  return (
    <p ref={ref} id={field.errorId} className={cx("jp-field__error", className)} {...rest}>
      {content}
    </p>
  );
});

/** Finds the hint and visible error placed in a Field's own tree, so the first render can link them. */
function findParts(
  node: ReactNode,
  invalid: boolean,
  formError: string | undefined,
  found: Record<FieldPart, boolean>,
): void {
  Children.forEach(node, (child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return;
    if (child.type === FieldHint) {
      found.hint = true;
    } else if (child.type === FieldError) {
      found.error ||= invalid && hasErrorContent(child.props.children ?? formError);
    } else if (typeof child.type === "string" || child.type === Fragment) {
      findParts(child.props.children, invalid, formError, found);
    }
  });
}
