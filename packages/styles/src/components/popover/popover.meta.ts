import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Popover",
  category: "overlays",
  description:
    "A floating panel anchored to a button, for content that needs interaction or more room than a tooltip: a small form, a colour picker, a list of options. It opens on press and can hold focusable controls.",
  parts: [
    "Popover",
    "PopoverTrigger",
    "PopoverContent",
    "PopoverTitle",
    "PopoverDescription",
    "PopoverClose",
  ],
  a11y: [
    "The trigger is a button with aria-expanded and aria-controls; Enter and Space toggle the popover.",
    "Focus moves into the popover when it opens and returns to the trigger when it closes. Tab leaves a non-modal popover and closes it once focus moves outside.",
    "Escape closes the popover, as does a press outside it.",
    "The panel has role=dialog. Add a PopoverTitle (or an `aria-label` on PopoverContent) so it has a name.",
    "`openOnHover` is an enhancement: keyboard and touch users still open the popover with a press, so never make hover the only way in.",
    "The close button's name comes from the PopoverClose `label` prop; translate it with the rest of the UI.",
  ],
  cssVars: {
    "--jp-popover-radius": "Corner radius. Defaults to --jp-radius-lg.",
  },
  usage: {
    do: [
      "Use it for content the user acts on: fields, buttons, links.",
      "Use `openOnHover` on an info icon so the explanation also works by keyboard and touch.",
      "Pick `side` for the room you have; it flips automatically at the screen edge.",
    ],
    dont: [
      "Don't use it for a one-line label on hover; use Tooltip.",
      "Don't use it for a menu of commands or a required decision; use a menu or AlertDialog.",
    ],
  },
  related: ["Tooltip", "HoverCard", "Dialog"],
  playground: { props: { modal: false } },
});
