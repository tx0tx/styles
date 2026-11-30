import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Dialog",
  category: "overlays",
  description:
    "A modal window that asks for a decision or a short task, such as a confirmation or a small form. The page behind is inert until it closes.",
  parts: [
    "Dialog",
    "DialogTrigger",
    "DialogContent",
    "DialogHeader",
    "DialogTitle",
    "DialogDescription",
    "DialogBody",
    "DialogFooter",
    "DialogClose",
  ],
  a11y: [
    "Focus moves into the dialog when it opens, is trapped while it is open and returns to the trigger when it closes.",
    "Escape and a click on the backdrop close it.",
    "DialogTitle is required: it names the dialog. DialogDescription is announced when the dialog opens.",
    "The close button's name comes from `closeLabel`; translate it with the rest of the UI.",
    "Background content is hidden from assistive technology while a modal dialog is open.",
  ],
  cssVars: {
    "--jp-dialog-radius": "Corner radius. Defaults to --jp-radius-lg.",
  },
  usage: {
    do: [
      "Put the primary action last in DialogFooter.",
      'Use tone="danger" on the confirming Button for destructive actions.',
    ],
    dont: [
      "Don't open a dialog without a user action.",
      "Don't use a dialog for long, multi-step flows; use a page.",
    ],
  },
  related: ["Button"],
  playground: {},
});
