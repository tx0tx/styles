"use client";

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { cx } from "../../internal/cx.ts";
import { ImageIcon } from "../../internal/icons.tsx";
import { withCustomProperties } from "../../internal/layout-style.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Skeleton } from "../skeleton/skeleton.tsx";

export interface ImageProps extends Omit<ComponentPropsWithoutRef<"img">, "alt" | "src"> {
  /** Image address. */
  src: string;
  /** Text alternative. Required: describe the image, or pass `""` when it is purely decorative. */
  alt: string;
  /** Width divided by height, e.g. `16 / 9`. Reserves the space before the image loads. Omit to use the image's own ratio. */
  ratio?: number;
  /**
   * How the image fills its box when `ratio` is set.
   * @default "cover"
   */
  fit?: "cover" | "contain" | "fill" | "none" | "scale-down";
  /**
   * Corner radius.
   * @default "none"
   */
  radius?: "none" | "sm" | "md" | "lg" | "full";
  /**
   * Browser loading strategy. Use `eager` for the image that is visible on first paint.
   * @default "lazy"
   */
  loading?: "lazy" | "eager";
  /**
   * Shows a Skeleton over the image until it has loaded.
   * @default true
   */
  skeleton?: boolean;
  /** Shown instead of the image when it fails to load. Defaults to a muted box with an image icon that keeps `alt` available. */
  fallback?: ReactNode;
}

/** An `img` with a reserved aspect ratio, a loading skeleton and an error fallback. */
export const Image = forwardRef<HTMLImageElement, ImageProps>(function Image(props, ref) {
  const {
    src,
    alt,
    ratio,
    fit = "cover",
    radius = "none",
    loading = "lazy",
    skeleton = true,
    fallback,
    className,
    style,
    onLoad,
    onError,
    ...rest
  } = useDefaults("Image", props);
  const imageRef = useRef<HTMLImageElement>(null);
  useImperativeHandle(ref, () => imageRef.current as HTMLImageElement);

  // Keyed by address so a new `src` starts over without an effect that resets state.
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const status = failedSrc === src ? "error" : loadedSrc === src ? "loaded" : "loading";

  // A cached image can finish loading before hydration attaches onLoad.
  useEffect(() => {
    const element = imageRef.current;
    if (element?.complete && element.naturalWidth > 0) setLoadedSrc(src);
  }, [src]);

  return (
    <div
      className={cx("jp-image", className)}
      data-status={status}
      data-radius={radius}
      data-fit={fit}
      data-ratio={ratio !== undefined ? "" : undefined}
      style={withCustomProperties({ "--jp-image-ratio": ratio }, style)}
    >
      {status === "error" ? (
        (fallback ?? (
          <div
            className="jp-image__fallback"
            role="img"
            aria-label={alt || undefined}
            aria-hidden={alt ? undefined : true}
          >
            <ImageIcon />
          </div>
        ))
      ) : (
        <img
          ref={imageRef}
          src={src}
          alt={alt}
          loading={loading}
          className="jp-image__img"
          onLoad={(event) => {
            setLoadedSrc(src);
            onLoad?.(event);
          }}
          onError={(event) => {
            setFailedSrc(src);
            onError?.(event);
          }}
          {...rest}
        />
      )}
      {skeleton && status === "loading" ? (
        <Skeleton variant="rect" className="jp-image__skeleton" />
      ) : null}
    </div>
  );
});
