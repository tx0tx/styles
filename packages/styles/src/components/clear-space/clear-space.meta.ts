import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ClearSpace",
  category: "brand",
  description:
    "Shows the protected empty zone around a logo, drawn to scale with a dashed outline. Use it in brand books next to the clear-space rule.",
  parts: ["ClearSpace"],
  a11y: [
    "Renders a <figure>; give the artwork inside an accessible name, or hide it and let the caption describe the rule.",
    "The zone is decorative; state the rule in `caption` or nearby text.",
  ],
  cssVars: {
    "--jp-clear-space-size": "Width of the zone. Set by `space`; defaults to --jp-space-6.",
  },
  usage: {
    do: ["Set `space` from the artwork's own size, e.g. half the rendered mark height."],
    dont: ["Don't use ClearSpace as a general frame for images."],
  },
  related: ["Logo"],
});
