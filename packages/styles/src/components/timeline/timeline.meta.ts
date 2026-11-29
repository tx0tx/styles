import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Timeline",
  category: "data-display",
  description:
    "A vertical activity feed of events with a marker, title, description and time. Use it for audit logs, order tracking and release history.",
  parts: ["Timeline", "TimelineItem"],
  a11y: [
    "Renders an ordered list, so screen readers announce the item count and position. Keep items in chronological order.",
    "Markers and icons are hidden from assistive technology; the title must say what happened. Tone colour is never the only signal.",
    "`time` renders a <time> element; pass `dateTime` so the timestamp is machine-readable even when `time` is relative text.",
    "Server-safe: no client JavaScript.",
  ],
  cssVars: {
    "--jp-timeline-marker-size": "Marker diameter. Defaults to --jp-space-6.",
  },
  usage: {
    do: [
      'Write titles as short past-tense statements: "Deployed to production".',
      "Use `tone` for outcome (success, danger), not decoration.",
    ],
    dont: [
      "Don't use a Timeline for steps the user must complete; use a stepper or a numbered list.",
    ],
  },
  related: ["List", "Card", "Badge"],
});
