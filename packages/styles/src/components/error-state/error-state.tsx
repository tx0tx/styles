"use client";

import { forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { OctagonAlertIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Button } from "../button/button.tsx";
import { EmptyState, type EmptyStateProps } from "../empty-state/empty-state.tsx";

export interface ErrorStateProps
  extends Omit<EmptyStateProps, "title" | "action" | "secondaryAction" | "icon"> {
  /**
   * Heading text. Translate it for your locale.
   * @default "Something went wrong"
   */
  title?: ReactNode;
  /** Called when the retry button is clicked. The button is only rendered when this is set. */
  onRetry?: () => void;
  /**
   * Label of the retry button. Translate it for your locale.
   * @default "Try again"
   */
  retryLabel?: string;
  /**
   * Disables the retry button and shows its busy state while a retry is running.
   * @default false
   */
  retrying?: boolean;
  /** Technical detail, such as an error message or request id, shown in a collapsed disclosure. */
  detail?: ReactNode;
  /**
   * Summary of the detail disclosure. Translate it for your locale.
   * @default "Error details"
   */
  detailLabel?: string;
}

/** Tells the user that loading failed and offers to try again. */
export const ErrorState = forwardRef<HTMLDivElement, ErrorStateProps>(
  function ErrorState(props, ref) {
    const {
      title = "Something went wrong",
      onRetry,
      retryLabel = "Try again",
      retrying = false,
      detail,
      detailLabel = "Error details",
      className,
      children,
      ...rest
    } = useDefaults("ErrorState", props);
    return (
      <EmptyState
        ref={ref}
        className={cx("jp-error-state", className)}
        icon={<OctagonAlertIcon />}
        title={title}
        action={
          onRetry ? (
            <Button loading={retrying} onClick={onRetry}>
              {retryLabel}
            </Button>
          ) : undefined
        }
        {...rest}
      >
        {children}
        {detail ? (
          <details className="jp-error-state__detail">
            <summary className="jp-error-state__summary">{detailLabel}</summary>
            <div className="jp-error-state__detail-body">{detail}</div>
          </details>
        ) : null}
      </EmptyState>
    );
  },
);
