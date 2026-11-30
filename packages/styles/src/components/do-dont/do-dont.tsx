import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { CheckIcon, CloseIcon } from "../../internal/icons.tsx";

const DEFAULT_LABELS = { do: "Do", dont: "Don't" } as const;

export interface DoDontProps extends ComponentPropsWithoutRef<"div"> {
  /** Whether this shows the right way or the wrong way. */
  kind: "do" | "dont";
  /** Tag text, for translation. Defaults to "Do" or "Don't" following `kind`. */
  label?: string;
  /** A visual example shown above the tag, such as a logo on a busy background. */
  example?: ReactNode;
}

/** Guidance marked as the right or the wrong way. */
export const DoDont = forwardRef<HTMLDivElement, DoDontProps>(function DoDont(
  { kind, label, example, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx("jp-do-dont", className)} data-kind={kind} {...rest}>
      {example ? <div className="jp-do-dont__example">{example}</div> : null}
      <span className="jp-do-dont__tag">
        {kind === "do" ? <CheckIcon aria-hidden="true" /> : <CloseIcon aria-hidden="true" />}
        {label ?? DEFAULT_LABELS[kind]}
      </span>
      <div className="jp-do-dont__body">{children}</div>
    </div>
  );
});
