import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Alert",
  category: "feedback",
  description:
    "An inline message about the state of a page, form or task, with a tone, an icon and an optional dismiss button. Use Callout for editorial notes and Banner for page-wide announcements.",
  parts: ["Alert", "AlertTitle", "AlertDescription", "AlertActions"],
  a11y: [
    'The root gets role="alert" for danger and warning and role="status" otherwise; override it with `role` (for example `role="none"` for static content that is not a live message).',
    "Live regions only announce changes made after the page loads. An alert rendered in the initial HTML is read in reading order, not announced.",
    "Every tone shows an icon and the caller supplies the text, so colour is never the only signal.",
    "The dismiss button is a native button named by `dismissLabel`; translate it. Move focus somewhere sensible in `onDismiss` when the alert held the focused element.",
  ],
  cssVars: {
    "--jp-alert-radius": "Corner radius. Defaults to --jp-radius-lg.",
  },
  usage: {
    do: [
      "Say what happened and what to do next in AlertTitle and AlertDescription.",
      'Use tone="danger" for failures that need action and tone="info" for neutral news.',
    ],
    dont: [
      "Don't stack several alerts of the same tone; merge them into one.",
      "Don't use an Alert for a transient confirmation that disappears on its own; use a toast.",
    ],
  },
  related: ["Banner", "Callout", "Badge"],
  playground: { props: { tone: "info" }, children: "Your trial ends in 3 days." },
});
