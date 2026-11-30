import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Accordion",
  category: "data-display",
  description:
    "Headed sections that expand and collapse, one at a time or several together. Use it for FAQs and long settings pages where users scan headings.",
  parts: ["Accordion", "AccordionItem", "AccordionTrigger", "AccordionContent"],
  a11y: [
    "Each trigger is a <button> inside a heading, with aria-expanded and aria-controls managed by Base UI. Set `headingLevel` so the headings fit the page outline.",
    "Tab moves between triggers; Space and Enter toggle the focused one. There is no roving arrow-key focus, following the current WAI-ARIA accordion guidance.",
    "The chevron is decorative; open state is exposed through aria-expanded, not the rotation.",
    "The height animation is switched off under prefers-reduced-motion.",
    "Collapsed content is removed from the DOM and the accessibility tree unless `keepMounted` is set.",
  ],
  cssVars: {
    "--jp-accordion-radius": "Corner radius of the outer frame. Defaults to --jp-radius-lg.",
  },
  usage: {
    do: [
      "Set `multiple` when users compare sections; leave it off when they read one at a time.",
      "Give items stable `value`s when you control `value`.",
    ],
    dont: [
      "Don't hide content users need to see to complete the task; show it or use Tabs.",
      "Don't put interactive controls inside AccordionTrigger.",
    ],
  },
  related: ["Collapsible", "Tabs"],
  playground: { props: { defaultValue: ["shipping"], style: { maxWidth: "32rem" } } },
});
