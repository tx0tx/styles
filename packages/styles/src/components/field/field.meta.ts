import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Field",
  category: "forms",
  description:
    "Connects a label, hint and error message to the control inside it: the label's htmlFor, aria-describedby and the invalid state are wired for you. Works with Input, Select and every other control in the library.",
  parts: ["Field", "FieldLabel", "FieldHint", "FieldError"],
  a11y: [
    "FieldLabel renders a <label htmlFor> pointing at the control, so clicking it focuses the control and the label is its accessible name.",
    "FieldHint and FieldError get ids that are added to the control's aria-describedby only while they are rendered, so a screen reader reads them when the control is focused.",
    "FieldError renders only while the Field is invalid, and its text is not announced on its own: move focus to the control (or use FormErrorSummary) after a failed submit.",
    "`required` sets the required state on the control; the asterisk is hidden from screen readers so it is not announced twice.",
    "Checkbox, Switch, RadioGroup, CheckboxGroup, Slider and RangeSlider have no single element a <label for> can target, so inside a Field they are named with aria-labelledby pointing at FieldLabel instead. For a group of related controls, prefer Fieldset.",
    "FieldHint and FieldError placed directly in the Field (or inside plain elements and fragments) are linked in the server-rendered HTML. One returned by your own component is linked after hydration.",
  ],
  cssVars: {},
  usage: {
    do: [
      "Pass Field a function child and spread its argument onto Input and Select: `<Input {...control} />`.",
      "Controls from this library (Textarea, NumberInput, SearchInput, Checkbox, Switch, Slider, RangeSlider, RadioGroup) need no spreading.",
      "For your own control, call `useFieldControlProps()` inside it and spread the result.",
      "Set `name` on Fields inside a Form so errors from the Form's `errors` map reach them.",
    ],
    dont: [
      "Don't put placeholder text in place of a FieldLabel.",
      "Don't wrap several controls in one Field; use Fieldset for a group.",
    ],
  },
  related: ["Fieldset", "Form", "Input", "Select"],
});
