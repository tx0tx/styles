"use client";

import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { withCustomProperties } from "../../internal/layout-style.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface GalleryGridProps extends ComponentPropsWithoutRef<"ul"> {
  /**
   * Minimum tile width; the grid fits as many columns as it can.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Width divided by height of every tile, so rows stay even whatever the source images are.
   * @default 4 / 3
   */
  ratio?: number;
  /**
   * Space between tiles.
   * @default "md"
   */
  gap?: "sm" | "md" | "lg";
}

/** A responsive grid of equally sized media tiles with optional captions. */
export const GalleryGrid = forwardRef<HTMLUListElement, GalleryGridProps>(
  function GalleryGrid(props, ref) {
    const {
      size = "md",
      ratio = 4 / 3,
      gap = "md",
      className,
      style,
      ...rest
    } = useDefaults("GalleryGrid", props);
    return (
      <ul
        ref={ref}
        className={cx("jp-gallery-grid", className)}
        data-size={size}
        data-gap={gap}
        style={withCustomProperties({ "--jp-gallery-grid-ratio": ratio }, style)}
        {...rest}
      />
    );
  },
);

export interface GalleryItemProps extends Omit<ComponentPropsWithoutRef<"li">, "onClick"> {
  /** Caption shown under the media. */
  caption?: ReactNode;
  /** Makes the media a button that calls this, usually to open a Lightbox at this item. The media's alt text names the button. */
  onOpen?: () => void;
}

/** One tile of a GalleryGrid: media with an optional caption. */
export const GalleryItem = forwardRef<HTMLLIElement, GalleryItemProps>(function GalleryItem(
  { caption, onOpen, className, children, ...rest },
  ref,
) {
  return (
    <li ref={ref} className={cx("jp-gallery-item", className)} {...rest}>
      <figure className="jp-gallery-item__figure">
        {onOpen ? (
          <button
            type="button"
            className="jp-gallery-item__media"
            aria-haspopup="dialog"
            onClick={onOpen}
          >
            {children}
          </button>
        ) : (
          <div className="jp-gallery-item__media">{children}</div>
        )}
        {caption ? <figcaption className="jp-gallery-item__caption">{caption}</figcaption> : null}
      </figure>
    </li>
  );
});
