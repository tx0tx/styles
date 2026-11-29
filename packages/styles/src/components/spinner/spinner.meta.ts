import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Spinner",
  category: "feedback",
  description:
    "A looping indicator that something is loading, for work of unknown length that affects a small area. Use Skeleton to hold the shape of content and Progress when you can measure.",
  parts: ["Spinner"],
  a11y: [
    'Renders role="status" with the `label` as visually hidden text, so screen readers announce it when it appears. Translate `label` for your locale.',
    'Give it a specific label when several load at once, for example "Loading comments".',
    "The ring itself is hidden from assistive technology.",
    "Under prefers-reduced-motion the rotation is replaced by a static dotted ring.",
    "Server-safe: no client JavaScript.",
  ],
  usage: {
    do: [
      'Use tone="current" inside a coloured control so it matches the text.',
      "Prefer Skeleton when you know the shape of the content that will arrive.",
    ],
    dont: ["Don't show a spinner for work that finishes in well under a second."],
  },
  related: ["Skeleton", "Progress", "LoadingOverlay"],
  playground: { props: { label: "Loading" } },
});
