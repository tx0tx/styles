import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { ArrowDownIcon } from "../../internal/icons.tsx";

export interface AssetDownloadProps
  extends Omit<ComponentPropsWithoutRef<"a">, "href" | "download" | "children"> {
  /** URL of the file: a path, an absolute same-origin URL or a `data:` URL. */
  href: string;
  /** Name the browser saves the file as. */
  filename: string;
  /** What the file is, e.g. "Mark, for dark backgrounds". */
  label: string;
  /** File format, shown as a small label, e.g. "SVG". */
  format: string;
  /** Dimensions or size, e.g. "1200 × 630 · 48 kB". */
  detail?: string;
  /**
   * Visible action text, for translation.
   * @default "Download"
   */
  actionLabel?: string;
  /** A small decorative preview, such as the logo itself. */
  preview?: ReactNode;
}

/** A link that downloads one brand file and says what it is. */
export const AssetDownload = forwardRef<HTMLAnchorElement, AssetDownloadProps>(
  function AssetDownload(
    {
      href,
      filename,
      label,
      format,
      detail,
      actionLabel = "Download",
      preview,
      className,
      ...rest
    },
    ref,
  ) {
    return (
      <a
        ref={ref}
        href={href}
        download={filename}
        className={cx("jp-asset-download", className)}
        {...rest}
      >
        {preview ? (
          <span className="jp-asset-download__preview" aria-hidden="true">
            {preview}
          </span>
        ) : null}
        <span className="jp-asset-download__text">
          <span className="jp-asset-download__label">{label}</span>
          <span className="jp-asset-download__meta">
            <span className="jp-asset-download__format">{format}</span>
            {detail ? <span>{detail}</span> : null}
          </span>
        </span>
        <span className="jp-asset-download__action">
          <ArrowDownIcon aria-hidden="true" />
          {actionLabel}
        </span>
      </a>
    );
  },
);
