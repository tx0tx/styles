import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Progress",
  category: "feedback",
  description:
    "A horizontal bar showing how far a long-running task has got. Pass `value={null}` for an indeterminate bar when the amount of work is unknown. Built on Base UI Progress.",
  parts: ["Progress"],
  a11y: [
    'Renders role="progressbar" with aria-valuenow, aria-valuemin and aria-valuemax; indeterminate bars omit aria-valuenow.',
    "`label` names the bar through aria-labelledby. Without a visible label, pass `aria-label`; a progress bar with no name fails accessibility checks.",
    'The visible value is hidden from assistive technology because aria-valuetext already carries it. Use `format` or `aria-valuetext` when the announced number needs units, for example "3 of 5 files".',
    "Progress bars are not live regions: screen readers do not announce every change. Announce completion separately, for example with Alert.",
    "The indeterminate animation is replaced by a static striped bar under prefers-reduced-motion.",
  ],
  cssVars: {
    "--jp-progress-indeterminate-width":
      "Width of the moving segment while indeterminate. Defaults to 40%.",
  },
  usage: {
    do: [
      "Use a determinate bar whenever you can measure progress.",
      "Label the bar with the task: Uploading, Importing contacts.",
    ],
    dont: [
      "Don't use it for loading of a single small element; use Spinner or Skeleton.",
      "Don't change tone alone to signal failure; add text or an Alert.",
    ],
  },
  related: ["ProgressRing", "Spinner", "Skeleton"],
  playground: { props: { value: 60, label: "Uploading", showValue: true } },
});
