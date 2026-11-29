import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { Container } from "../container/container.tsx";
import { Heading } from "../heading/heading.tsx";
import { Lead } from "../lead/lead.tsx";
import { NewsletterFields, type SubscribeStatus } from "./newsletter-fields.tsx";
import { NewsletterSubscribeForm } from "./newsletter-subscribe.tsx";

export interface NewsletterProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  /** Headline inviting people to subscribe. */
  title: ReactNode;
  /** What they will get and how often. */
  description?: ReactNode;
  /**
   * Semantic level of the title.
   * @default 2
   */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * URL the form posts to. Without `onSubscribe` the form is a plain HTML form with no submit
   * handler, so the browser posts it and the server decides what to show next.
   */
  action?: string;
  /**
   * Called with the entered email when the form is submitted, instead of posting. Return a
   * promise: while it is pending the button shows a spinner, when it resolves the `success`
   * message appears and the field clears, when it rejects the `error` message appears. A function cannot be passed from a Server
   * Component, so use this prop from a client component.
   */
  onSubscribe?: (email: string) => void | Promise<void>;
  /**
   * Result of a form posted to `action`, for a server round trip that re-renders the page.
   * Ignored with `onSubscribe`, which tracks its own result.
   * @default "idle"
   */
  status?: SubscribeStatus;
  /**
   * Name of the email input in the posted form.
   * @default "email"
   */
  name?: string;
  /**
   * Label of the email input. Hidden visually unless `showLabel` is set, but always present for
   * assistive technology. Translate it for your locale.
   * @default "Email address"
   */
  label?: string;
  /**
   * Shows the label above the input.
   * @default false
   */
  showLabel?: boolean;
  /**
   * Placeholder of the email input. Translate it for your locale.
   * @default "you@example.com"
   */
  placeholder?: string;
  /**
   * Text of the submit button. Translate it for your locale.
   * @default "Subscribe"
   */
  submitLabel?: string;
  /**
   * Shown after a successful signup. Announced politely to screen readers.
   * @default "Thanks, you are subscribed."
   */
  success?: ReactNode;
  /**
   * Shown under the input after a failed signup. Announced as an alert.
   * @default "Something went wrong. Please try again."
   */
  error?: ReactNode;
  /** Note under the form, such as how email is used and a link to the privacy policy. */
  privacy?: ReactNode;
}

/** An email signup with a headline, one field and a button. Posts to `action` or calls `onSubscribe`. */
export const Newsletter = forwardRef<HTMLElement, NewsletterProps>(function Newsletter(
  {
    title,
    description,
    level = 2,
    action,
    onSubscribe,
    status = "idle",
    name = "email",
    label = "Email address",
    showLabel = false,
    placeholder = "you@example.com",
    submitLabel = "Subscribe",
    success = "Thanks, you are subscribed.",
    error = "Something went wrong. Please try again.",
    privacy,
    className,
    ...rest
  },
  ref,
) {
  const fields = { name, label, placeholder, submitLabel, showLabel, success, error };
  return (
    <section
      ref={ref}
      className={cx("jp-newsletter", className)}
      data-show-label={showLabel ? "" : undefined}
      {...rest}
    >
      <Container size="md" padding="6" className="jp-newsletter__inner">
        <div className="jp-newsletter__copy">
          <Heading level={level} size="3xl" balance className="jp-newsletter__title">
            {title}
          </Heading>
          {description ? <Lead className="jp-newsletter__description">{description}</Lead> : null}
        </div>
        {onSubscribe ? (
          <NewsletterSubscribeForm onSubscribe={onSubscribe} {...fields} />
        ) : (
          <form
            className="jp-newsletter__form"
            method="post"
            {...(action !== undefined ? { action } : {})}
          >
            <NewsletterFields {...fields} status={status} />
          </form>
        )}
        {privacy ? <p className="jp-newsletter__privacy">{privacy}</p> : null}
      </Container>
    </section>
  );
});
