import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Palette",
  category: "brand",
  description:
    "A named list of colour swatches, as a responsive grid of cards or as one ramp of equal steps.",
  parts: ["Palette"],
  a11y: [
    "Announced as a list named by `label`, so screen readers give the count.",
    "Each child becomes a list item; pass ColorSwatch children with their values as text.",
  ],
  cssVars: {
    "--jp-palette-min":
      "Minimum column width. Defaults to 14rem for cards and 4rem for a ramp (space tokens).",
  },
  usage: {
    do: ["Use `ramp` for the twelve steps of one hue, `cards` for named brand colours."],
    dont: ["Don't mix compact and card swatches in one palette."],
  },
  related: ["ColorSwatch"],
});
