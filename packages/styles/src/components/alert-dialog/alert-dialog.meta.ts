import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "AlertDialog",
  category: "overlays",
  description:
    "A blocking question the user must answer before continuing, such as deleting data or discarding changes. Unlike Dialog it ignores outside clicks and has no close button.",
  parts: [
    "AlertDialog",
    "AlertDialogTrigger",
    "AlertDialogContent",
    "AlertDialogHeader",
    "AlertDialogTitle",
    "AlertDialogDescription",
    "AlertDialogFooter",
    "AlertDialogCancel",
    "AlertDialogAction",
  ],
  a11y: [
    "The popup has role=alertdialog, so assistive technology announces it as an urgent question rather than a window.",
    "Focus moves into the dialog when it opens, is trapped while it is open and returns to the trigger when it closes. Put AlertDialogCancel before AlertDialogAction so the safe choice receives focus first.",
    "A click outside the dialog does not close it; the user has to choose Cancel or the action. Escape still closes it and counts as a cancel.",
    "AlertDialogTitle is required and names the dialog. AlertDialogDescription is announced on open and should state the consequence.",
    "Background content is hidden from assistive technology while the dialog is open.",
  ],
  cssVars: {
    "--jp-alert-dialog-radius": "Corner radius. Defaults to --jp-radius-lg.",
  },
  usage: {
    do: [
      'Name the action on the confirming button ("Delete project"), not "OK" or "Yes".',
      "State what is lost in the description, and whether it can be undone.",
      "Keep the default danger tone on AlertDialogAction for destructive choices.",
    ],
    dont: [
      "Don't use it for forms or anything that needs a close button; use Dialog.",
      "Don't ask for confirmation of actions that can be undone; offer undo with a Toast instead.",
    ],
  },
  related: ["Dialog", "Button", "ToastProvider"],
  playground: {},
});
