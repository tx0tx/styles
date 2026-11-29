import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ErrorState",
  category: "feedback",
  description:
    "The pattern for content that failed to load: what went wrong, a retry button and optional technical detail. Use Alert for errors in a form or after a user action.",
  parts: ["ErrorState"],
  a11y: [
    "The title is a real heading; set `headingLevel` so it fits the page outline. The icon is hidden from assistive technology and the title and description state the problem in words.",
    'It is static content, not a live region. When it replaces content after a failed request, move focus to it or wrap it in a region with role="alert" so the failure is announced.',
    "The retry button is a native Button named by `retryLabel`. While `retrying` it is aria-busy and ignores clicks but stays focusable, so focus is not lost.",
    "Detail uses a native disclosure (details and summary): Enter and Space toggle it and it is announced as expanded or collapsed. Translate `detailLabel`.",
  ],
  usage: {
    do: [
      "Say what failed in plain words and whether retrying can help.",
      "Put request ids and raw messages in `detail`, not the description.",
    ],
    dont: [
      "Don't show stack traces to end users.",
      "Don't offer a retry button when retrying cannot succeed, such as after a permissions error.",
    ],
  },
  related: ["EmptyState", "Alert", "Button"],
  playground: {
    props: { description: "We could not load your invoices. Check your connection and try again." },
  },
});
