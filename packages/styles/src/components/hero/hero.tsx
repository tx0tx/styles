import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { Container } from "../container/container.tsx";
import { Heading } from "../heading/heading.tsx";
import { Lead } from "../lead/lead.tsx";

export interface HeroProps extends ComponentPropsWithoutRef<"section"> {
  /**
   * `centered` stacks centred copy; `split` puts `media` beside the copy until the hero is
   * narrow; `media-background` puts `media` behind the copy under a scrim; `with-form` centres
   * the copy above `form`.
   * @default "centered"
   */
  variant?: "centered" | "split" | "media-background" | "with-form";
  /**
   * Visual for the hero. Wrap it in HeroMedia for `split` and `centered`; pass a bare image,
   * video or illustration for `media-background`. Decorative media needs an empty `alt`.
   */
  media?: ReactNode;
  /** Form shown under the copy in the `with-form` variant, e.g. an email capture. */
  form?: ReactNode;
}

/** The opening band of a page: eyebrow, headline, description, actions and a visual. */
export const Hero = forwardRef<HTMLElement, HeroProps>(function Hero(
  { variant = "centered", media, form, className, children, ...rest },
  ref,
) {
  return (
    <section ref={ref} className={cx("jp-hero", className)} data-variant={variant} {...rest}>
      {variant === "media-background" && media ? (
        <div className="jp-hero__backdrop">{media}</div>
      ) : null}
      <Container size="xl" padding="6" className="jp-hero__inner">
        <div className="jp-hero__copy">
          {children}
          {variant === "with-form" && form ? <div className="jp-hero__form">{form}</div> : null}
        </div>
        {variant !== "media-background" && media ? media : null}
      </Container>
    </section>
  );
});

export interface HeroEyebrowProps extends ComponentPropsWithoutRef<"p"> {}

/** A short label above the headline, such as a product name or an announcement. */
export const HeroEyebrow = forwardRef<HTMLParagraphElement, HeroEyebrowProps>(function HeroEyebrow(
  { className, ...rest },
  ref,
) {
  return <p ref={ref} className={cx("jp-hero__eyebrow", className)} {...rest} />;
});

export interface HeroTitleProps extends ComponentPropsWithoutRef<"h1"> {
  /**
   * Semantic heading level. Use 1 when the hero is the page's main heading.
   * @default 1
   */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}

/** The hero headline, set in the display font and scaled to the hero's own width. */
export const HeroTitle = forwardRef<HTMLHeadingElement, HeroTitleProps>(function HeroTitle(
  { level = 1, className, ...rest },
  ref,
) {
  return (
    <Heading
      ref={ref}
      level={level}
      size="5xl"
      balance
      className={cx("jp-hero__title", className)}
      {...rest}
    />
  );
});

export interface HeroDescriptionProps extends ComponentPropsWithoutRef<"p"> {}

/** One or two sentences that support the headline. */
export const HeroDescription = forwardRef<HTMLParagraphElement, HeroDescriptionProps>(
  function HeroDescription({ className, ...rest }, ref) {
    return <Lead ref={ref} className={cx("jp-hero__description", className)} {...rest} />;
  },
);

export interface HeroActionsProps extends ComponentPropsWithoutRef<"div"> {}

/** The row of calls to action, usually one solid Button and one quieter one. */
export const HeroActions = forwardRef<HTMLDivElement, HeroActionsProps>(function HeroActions(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-hero__actions", className)} {...rest} />;
});

export interface HeroMediaProps extends ComponentPropsWithoutRef<"div"> {}

/** A framed slot for a screenshot, illustration or video. Its content fills the frame. */
export const HeroMedia = forwardRef<HTMLDivElement, HeroMediaProps>(function HeroMedia(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-hero__media", className)} {...rest} />;
});
