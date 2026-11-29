import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { PlusIcon } from "../../internal/icons.tsx";
import { Container } from "../container/container.tsx";
import { Heading } from "../heading/heading.tsx";
import { Lead } from "../lead/lead.tsx";

/** One question and its answer. */
export interface FAQEntry {
  /** The question, phrased as a visitor would ask it. Unique within the list. */
  question: string;
  /** The answer. Keep it to a short paragraph or two. */
  answer: ReactNode;
  /**
   * Starts expanded.
   * @default false
   */
  defaultOpen?: boolean;
}

export interface FAQProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  /** The questions and answers, in display order. */
  items: FAQEntry[];
  /** Heading above the list. */
  title?: ReactNode;
  /** Sentence under the title, such as where to go with an unanswered question. */
  description?: ReactNode;
  /**
   * Semantic level of the title.
   * @default 2
   */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * `two-column` puts the title beside the list once the section is wide enough.
   * @default "single"
   */
  layout?: "single" | "two-column";
  /**
   * Shared `name` for the native disclosure elements. When set, opening one answer closes the
   * others in browsers that support exclusive groups.
   */
  group?: string;
}

/** Frequently asked questions as native, keyboard-operable disclosures. */
export const FAQ = forwardRef<HTMLElement, FAQProps>(function FAQ(
  { items, title, description, level = 2, layout = "single", group, className, ...rest },
  ref,
) {
  return (
    <section ref={ref} className={cx("jp-faq", className)} data-layout={layout} {...rest}>
      <Container size="lg" padding="6" className="jp-faq__inner">
        {title || description ? (
          <div className="jp-faq__header">
            {title ? (
              <Heading level={level} size="3xl" balance className="jp-faq__title">
                {title}
              </Heading>
            ) : null}
            {description ? <Lead className="jp-faq__description">{description}</Lead> : null}
          </div>
        ) : null}
        <div className="jp-faq__list">
          {items.map(({ question, answer, defaultOpen = false }) => (
            <details
              key={question}
              className="jp-faq__item"
              open={defaultOpen}
              {...(group !== undefined ? { name: group } : {})}
            >
              <summary className="jp-faq__question">
                <span>{question}</span>
                <span className="jp-faq__marker" aria-hidden="true">
                  <PlusIcon />
                </span>
              </summary>
              <div className="jp-faq__answer">{answer}</div>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
});
