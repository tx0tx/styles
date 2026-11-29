import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface CardProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * `outline` draws a border, `elevated` adds a shadow, `filled` uses a recessed background.
   * @default "outline"
   */
  variant?: "outline" | "elevated" | "filled";
  /**
   * Inner spacing applied to the header, content and footer.
   * @default "md"
   */
  padding?: "none" | "sm" | "md" | "lg";
  /**
   * Adds hover and focus styling. Use when the whole card is a link or button.
   * @default false
   */
  interactive?: boolean;
}

/** Groups related content and actions on a surface. */
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = "outline", padding = "md", interactive = false, className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx("jp-card", className)}
      data-variant={variant}
      data-padding={padding}
      data-interactive={interactive ? "" : undefined}
      {...rest}
    />
  );
});

export interface CardHeaderProps extends ComponentPropsWithoutRef<"div"> {}

/** Top section holding the title, description and optional actions. */
export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-card__header", className)} {...rest} />;
});

export interface CardTitleProps extends ComponentPropsWithoutRef<"h3"> {
  /**
   * Heading level, chosen to fit the page outline.
   * @default 3
   */
  level?: 2 | 3 | 4 | 5 | 6;
}

/** The card's heading. */
export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(function CardTitle(
  { level = 3, className, ...rest },
  ref,
) {
  const Heading = `h${level}` as const;
  return <Heading ref={ref} className={cx("jp-card__title", className)} {...rest} />;
});

export interface CardDescriptionProps extends ComponentPropsWithoutRef<"p"> {}

/** Supporting text under the title. */
export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  function CardDescription({ className, ...rest }, ref) {
    return <p ref={ref} className={cx("jp-card__description", className)} {...rest} />;
  },
);

export interface CardContentProps extends ComponentPropsWithoutRef<"div"> {}

/** The card body. */
export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(function CardContent(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-card__content", className)} {...rest} />;
});

export interface CardFooterProps extends ComponentPropsWithoutRef<"div"> {}

/** Bottom section, usually for actions. */
export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(function CardFooter(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-card__footer", className)} {...rest} />;
});
