import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Kanban",
  category: "data-display",
  description:
    "A board of columns and cards that users reorder by keyboard or by dragging. You own the `columns` data and update it from `onChange`.",
  parts: ["Kanban", "KanbanColumn", "KanbanCard"],
  a11y: [
    "Every card is a button, so it is reachable with Tab. Space or Enter picks it up (aria-pressed becomes true), Arrow Left and Right move it between columns, Arrow Up and Down reorder it, Enter or Space drops it and Escape cancels. Leaving the card cancels the move. In a right-to-left layout Arrow Left and Right swap.",
    "A polite live region announces the card, column and position on pick-up, after each move, on drop and on cancel. Replace all four messages through `announcements` to translate them; `instructions` is the how-to text every card is described by.",
    "Columns are labelled sections with real headings (set `headingLevel`) and cards are list items, so the structure is readable without dragging.",
    "Pointer dragging uses native HTML drag and drop, which is not available to touch or keyboard users; the keyboard path is the accessible equivalent. Provide another way to move cards, such as a Menu, on touch-only apps.",
    "Picked-up and drop-target states use a border and shadow plus the Highlight system colour in forced-colors mode.",
  ],
  cssVars: {
    "--jp-kanban-column-width": "Width of a column. Defaults to 20rem.",
    "--jp-kanban-radius": "Corner radius of a column. Defaults to --jp-radius-lg.",
  },
  usage: {
    do: [
      "Keep ids stable and unique across the whole board; they identify cards while they move.",
      "Persist the array passed to `onChange`; it is called once per drop, not on every keypress.",
    ],
    dont: [
      "Don't put interactive controls inside card titles or descriptions; the card is already a button.",
      "Don't rely on dragging alone for touch devices.",
    ],
  },
  related: ["Card", "List", "Tree"],
});
