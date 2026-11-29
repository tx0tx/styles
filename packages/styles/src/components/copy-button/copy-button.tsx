"use client";

import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { DEFAULT_COPIED_DURATION_MS, useClipboard } from "../../hooks/use-clipboard.ts";
import { cx } from "../../internal/cx.ts";
import { AlertCircleIcon, CheckIcon, CopyIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Button } from "../button/button.tsx";
import { IconButton } from "../icon-button/icon-button.tsx";
import { VisuallyHidden } from "../visually-hidden/visually-hidden.tsx";

export interface CopyButtonProps
  extends Omit<ComponentPropsWithoutRef<"button">, "children" | "onClick" | "onCopy" | "value"> {
  /** Text written to the clipboard. */
  value: string;
  /**
   * Visual weight.
   * @default "outline"
   */
  variant?: "solid" | "soft" | "outline" | "ghost";
  /**
   * Colour meaning. A failed copy switches to `danger` until the feedback ends.
   * @default "neutral"
   */
  tone?: "accent" | "neutral" | "danger";
  /**
   * Control height.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Shows only the icon and uses the current label as the accessible name.
   * @default false
   */
  iconOnly?: boolean;
  /**
   * Milliseconds the copied and failed states last.
   * @default 2000
   */
  duration?: number;
  /**
   * Idle label. Translate it for non-English apps.
   * @default "Copy"
   */
  label?: string;
  /**
   * Label after a successful copy, also announced to screen readers.
   * @default "Copied"
   */
  copiedLabel?: string;
  /**
   * Label after a failed copy, also announced to screen readers.
   * @default "Copy failed"
   */
  failedLabel?: string;
  /** Called with `value` after it was written to the clipboard. */
  onCopy?: (value: string) => void;
  /** Called when the clipboard is unavailable (insecure context) or the write is denied. */
  onCopyError?: (error: Error) => void;
}

/** Copies text to the clipboard and confirms it, or reports failure, with a short-lived state. */
export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(
  function CopyButton(props, ref) {
    const {
      value,
      variant = "outline",
      tone = "neutral",
      size = "md",
      iconOnly = false,
      duration = DEFAULT_COPIED_DURATION_MS,
      label = "Copy",
      copiedLabel = "Copied",
      failedLabel = "Copy failed",
      onCopy,
      onCopyError,
      className,
      ...rest
    } = useDefaults("CopyButton", props);
    const { status, copy } = useClipboard({ duration, onError: onCopyError });

    const currentLabel = { idle: label, copied: copiedLabel, failed: failedLabel }[status];
    const icon = { idle: <CopyIcon />, copied: <CheckIcon />, failed: <AlertCircleIcon /> }[status];
    const shared = {
      ref,
      variant,
      size,
      tone: status === "failed" ? "danger" : tone,
      className: cx("jp-copy-button", className),
      "data-status": status,
      onClick: async () => {
        if (await copy(value)) onCopy?.(value);
      },
      ...rest,
    } as const;

    return (
      <>
        {iconOnly ? (
          <IconButton {...shared} aria-label={currentLabel}>
            {icon}
          </IconButton>
        ) : (
          <Button {...shared} startIcon={icon}>
            {currentLabel}
          </Button>
        )}
        <VisuallyHidden role="status">{status === "idle" ? "" : currentLabel}</VisuallyHidden>
      </>
    );
  },
);
