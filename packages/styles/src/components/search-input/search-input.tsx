"use client";

import {
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  forwardRef,
  type KeyboardEvent,
  useRef,
  useState,
} from "react";
import { cx } from "../../internal/cx.ts";
import { CloseIcon, SearchIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { useFieldBinding } from "../field/field.tsx";
import { Input } from "../input/input.tsx";

export interface SearchInputProps
  extends Omit<
    ComponentPropsWithoutRef<"input">,
    "size" | "type" | "value" | "defaultValue" | "className"
  > {
  /** Controlled text. */
  value?: string;
  /** Initial text when uncontrolled. */
  defaultValue?: string;
  /** Called with the new text each time it changes, including when it is cleared. */
  onValueChange?: (value: string) => void;
  /** Called with the current text when the user presses Enter. */
  onSearch?: (value: string) => void;
  /** Called after the user clears the text with the clear button or Escape. */
  onClear?: () => void;
  /**
   * Shows a spinner and sets `aria-busy` while results load. The user can keep typing.
   * @default false
   */
  loading?: boolean;
  /**
   * Control height, matching Input's sizes.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Marks the value as invalid: sets `aria-invalid` and the danger border.
   * @default false
   */
  invalid?: boolean;
  /**
   * Accessible name of the clear button. Translate it for other locales.
   * @default "Clear search"
   */
  clearLabel?: string;
  /**
   * Text announced to screen readers while `loading`. Translate it for other locales.
   * @default "Searching"
   */
  loadingLabel?: string;
  /** Class for the outer element. */
  className?: string;
}

/** A text field for searching: leading icon, clear button, Enter to search and an optional loading state. */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  function SearchInput(props, ref) {
    const {
      value,
      defaultValue = "",
      onValueChange,
      onSearch,
      onClear,
      onChange,
      onKeyDown,
      loading = false,
      size = "md",
      invalid,
      clearLabel = "Clear search",
      loadingLabel = "Searching",
      className,
      id,
      disabled,
      readOnly,
      required,
      "aria-describedby": describedBy,
      ...rest
    } = useDefaults("SearchInput", props);
    const field = useFieldBinding({
      id,
      "aria-describedby": describedBy,
      invalid,
      disabled,
      required,
    });
    const [uncontrolled, setUncontrolled] = useState(defaultValue);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const text = value ?? uncontrolled;
    const canClear = text !== "" && !field.disabled && !readOnly;

    const update = (next: string) => {
      if (value === undefined) setUncontrolled(next);
      onValueChange?.(next);
    };

    const clear = () => {
      update("");
      onClear?.();
      inputRef.current?.focus();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (event.key === "Enter") onSearch?.(text);
      // type="search" would clear natively in some browsers only; do it the same everywhere.
      if (event.key === "Escape" && canClear) {
        event.preventDefault();
        clear();
      }
    };

    return (
      <div
        className={cx("jp-search-input", className)}
        data-size={size}
        data-loading={loading ? "" : undefined}
      >
        <SearchIcon className="jp-search-input__icon" />
        <Input
          ref={(node) => {
            inputRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          type="search"
          className="jp-search-input__field"
          size={size}
          id={field.id}
          value={text}
          disabled={field.disabled}
          readOnly={readOnly}
          required={field.required}
          invalid={field.invalid}
          aria-describedby={field["aria-describedby"]}
          aria-busy={loading || undefined}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            onChange?.(event);
            update(event.target.value);
          }}
          onKeyDown={handleKeyDown}
          {...rest}
        />
        {loading || canClear ? (
          <span className="jp-search-input__end">
            {loading ? (
              <span className="jp-search-input__status" role="status">
                <span className="jp-search-input__spinner" aria-hidden="true" />
                <span className="jp-search-input__sr-only">{loadingLabel}</span>
              </span>
            ) : null}
            {canClear ? (
              <button
                type="button"
                className="jp-search-input__clear"
                aria-label={clearLabel}
                onClick={clear}
              >
                <CloseIcon />
              </button>
            ) : null}
          </span>
        ) : null}
      </div>
    );
  },
);
