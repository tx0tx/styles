import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { Container } from "../container/container.tsx";
import { Heading } from "../heading/heading.tsx";
import { Lead } from "../lead/lead.tsx";

export interface CTAProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  /** The headline: one clear ask. */
  title: ReactNode;
  /** One sentence that removes the last doubt, such as "No credit card required". */
  description?: ReactNode;
  /** The calls to action, usually one or two Buttons. */
  actions?: ReactNode;
  /**
   * Semantic level of the title.
   * @default 2
   */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * `subtle` is a quiet panel, `accent` fills the panel with the accent colour, `inverted` swaps
   * foreground and background. On `accent` and `inverted`, choose Buttons that contrast with the
   * panel, such as `tone="neutral"`.
   * @default "subtle"
   */
  tone?: "subtle" | "accent" | "inverted";
  /**
   * `center` stacks centred copy above the actions; `start` puts left-aligned copy beside the
   * actions once the band is wide enough.
   * @default "center"
   */
  align?: "center" | "start";
}

/** A call-to-action band with a headline, supporting line and actions. */
export const CTA = forwardRef<HTMLElement, CTAProps>(function CTA(
  { title, description, actions, level = 2, tone = "subtle", align = "center", className, ...rest },
  ref,
) {
  return (
    <section
      ref={ref}
      className={cx("jp-cta", className)}
      data-tone={tone}
      data-align={align}
      {...rest}
    >
      <Container size="xl" padding="6" className="jp-cta__inner">
        <div className="jp-cta__panel">
          <div className="jp-cta__copy">
            <Heading level={level} size="3xl" balance className="jp-cta__title">
              {title}
            </Heading>
            {description ? <Lead className="jp-cta__description">{description}</Lead> : null}
          </div>
          {actions ? <div className="jp-cta__actions">{actions}</div> : null}
        </div>
      </Container>
    </section>
  );
});
