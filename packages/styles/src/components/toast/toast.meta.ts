import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ToastProvider",
  category: "overlays",
  description:
    "Brief, non-blocking messages that confirm an action or report a background result. Put one ToastProvider and one Toaster near the root, then raise toasts from anywhere with the `useToast()` hook.",
  parts: ["ToastProvider", "Toaster"],
  a11y: [
    "The Toaster is a labelled region that is a polite live region: new toasts are announced after the current speech without moving focus. Set its name with `label`.",
    'Toasts with `tone: "danger"` are raised to `priority: "high"`, which announces them urgently as an alert; every other tone is polite. Override with `priority` when a warning is urgent.',
    "Auto-dismissal pauses while the pointer is over the toasts, while focus is inside them and while the window is not focused, so people have time to read and act. Use `duration: 0` for toasts that need an answer.",
    "F6 jumps focus to the toast region so keyboard users can reach a toast's action and dismiss button; tabbing past the last toast returns focus to where it was. Each toast can be dismissed with its button or by swiping toward a screen edge.",
    "A toast disappears, so never put the only copy of an error or a required next step in one. Mirror failures inline next to the field or section they belong to.",
    "The dismiss button is hidden from assistive technology until the toasts are hovered or focused (F6 reveals it). Its name comes from `closeLabel`; translate it with the rest of the UI.",
    "Toasts animate in and out with transforms; motion collapses to near-instant when the user prefers reduced motion.",
  ],
  cssVars: {
    "--jp-toast-radius": "Corner radius of each toast. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Confirm results the user triggered: saved, copied, sent.",
      "Offer Undo through `action` instead of asking for confirmation first.",
      "Use `useToast().promise` to show progress and the outcome of a background request.",
      "Give a toast an `id` when the same event can repeat, so it updates instead of stacking.",
    ],
    dont: [
      "Don't use a toast for form validation or anything the user must read before continuing.",
      "Don't show more than a couple at once; fewer, shorter messages are read.",
      "Don't use it for a decision; use AlertDialog.",
    ],
  },
  related: ["AlertDialog", "Dialog"],
});
