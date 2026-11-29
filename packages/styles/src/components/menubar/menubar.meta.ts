import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Menubar",
  category: "navigation",
  description:
    "A horizontal bar of menus in the style of a desktop app's File, Edit and View bar. Use it for apps with many commands; use Menu for a single dropdown.",
  parts: ["Menubar", "MenubarMenu", "MenubarTrigger", "MenubarContent"],
  a11y: [
    "The bar has role menubar: give it an `aria-label`. Only one trigger is in the tab order; ArrowLeft and ArrowRight move between triggers.",
    "ArrowDown, Enter or Space on a trigger opens its menu with focus on the first item.",
    "While a menu is open, ArrowLeft and ArrowRight switch to the neighbouring menu, and hovering another trigger opens that menu.",
    "Items follow Menu: arrow keys, typeahead, Enter or Space to run, Escape to close and return focus to the trigger.",
    "Show shortcuts with MenuShortcut as a hint only; bind the keys in your app.",
  ],
  cssVars: {
    "--jp-menubar-radius": "Corner radius of the bar. Defaults to --jp-radius-md.",
  },
  usage: {
    do: [
      "Use the item, group, checkbox, radio and submenu parts from Menu inside MenubarContent.",
      "Keep top-level labels to one short word each.",
    ],
    dont: [
      "Don't use it for website navigation; use NavigationMenu.",
      "Don't put actions directly on the bar; every entry opens a menu.",
    ],
  },
  related: ["Menu", "ContextMenu", "NavigationMenu"],
});
