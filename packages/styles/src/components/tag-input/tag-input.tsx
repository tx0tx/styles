"use client";

import {
  type ClipboardEvent,
  forwardRef,
  type KeyboardEvent,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { cx } from "../../internal/cx.ts";
import { CloseIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

/** Why a tag was not added. */
export type TagRejection = "duplicate" | "max" | "invalid";

export interface TagInputProps {
  /** Controlled tags, in the order they were added. */
  value?: string[];
  /** Initial tags when uncontrolled. */
  defaultValue?: string[];
  /** Called with the new list whenever a tag is added or removed. */
  onValueChange?: (value: string[]) => void;
  /**
   * Decides whether a trimmed tag may be added. Return `false` to reject it.
   * A rejected tag is reported through `onReject` with the reason `"invalid"`.
   */
  validate?: (tag: string) => boolean;
  /** Called for every tag that was not added, with the reason. Use it to show an error message. */
  onReject?: (tag: string, reason: TagRejection) => void;
  /** Most tags allowed. Further tags are rejected with the reason `"max"`. Unlimited when omitted. */
  maxTags?: number;
  /**
   * Whether the same tag may appear more than once. Tags are compared exactly after trimming.
   * @default false
   */
  allowDuplicates?: boolean;
  /**
   * Builds the accessible name of a tag's remove button from the tag text.
   * @default (tag) => `Remove ${tag}`
   */
  removeLabel?: (tag: string) => string;
  /** Text shown in the input while there are no tags. */
  placeholder?: string;
  /**
   * Control height. Tags wrap, so the control grows taller than this as needed.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Marks the value as invalid: sets `aria-invalid` and the danger border.
   * @default false
   */
  invalid?: boolean;
  /**
   * Prevents interaction and dims the control.
   * @default false
   */
  disabled?: boolean;
  /** Field name submitted with a form, once per tag. */
  name?: string;
  /** Id of the text input, so a `<label htmlFor>` can point at it. */
  id?: string;
  /** Accessible name when there is no visible label. */
  "aria-label"?: string;
  /** Id of the element that labels the input. */
  "aria-labelledby"?: string;
  /** Id of help or error text. */
  "aria-describedby"?: string;
  /** Class for the outer box. */
  className?: string;
}

const PASTE_SEPARATOR = /[\n\r\t,;]+/;
const NO_TAGS: string[] = [];

function defaultRemoveLabel(tag: string): string {
  return `Remove ${tag}`;
}

/** Collects free-text tags: Enter or a comma adds one, Backspace on an empty input removes the last. */
export const TagInput = forwardRef<HTMLInputElement, TagInputProps>(function TagInput(props, ref) {
  const {
    value,
    defaultValue = NO_TAGS,
    onValueChange,
    validate,
    onReject,
    maxTags,
    allowDuplicates = false,
    removeLabel = defaultRemoveLabel,
    placeholder,
    size = "md",
    invalid = false,
    disabled = false,
    name,
    id,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
  } = useDefaults("TagInput", props);

  const [tags, setTags] = useControllableState({
    value: value,
    defaultValue: defaultValue,
    onChange: onValueChange,
  });
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement, []);

  /** Adds every acceptable candidate in one change and returns how many were rejected. */
  function addTags(candidates: string[]): number {
    const next = [...tags];
    let rejected = 0;
    for (const candidate of candidates) {
      const tag = candidate.trim();
      if (tag === "") continue;
      const reason: TagRejection | null =
        maxTags !== undefined && next.length >= maxTags
          ? "max"
          : !allowDuplicates && next.includes(tag)
            ? "duplicate"
            : validate?.(tag) === false
              ? "invalid"
              : null;
      if (reason) {
        rejected += 1;
        onReject?.(tag, reason);
      } else {
        next.push(tag);
      }
    }
    if (next.length !== tags.length) setTags(next);
    return rejected;
  }

  function removeTag(index: number) {
    setTags(tags.filter((_, position) => position !== index));
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    const isAddKey = event.key === "Enter" || event.key === ",";
    if (isAddKey && draft.trim() !== "") {
      event.preventDefault();
      if (addTags([draft]) === 0) setDraft("");
    } else if (event.key === "," && draft === "") {
      event.preventDefault();
    } else if (event.key === "Backspace" && draft === "" && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const [first = "", ...rest] = event.clipboardData.getData("text").split(PASTE_SEPARATOR);
    if (rest.length === 0) return;
    event.preventDefault();
    addTags([draft + first, ...rest]);
    setDraft("");
  }

  return (
    <div
      className={cx("jp-tag-input", className)}
      data-size={size}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
    >
      {tags.map((tag, index) => (
        <span key={`${index}:${tag}`} className="jp-tag-input__tag">
          <span className="jp-tag-input__tag-label">{tag}</span>
          <button
            type="button"
            className="jp-tag-input__remove"
            aria-label={removeLabel(tag)}
            disabled={disabled}
            onClick={() => removeTag(index)}
          >
            <CloseIcon />
          </button>
          {name !== undefined && <input type="hidden" name={name} value={tag} />}
        </span>
      ))}
      <input
        ref={inputRef}
        id={id}
        type="text"
        className="jp-tag-input__input"
        value={draft}
        placeholder={tags.length > 0 ? undefined : placeholder}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
      />
    </div>
  );
});
