import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Switch",
  category: "forms",
  description:
    "A setting that is on or off and takes effect as soon as it is flipped, such as notifications or a feature toggle.",
  a11y: [
    "Renders role=switch with aria-checked. Space toggles it.",
    "Pass the label as children: it shares one <label> with the track, so clicking the text toggles it. Without children, set `aria-label`.",
    "State is shown by the thumb's position and the track colour, and by a border and fill in forced-colors mode, never by colour alone.",
    "Inside a Field it is described by the Field's hint and error text.",
  ],
  cssVars: {},
  usage: {
    do: [
      'Label it with the setting\'s name, not with the action ("Notifications", not "Turn on notifications").',
      "Apply the change immediately.",
    ],
    dont: ["Don't use a switch for a choice that only applies after a submit; use Checkbox."],
  },
  related: ["Checkbox", "RadioGroup"],
  playground: { children: "Push notifications" },
});
