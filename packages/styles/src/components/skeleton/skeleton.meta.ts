import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Skeleton",
  category: "feedback",
  description:
    "A placeholder shape that holds the layout of content while it loads: lines of text, avatars and image blocks with a soft shimmer.",
  parts: ["Skeleton"],
  a11y: [
    "Skeletons are aria-hidden, so screen readers skip them. Without help they hear nothing at all while content loads.",
    'Announce loading on the container instead: set aria-busy="true" on the region that will receive the content and remove it when the data arrives. Add a visually hidden Spinner or status message if the wait is long.',
    "The shimmer is replaced by a flat fill under prefers-reduced-motion.",
    "Server-safe: no client JavaScript.",
  ],
  cssVars: {
    "--jp-skeleton-radius": "Corner radius. Defaults to --jp-radius-sm (--jp-radius-md for rect).",
    "--jp-skeleton-last-line-width": "Width of the last of several text lines. Defaults to 60%.",
  },
  usage: {
    do: [
      "Match the size and spacing of the content that will replace the skeleton to avoid layout shift.",
      "Use `lines` for paragraphs and compose several skeletons for cards and rows.",
    ],
    dont: [
      "Don't show skeletons for content that loads faster than about a quarter of a second.",
      "Don't rely on a skeleton alone to tell assistive technology that content is loading.",
    ],
  },
  related: ["Spinner", "Progress", "LoadingOverlay"],
  playground: { props: { variant: "text", lines: 3 } },
});
