import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Collapsible",
  category: "data-display",
  description:
    'One region that a trigger shows and hides, such as "Advanced options" or a long list\'s overflow. Use Accordion for a set of related sections.',
  parts: ["Collapsible", "CollapsibleTrigger", "CollapsibleContent"],
  a11y: [
    "The trigger is a <button> with aria-expanded and aria-controls; Space and Enter toggle it.",
    "The chevron is decorative and hidden from assistive technology.",
    "Closed content is removed from the DOM and the accessibility tree unless `keepMounted` is set.",
    "The height animation is switched off under prefers-reduced-motion.",
  ],
  cssVars: {
    "--jp-collapsible-radius": "Corner radius of the trigger. Defaults to --jp-radius-md.",
  },
  usage: {
    do: ['Word the trigger as the thing revealed, not "Click here".'],
    dont: ["Don't use it for a group of related sections; use Accordion."],
  },
  related: ["Accordion"],
});
