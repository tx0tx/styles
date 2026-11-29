import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ProgressRing",
  category: "feedback",
  description:
    "A circular progress indicator for compact spaces such as cards, avatars and buttons, with a slot for a centred label. Use Progress for a full-width bar.",
  parts: ["ProgressRing"],
  a11y: [
    'Renders role="progressbar" with aria-valuemin, aria-valuemax and aria-valuenow; indeterminate rings omit aria-valuenow. `label` is required and becomes aria-label.',
    'Children of a progressbar are presentational, so text in the centre slot is not read separately. Put the same information in `valueText`, for example "64 percent" or "3 of 5 files".',
    "The SVG is hidden from assistive technology.",
    "Not a live region: screen readers do not announce every change.",
    "The indeterminate spin is replaced by a static dashed ring under prefers-reduced-motion.",
    "Server-safe: no client JavaScript.",
  ],
  usage: {
    do: ["Show the numeric value in the centre slot when the ring is large enough to fit it."],
    dont: ["Don't use it as a page-level loader; use Spinner or a Progress bar."],
  },
  related: ["Progress", "Spinner"],
  playground: { props: { value: 64, label: "Uploading" }, children: "64%" },
});
