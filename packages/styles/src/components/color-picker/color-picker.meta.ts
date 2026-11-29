import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ColorPicker",
  category: "forms",
  description:
    "A swatch button that opens a popup for choosing a colour: a saturation and lightness area, a hue slider, a validated hex field and optional preset swatches. The value is a hex string.",
  parts: ["ColorPicker"],
  a11y: [
    "Needs a label: point a <label htmlFor> at the picker's `id`, or pass `aria-label`.",
    "The area and the hue track are ARIA sliders. On the area, Left and Right change saturation, Up and Down change lightness, PageUp and PageDown change lightness by 10, Home and End set saturation to 0 and 100. On the hue slider, arrows step by 1, PageUp and PageDown by 10, Home and End jump to 0 and 360. Shift multiplies arrow steps by 10.",
    "The area's spoken value says both saturation and lightness; the hex field and presets give a non-pointer route to any exact colour.",
    "The hex field accepts 3 or 6 digits with or without `#` and shows an invalid state while the text cannot be read as a colour; it never changes the colour until the text is valid.",
    "Preset swatches are buttons named by their hex code and report `aria-pressed`. Every other string is in `labels` for translation.",
    "Colour is never the only cue: the trigger prints the hex value next to the swatch.",
  ],
  cssVars: {
    "--jp-color-picker-radius":
      "Corner radius of the trigger and popup. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Offer `presets` for the brand colours people usually want.",
      "Store the value as the hex string you receive.",
    ],
    dont: [
      "Don't use for choosing from a few named options; use a Select or radios.",
      "Don't rely on the picker alone for text colour; check contrast separately.",
    ],
  },
  related: ["Input", "Select"],
});
