"use client";

import { type ComponentPropsWithoutRef, forwardRef, type ReactNode, useId } from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { cx } from "../../internal/cx.ts";
import { CheckIcon, CloseIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface TagProps extends ComponentPropsWithoutRef<"span"> {
  /**
   * Colour meaning.
   * @default "neutral"
   */
  tone?: "neutral" | "accent" | "success" | "warning" | "danger" | "info";
  /**
   * Chip height.
   * @default "md"
   */
  size?: "sm" | "md";
  /** Icon before the label. Hidden from assistive technology. */
  icon?: ReactNode;
  /**
   * Makes the label a toggle button with `aria-pressed`, for filters.
   * @default false
   */
  selectable?: boolean;
  /** Controlled selected state. Only used when `selectable`. */
  selected?: boolean;
  /**
   * Initial selected state when uncontrolled.
   * @default false
   */
  defaultSelected?: boolean;
  /** Called with the new state when the user toggles a selectable tag. */
  onSelectedChange?: (selected: boolean) => void;
  /** Shows a remove button and calls this when it is pressed. */
  onRemove?: () => void;
  /**
   * Accessible name of the remove button, read before the tag text. Translate it for non-English apps.
   * @default "Remove"
   */
  removeLabel?: string;
  /**
   * Blocks selecting and removing.
   * @default false
   */
  disabled?: boolean;
}

/** A compact chip that can be toggled as a filter and removed, unlike the static Badge. */
export const Tag = forwardRef<HTMLSpanElement, TagProps>(function Tag(props, ref) {
  const {
    tone = "neutral",
    size = "md",
    icon,
    selectable = false,
    selected: selectedProp,
    defaultSelected = false,
    onSelectedChange,
    onRemove,
    removeLabel = "Remove",
    disabled = false,
    className,
    children,
    ...rest
  } = useDefaults("Tag", props);
  const [selected, setSelected] = useControllableState({
    value: selectedProp,
    defaultValue: defaultSelected,
    onChange: onSelectedChange,
  });
  const labelId = useId();
  const removeId = useId();

  const content = (
    <>
      {selectable && selected ? <CheckIcon className="jp-tag__icon" /> : null}
      {icon ? (
        <span className="jp-tag__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span id={labelId} className="jp-tag__label">
        {children}
      </span>
    </>
  );

  return (
    <span
      ref={ref}
      className={cx("jp-tag", className)}
      data-tone={tone}
      data-size={size}
      data-selectable={selectable ? "" : undefined}
      data-selected={selectable && selected ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      {...rest}
    >
      {selectable ? (
        <button
          type="button"
          className="jp-tag__body"
          aria-pressed={selected}
          disabled={disabled}
          onClick={() => setSelected(!selected)}
        >
          {content}
        </button>
      ) : (
        <span className="jp-tag__body">{content}</span>
      )}
      {onRemove ? (
        <button
          type="button"
          id={removeId}
          className="jp-tag__remove"
          aria-label={removeLabel}
          aria-labelledby={`${removeId} ${labelId}`}
          disabled={disabled}
          onClick={onRemove}
        >
          <CloseIcon />
        </button>
      ) : null}
    </span>
  );
});
