import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Divider",
  category: "layout",
  description:
    'A horizontal or vertical rule that separates groups of content, with an optional centred label such as "or".',
  parts: ["Divider"],
  a11y: [
    'Without a label it renders role="separator" with aria-orientation, so assistive technology announces the boundary.',
    "With a label it is plain content: the role is dropped because separator children are presentational, and the visible text would otherwise be hidden from screen readers.",
    "Don't use Divider for decoration alone; spacing is usually enough.",
  ],
  cssVars: {
    "--jp-divider-color": "Rule colour. Defaults to --jp-color-border.",
  },
  usage: {
    do: ["Use a vertical Divider inside an Inline to separate toolbar groups."],
    dont: ["Don't stack a Divider next to a heading that already has a border."],
  },
  related: ["Stack", "Inline"],
  playground: {},
});
