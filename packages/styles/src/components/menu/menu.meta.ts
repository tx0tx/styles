import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Menu",
  category: "navigation",
  description:
    "A dropdown list of actions that opens from a button: plain items, links, checkbox and radio items, groups, submenus and shortcut hints. Use it for commands, not for choosing a value; use Select for that.",
  parts: [
    "Menu",
    "MenuTrigger",
    "MenuContent",
    "MenuItem",
    "MenuLinkItem",
    "MenuGroup",
    "MenuGroupLabel",
    "MenuSeparator",
    "MenuCheckboxItem",
    "MenuRadioGroup",
    "MenuRadioItem",
    "MenuSubmenu",
    "MenuSubmenuTrigger",
    "MenuShortcut",
  ],
  a11y: [
    "The trigger is a button with aria-haspopup and aria-expanded; the popup has role menu and takes its name from the trigger.",
    "Enter, Space or ArrowDown on the trigger opens it. Arrow keys move between items, Home and End jump, typing jumps to a match, Enter or Space runs the item and Escape closes it.",
    "ArrowRight (ArrowLeft in right-to-left layouts) opens a submenu and the opposite key closes it.",
    "Checkbox and radio items expose menuitemcheckbox and menuitemradio with their checked state.",
    "MenuShortcut is a visual hint only and does not bind the key; bind it in your app and, where useful, add aria-keyshortcuts to the item.",
    "Danger items rely on position and wording as well as colour: label them with the action, such as Delete.",
    "Focus returns to the trigger when the menu closes.",
  ],
  cssVars: {
    "--jp-menu-radius": "Corner radius of the popup. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Pass a Button through `render` on MenuTrigger so the trigger matches the rest of the page.",
      'Use tone="danger" on destructive items and put them last, after a MenuSeparator.',
      "Give each MenuRadioGroup a MenuGroupLabel so the choices are named.",
    ],
    dont: [
      "Don't hide the only way to reach a primary action inside a menu.",
      "Don't use it to pick a form value; use Select.",
      "Don't nest more than one level of submenus.",
    ],
  },
  related: ["ContextMenu", "Menubar", "Select", "Popover", "Kbd"],
  playground: { props: { modal: true } },
});
