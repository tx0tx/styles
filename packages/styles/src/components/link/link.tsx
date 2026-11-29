"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface LinkProps extends ComponentPropsWithoutRef<"a"> {
  /**
   * When the underline shows. `none` relies on colour alone, so keep it for links inside
   * navigation or other clearly interactive groups.
   * @default "always"
   */
  underline?: "always" | "hover" | "none";
  /**
   * Colour meaning. `inherit` takes the colour of the surrounding text.
   * @default "accent"
   */
  tone?: "accent" | "neutral" | "inherit";
  /**
   * Opens in a new tab with `rel="noopener noreferrer"` and adds a hidden hint for screen readers.
   * @default false
   */
  external?: boolean;
  /**
   * Hint read to screen readers for an `external` link. Translate it for your locale.
   * @default "(opens in a new tab)"
   */
  externalLabel?: string;
  /** Replace the rendered element, e.g. `render={<RouterLink to="/pricing" />}`. */
  render?: useRender.RenderProp;
}

/** A hyperlink. Renders an `<a>` unless `render` swaps the element for a router link. */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(props, ref) {
  const {
    underline = "always",
    tone = "accent",
    external = false,
    externalLabel = "(opens in a new tab)",
    render,
    children,
    ...rest
  } = useDefaults("Link", props);

  return useRender({
    render,
    ref,
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: "jp-link",
        target: external ? "_blank" : undefined,
        rel: external ? "noopener noreferrer" : undefined,
        children: (
          <>
            {children}
            {external ? <span className="jp-link__hint"> {externalLabel}</span> : null}
          </>
        ),
      },
      {
        "data-underline": underline,
        "data-tone": tone,
      } as ComponentPropsWithoutRef<"a">,
      rest,
    ),
  });
});
