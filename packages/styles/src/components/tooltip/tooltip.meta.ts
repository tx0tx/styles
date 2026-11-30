import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Tooltip",
  category: "overlays",
  description:
    "A short text hint that appears when a control is hovered or keyboard-focused, such as the name of an icon-only button. It never holds interactive content.",
  parts: ["Tooltip", "TooltipProvider", "TooltipTrigger", "TooltipContent"],
  a11y: [
    "The tooltip opens on hover and on keyboard focus, and closes on blur, on pointer leave and on Escape. Escape does not close anything else.",
    "While open, the tooltip is linked to its trigger with aria-describedby and has role=tooltip, so screen readers read it after the trigger's name. It is not announced while closed, so never put essential information in it, and the trigger must still have its own accessible name.",
    "Do not use a tooltip for essential information. Touch devices and many assistive technologies never show it. Put anything the user needs in visible text, or use Popover.",
    "An icon-only trigger needs its own accessible name (`aria-label`); the tooltip is a supplement, not the name.",
    "Tooltip content cannot be focused or clicked. If it needs a link or button, use Popover or HoverCard.",
  ],
  cssVars: {
    "--jp-tooltip-radius": "Corner radius. Defaults to --jp-radius-sm.",
  },
  usage: {
    do: [
      "Wrap a group of icon buttons in one TooltipProvider so neighbouring tooltips open instantly.",
      "Keep the text to a few words; name the action, not the icon.",
      "Show a keyboard shortcut in the text when the control has one.",
    ],
    dont: [
      "Don't put links, buttons or form fields in a tooltip.",
      "Don't repeat the trigger's visible label; add information or leave the tooltip out.",
      "Don't rely on a tooltip to explain an error or a disabled state.",
    ],
  },
  related: ["Popover", "HoverCard"],
});
