import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "SearchInput",
  category: "forms",
  description:
    "A text field for searching, with a leading icon, a clear button, an Enter-to-search callback and an optional loading state. It is an Input underneath, so it lines up with other controls.",
  a11y: [
    "Renders <input type=search> (role=searchbox). Needs a label: a <label htmlFor>, a Field with FieldLabel, or `aria-label`.",
    'Enter calls `onSearch` with the text. Escape clears it, and the clear button (named by `clearLabel`, "Clear search" by default) does the same and returns focus to the field.',
    "The clear button only exists while there is text to clear; the browser's built-in clear control is hidden so there is one.",
    'While `loading`, the input has aria-busy and a role=status region announces `loadingLabel` ("Searching" by default); translate both labels.',
    "The leading icon is decorative and hidden from screen readers.",
  ],
  cssVars: {},
  usage: {
    do: [
      'Wrap it in a <form role="search"> or a search landmark when it searches the whole page or site.',
      "Use `loading` only while a request is in flight, and keep results visible.",
    ],
    dont: ["Don't rely on the placeholder as the label."],
  },
  related: ["Input", "Field"],
  playground: { props: { placeholder: "Search", "aria-label": "Search" } },
});
