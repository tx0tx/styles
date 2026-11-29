import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Banner",
  category: "feedback",
  description:
    "A full-width announcement for the whole page or a section: a new release, an outage, a promotion. It is an Alert with edge-to-edge layout, an optional action and a sticky option.",
  parts: ["Banner"],
  a11y: [
    'Built on Alert: role="alert" for danger and warning, role="status" otherwise; override with `role`.',
    "A banner present in the initial HTML is not announced, only read in order. Render it after load, or accept that, when the message must interrupt.",
    "Every tone shows an icon next to the text, so colour is never the only signal.",
    "The dismiss button is named by `dismissLabel`; translate it. A sticky banner can cover content under it: give anchored sections a scroll margin.",
  ],
  cssVars: {
    "--jp-banner-padding-inline": "Inline padding. Defaults to --jp-space-4.",
  },
  usage: {
    do: [
      "Keep the message to one or two lines and put the next step in `action`.",
      "Let people dismiss announcements that are not about their own data.",
    ],
    dont: [
      "Don't show more than one banner at a time.",
      "Don't use a banner for feedback on a single form field; use Alert or field help text.",
    ],
  },
  related: ["Alert", "Callout"],
  playground: { props: { tone: "info" }, children: "Version 2.0 is out." },
});
