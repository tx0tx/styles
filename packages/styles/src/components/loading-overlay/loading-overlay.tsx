import { type ComponentPropsWithoutRef, forwardRef, type ReactNode, version } from "react";
import { cx } from "../../internal/cx.ts";
import { Spinner } from "../spinner/spinner.tsx";

const FIRST_BOOLEAN_INERT_MAJOR = 19;

// React 19 treats `inert` as a boolean attribute, where "" would mean false. React 18 does not
// know the attribute, so it only reaches the DOM as a string.
const INERT_ATTRIBUTE = (
  Number.parseInt(version, 10) >= FIRST_BOOLEAN_INERT_MAJOR ? { inert: true } : { inert: "" }
) as ComponentPropsWithoutRef<"div">;

export interface LoadingOverlayProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Shows the overlay, makes the content inert and sets `aria-busy`.
   * @default false
   */
  loading?: boolean;
  /** Visible text under the spinner, for example "Importing 3 files". */
  message?: ReactNode;
  /**
   * Accessible name of the spinner, announced when loading starts. Translate it for your locale.
   * @default "Loading"
   */
  label?: string;
}

/** Covers its content with a spinner while it loads and keeps the content from being used. */
export const LoadingOverlay = forwardRef<HTMLDivElement, LoadingOverlayProps>(
  function LoadingOverlay(
    { loading = false, message, label = "Loading", className, children, ...rest },
    ref,
  ) {
    return (
      <div
        ref={ref}
        className={cx("jp-loading-overlay", className)}
        aria-busy={loading || undefined}
        data-loading={loading ? "" : undefined}
        {...rest}
      >
        <div className="jp-loading-overlay__content" {...(loading ? INERT_ATTRIBUTE : {})}>
          {children}
        </div>
        {loading ? (
          <div className="jp-loading-overlay__layer">
            <Spinner label={label} />
            {message ? <p className="jp-loading-overlay__message">{message}</p> : null}
          </div>
        ) : null}
      </div>
    );
  },
);
