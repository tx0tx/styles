"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  /**
   * Visual weight. Use one `solid` per view for the primary action.
   * @default "solid"
   */
  variant?: "solid" | "soft" | "outline" | "ghost" | "link";
  /**
   * Colour meaning.
   * @default "accent"
   */
  tone?: "accent" | "neutral" | "danger";
  /**
   * Control height.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Shows a spinner, sets `aria-busy` and blocks clicks while keeping focus.
   * @default false
   */
  loading?: boolean;
  /**
   * Stretches to the container width.
   * @default false
   */
  fullWidth?: boolean;
  /** Icon before the label. */
  startIcon?: ReactNode;
  /** Icon after the label. */
  endIcon?: ReactNode;
  /** Replace the rendered element, e.g. `render={<a href="/pricing" />}` or a router link. */
  render?: useRender.RenderProp;
}

/** Triggers an action. Renders a `<button type="button">` unless `render` swaps the element. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
  const {
    variant = "solid",
    tone = "accent",
    size = "md",
    loading = false,
    fullWidth = false,
    startIcon,
    endIcon,
    render,
    children,
    disabled,
    onClick,
    ...rest
  } = useDefaults("Button", props);
  // A swapped element such as <a> ignores `disabled`, so it is disabled through ARIA instead.
  const disabledByAria = disabled === true && render !== undefined;
  const blocked = loading || disabledByAria;

  return useRender({
    render,
    ref,
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: "jp-button",
        type: render ? undefined : "button",
        disabled: render ? undefined : disabled,
        "aria-busy": loading || undefined,
        "aria-disabled": blocked || undefined,
        tabIndex: disabledByAria ? -1 : undefined,
        onClick: blocked ? (event) => event.preventDefault() : onClick,
        children: (
          <>
            {loading ? <span className="jp-button__spinner" aria-hidden="true" /> : startIcon}
            {children}
            {endIcon}
          </>
        ),
      },
      {
        "data-variant": variant,
        "data-tone": tone,
        "data-size": size,
        "data-loading": loading ? "" : undefined,
        "data-full-width": fullWidth ? "" : undefined,
      } as ComponentPropsWithoutRef<"button">,
      rest,
    ),
  });
});
