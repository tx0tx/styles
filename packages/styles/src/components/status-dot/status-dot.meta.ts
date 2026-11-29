import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "StatusDot",
  category: "feedback",
  description:
    "A small coloured dot paired with a text label for the state of a service, user or job: online, degraded, offline. Use Badge when the status needs more visual weight.",
  parts: ["StatusDot"],
  a11y: [
    "`label` is required and always in the DOM. With `showLabel={false}` it is visually hidden, not removed, so the status is still read.",
    "The dot is hidden from assistive technology. Colour is never the only signal because the label states the status in words.",
    "In forced-colors mode every tone draws in the system text colour, so the label must carry the meaning.",
    "The pulse is replaced by a static ring under prefers-reduced-motion. Pulsing is not announced; do not use it as the only sign of change.",
    "Server-safe: no client JavaScript.",
  ],
  usage: {
    do: [
      'Use a specific label: "Operational", "Degraded performance", not "Green".',
      "Reserve `pulse` for statuses that are live right now.",
    ],
    dont: ["Don't hide the label when the dot sits alone in a list with no other text."],
  },
  related: ["Badge", "Alert"],
  playground: { props: { label: "Operational", tone: "success" } },
});
