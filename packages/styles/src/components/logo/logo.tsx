import { type ComponentPropsWithoutRef, forwardRef } from "react";
import type { Brand, LogoPalette, LogoVariant } from "../../brand/define.ts";
import { jplimack } from "../../brand/jplimack.ts";
import { cx } from "../../internal/cx.ts";

export interface LogoProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  /**
   * Which version of the logo to show.
   * @default "primary"
   */
  variant?: LogoVariant;
  /**
   * Rendered height as any CSS length. Width follows the artwork.
   * @default "2rem"
   */
  height?: string;
  /**
   * Draws the whole logo in the current text colour, for single-colour contexts.
   * @default false
   */
  mono?: boolean;
  /** The brand to draw. Defaults to the library's brand; pass your own `defineBrand()` result. */
  brand?: Brand;
  /** Accessible name. Defaults to the brand name. Pass `""` when the logo is decorative. */
  label?: string;
}

const MONO_PALETTE: LogoPalette = {
  accent: "currentColor",
  onAccent: "var(--jp-color-bg)",
  ink: "currentColor",
};

/** The brand logo. Follows the active theme, including light and dark. */
export const Logo = forwardRef<HTMLSpanElement, LogoProps>(function Logo(
  {
    variant = "primary",
    height = "2rem",
    mono = false,
    brand = jplimack,
    label,
    className,
    ...rest
  },
  ref,
) {
  const logo = brand.logos.find((candidate) => candidate.variant === variant);
  if (!logo) throw new Error(`brand "${brand.name}" has no "${variant}" logo`);
  const name = label ?? brand.name;
  const { Artwork } = logo;
  return (
    <span
      ref={ref}
      className={cx("jp-logo", className)}
      {...(name ? { role: "img", "aria-label": name } : { "aria-hidden": true })}
      {...rest}
    >
      <Artwork
        aria-hidden="true"
        focusable="false"
        height={height}
        {...(mono ? { palette: MONO_PALETTE } : {})}
      />
    </span>
  );
});
