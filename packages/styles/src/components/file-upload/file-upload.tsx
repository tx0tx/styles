"use client";

import { type DragEvent, forwardRef, useId, useRef, useState } from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { cx } from "../../internal/cx.ts";
import { CloseIcon, FileIcon, UploadIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Button } from "../button/button.tsx";

/** Why a file was not added: its type is not accepted, it is over `maxSize`, or `maxFiles` is full. */
export type FileRejectionReason = "invalid-type" | "too-large" | "too-many";

export interface FileRejection {
  file: File;
  reason: FileRejectionReason;
}

export interface FileUploadProps {
  /** Controlled list of files. */
  value?: File[];
  /** Initial files when uncontrolled. */
  defaultValue?: File[];
  /** Called with the full list whenever files are added or removed. */
  onValueChange?: (files: File[]) => void;
  /** Called with the files that were not added, each with its reason, after every drop or pick. */
  onReject?: (rejections: FileRejection[]) => void;
  /**
   * Accepted MIME types, such as `"application/pdf"` or the wildcard `"image/*"`. They are matched
   * against the type the browser reports for the `File`, never against the file name. Every file
   * is accepted when omitted.
   */
  accept?: string[];
  /** Largest allowed file in bytes, checked against `File.size`. Unlimited when omitted. */
  maxSize?: number;
  /** Most files allowed in the list. Unlimited when omitted. */
  maxFiles?: number;
  /**
   * Whether more than one file may be chosen. A new file replaces the current one when `false`.
   * @default true
   */
  multiple?: boolean;
  /**
   * Prevents interaction and dims the control.
   * @default false
   */
  disabled?: boolean;
  /**
   * Shows the danger border on the dropzone. Link the error text with `aria-describedby`.
   * @default false
   */
  invalid?: boolean;
  /**
   * Text beside the browse button.
   * @default "Drag and drop files here, or"
   */
  dropLabel?: string;
  /**
   * Text of the browse button.
   * @default "Browse files"
   */
  browseLabel?: string;
  /** Short help under the button, such as the accepted formats. Announced with the group. */
  hint?: string;
  /**
   * Builds the accessible name of a file's remove button from the file name.
   * @default (name) => `Remove ${name}`
   */
  removeLabel?: (fileName: string) => string;
  /** Builds the message shown for a rejected file. The default is English and names the limit that was hit. */
  rejectionMessage?: (rejection: FileRejection) => string;
  /** Accessible name of the dropzone when there is no visible label. */
  "aria-label"?: string;
  /** Id of the element that labels the dropzone. */
  "aria-labelledby"?: string;
  /** Id of help or error text. */
  "aria-describedby"?: string;
  /** Class for the root element. */
  className?: string;
}

const BYTE_UNITS = ["byte", "kilobyte", "megabyte", "gigabyte"] as const;
const BYTES_PER_STEP = 1024;
const NO_FILES: File[] = [];

function formatBytes(bytes: number): string {
  let unit = 0;
  let amount = bytes;
  while (amount >= BYTES_PER_STEP && unit < BYTE_UNITS.length - 1) {
    amount /= BYTES_PER_STEP;
    unit += 1;
  }
  return new Intl.NumberFormat(undefined, {
    style: "unit",
    unit: BYTE_UNITS[unit] ?? "byte",
    unitDisplay: "short",
    maximumFractionDigits: 1,
  }).format(amount);
}

/** Matches the browser-reported MIME type, so a renamed file does not slip through. */
function matchesAccept(file: File, accept: string[] | undefined): boolean {
  if (!accept || accept.length === 0) return true;
  return accept.some((pattern) =>
    pattern.endsWith("/*") ? file.type.startsWith(pattern.slice(0, -1)) : file.type === pattern,
  );
}

function describeRejection(
  { file, reason }: FileRejection,
  limits: {
    accept: string[] | undefined;
    maxSize: number | undefined;
    maxFiles: number | undefined;
  },
): string {
  switch (reason) {
    case "invalid-type":
      return `${file.name} is not an accepted file type${
        limits.accept?.length ? ` (${limits.accept.join(", ")})` : ""
      }.`;
    case "too-large":
      return `${file.name} is larger than ${formatBytes(limits.maxSize ?? 0)}.`;
    case "too-many":
      return `${file.name} was not added: you can add up to ${limits.maxFiles ?? 1} files.`;
  }
}

function defaultRemoveLabel(fileName: string): string {
  return `Remove ${fileName}`;
}

/** A dropzone and browse button that validates files by type, size and count and lists what was added. */
export const FileUpload = forwardRef<HTMLDivElement, FileUploadProps>(
  function FileUpload(props, ref) {
    const {
      value,
      defaultValue = NO_FILES,
      onValueChange,
      onReject,
      accept,
      maxSize,
      maxFiles,
      multiple = true,
      disabled = false,
      invalid = false,
      dropLabel = "Drag and drop files here, or",
      browseLabel = "Browse files",
      hint,
      removeLabel = defaultRemoveLabel,
      rejectionMessage,
      className,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    } = useDefaults("FileUpload", props);

    const [files, setFiles] = useControllableState({
      value: value,
      defaultValue: defaultValue,
      onChange: onValueChange,
    });
    const [rejections, setRejections] = useState<FileRejection[]>([]);
    const [dragging, setDragging] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const hintId = useId();

    function addFiles(candidates: File[]) {
      const kept = multiple ? files : [];
      const capacity = multiple ? (maxFiles ?? Number.POSITIVE_INFINITY) : 1;
      const accepted: File[] = [];
      const rejected: FileRejection[] = [];
      for (const file of candidates) {
        if (!matchesAccept(file, accept)) rejected.push({ file, reason: "invalid-type" });
        else if (maxSize !== undefined && file.size > maxSize)
          rejected.push({ file, reason: "too-large" });
        else if (kept.length + accepted.length >= capacity)
          rejected.push({ file, reason: "too-many" });
        else accepted.push(file);
      }
      setRejections(rejected);
      if (rejected.length > 0) onReject?.(rejected);
      if (accepted.length > 0) setFiles([...kept, ...accepted]);
    }

    function handleDragOver(event: DragEvent<HTMLDivElement>) {
      if (disabled) return;
      event.preventDefault();
      setDragging(true);
    }

    function handleDrop(event: DragEvent<HTMLDivElement>) {
      event.preventDefault();
      setDragging(false);
      if (!disabled) addFiles(Array.from(event.dataTransfer.files));
    }

    const describedBy = [hint ? hintId : undefined, ariaDescribedBy].filter(Boolean).join(" ");
    const messageFor =
      rejectionMessage ??
      ((rejection: FileRejection) => describeRejection(rejection, { accept, maxSize, maxFiles }));

    return (
      <div ref={ref} className={cx("jp-file-upload", className)}>
        {/* biome-ignore lint/a11y/useSemanticElements: the dropzone groups a button and drop target, not form fields */}
        <div
          role="group"
          className="jp-file-upload__dropzone"
          data-dragging={dragging || undefined}
          data-invalid={invalid || undefined}
          data-disabled={disabled || undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={describedBy || undefined}
          onDragEnter={handleDragOver}
          onDragOver={handleDragOver}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <UploadIcon className="jp-file-upload__icon" />
          <p className="jp-file-upload__label">{dropLabel}</p>
          <Button
            variant="outline"
            tone="neutral"
            size="sm"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            {browseLabel}
          </Button>
          {hint && (
            <p id={hintId} className="jp-file-upload__hint">
              {hint}
            </p>
          )}
          <input
            ref={inputRef}
            type="file"
            hidden
            multiple={multiple}
            disabled={disabled}
            accept={accept?.join(",")}
            onChange={(event) => {
              addFiles(Array.from(event.target.files ?? []));
              event.target.value = "";
            }}
          />
        </div>
        <div aria-live="polite" className="jp-file-upload__rejections">
          {rejections.map((rejection, index) => (
            <p key={`${index}:${rejection.file.name}`} className="jp-file-upload__rejection">
              {messageFor(rejection)}
            </p>
          ))}
        </div>
        {files.length > 0 && (
          <ul className="jp-file-upload__list">
            {files.map((file, index) => (
              <li
                key={`${index}:${file.name}:${file.lastModified}`}
                className="jp-file-upload__file"
              >
                <FileIcon className="jp-file-upload__file-icon" />
                <span className="jp-file-upload__file-name">{file.name}</span>
                <span className="jp-file-upload__file-size">{formatBytes(file.size)}</span>
                <button
                  type="button"
                  className="jp-file-upload__remove"
                  aria-label={removeLabel(file.name)}
                  disabled={disabled}
                  onClick={() => setFiles(files.filter((_, position) => position !== index))}
                >
                  <CloseIcon />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  },
);
