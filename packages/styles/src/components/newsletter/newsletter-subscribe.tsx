"use client";

import { type FormEvent, useState } from "react";
import {
  NewsletterFields,
  type NewsletterFieldsProps,
  type SubscribeStatus,
} from "./newsletter-fields.tsx";

export interface NewsletterSubscribeFormProps
  extends Omit<NewsletterFieldsProps, "status" | "pending"> {
  onSubscribe: (email: string) => void | Promise<void>;
}

/** The form for `onSubscribe`: tracks pending, success and error itself and clears on success. */
export function NewsletterSubscribeForm({ onSubscribe, ...fields }: NewsletterSubscribeFormProps) {
  const [status, setStatus] = useState<SubscribeStatus>("idle");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = new FormData(form).get(fields.name);
    setPending(true);
    try {
      await onSubscribe(typeof email === "string" ? email : "");
      setStatus("success");
      form.reset();
    } catch {
      // The rejection is the caller's to log; the form only reports that it failed.
      setStatus("error");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className="jp-newsletter__form"
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
    >
      <NewsletterFields {...fields} status={status} pending={pending} />
    </form>
  );
}
