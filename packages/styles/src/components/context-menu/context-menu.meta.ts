import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "ContextMenu",
  category: "navigation",
  description:
    "A menu that opens at the pointer on right-click or long press over a region, for secondary actions on that region. It shares every item part with Menu.",
  parts: [
    "ContextMenu",
    "ContextMenuTrigger",
    "ContextMenuContent",
    "ContextMenuItem",
    "ContextMenuLinkItem",
    "ContextMenuGroup",
    "ContextMenuGroupLabel",
    "ContextMenuSeparator",
    "ContextMenuCheckboxItem",
    "ContextMenuRadioGroup",
    "ContextMenuRadioItem",
    "ContextMenuSubmenu",
    "ContextMenuSubmenuTrigger",
    "ContextMenuShortcut",
  ],
  a11y: [
    "A pointer gesture alone is not accessible: every action in a context menu must also be reachable another way, such as a visible button or a Menu on the same item.",
    "Opens on the contextmenu event. Browsers also send it for the Menu key and Shift+F10 on a focused element, so give a trigger that should be keyboard reachable tabIndex={0}.",
    "The popup has role menu; give it an `aria-label` because there is no trigger button to name it.",
    "Arrow keys move between items, Enter or Space runs the item, ArrowRight opens a submenu and Escape closes the menu.",
    "Focus returns to the trigger region when the menu closes.",
  ],
  usage: {
    do: [
      "Offer the same actions through a visible control as well.",
      "Use the item parts from Menu inside it: they are re-exported here with the ContextMenu prefix.",
    ],
    dont: [
      "Don't make a context menu the only way to reach an action.",
      "Don't put it over text fields where people expect the browser's own cut and paste menu.",
    ],
  },
  related: ["Menu", "Menubar"],
});
