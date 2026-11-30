import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Stepper",
  category: "navigation",
  description:
    "Shows progress through an ordered process such as checkout or onboarding. Steps before `current` are complete, the current step is highlighted and later steps are upcoming; any step can be flagged as an error.",
  parts: ["Stepper", "Step"],
  a11y: [
    "Renders an ordered list, so screen readers announce the number of steps and the position of each.",
    'The current step has `aria-current="step"`.',
    'Completed and error steps are also announced as text ("Completed", "Error") from `completeLabel` and `errorLabel`, so state is never conveyed by colour or icon alone.',
    "With `clickableCompleted`, completed steps are native buttons: focusable, activated with Enter or Space, and visibly focused. Upcoming and current steps are not interactive.",
    "In forced-colors mode markers keep their state through border style and Highlight fills.",
    "Give the Stepper an `aria-label` when the page has more than one process on screen.",
  ],
  cssVars: {
    "--jp-stepper-marker-size": "Diameter of the step markers. Defaults to --jp-control-sm.",
  },
  usage: {
    do: [
      "Keep step labels to one to three words and put detail in `description`.",
      "Use `error` on a step with unresolved problems after the user moved on.",
      "Use `vertical` when steps have descriptions or the container is narrow.",
    ],
    dont: [
      "Don't use a Stepper for navigation between unrelated pages; use SubNav or Tabs.",
      "Don't allow jumping to upcoming steps; they are not interactive on purpose.",
      "Don't use more than about seven steps; split the process.",
    ],
  },
  related: ["Progress", "Tabs", "Pagination"],
  playground: {
    props: { current: 1, orientation: "horizontal", "aria-label": "Checkout progress" },
  },
});
