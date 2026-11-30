import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "Drawer",
  category: "overlays",
  description:
    "The library's slide-out: a panel that enters from the start, end, top or bottom edge for navigation, filters or a detail view, and can be swiped away. Use Sheet for the small-screen bottom variant with a drag handle and snap heights.",
  parts: [
    "Drawer",
    "DrawerTrigger",
    "DrawerContent",
    "DrawerHeader",
    "DrawerTitle",
    "DrawerDescription",
    "DrawerBody",
    "DrawerFooter",
    "DrawerClose",
  ],
  a11y: [
    "A modal drawer behaves as a dialog: focus moves in when it opens, is trapped, and returns to the trigger when it closes; the page behind is inert.",
    "Escape closes the drawer, as does a click on the backdrop, the close button, or swiping it toward its edge.",
    'With `modal={false}` the page stays interactive and no backdrop is shown; focus is not trapped, so keep the trigger reachable. `modal="trap-focus"` keeps focus inside without a backdrop.',
    "DrawerTitle is required: it names the drawer. DrawerDescription is optional.",
    "The close button's name comes from `closeLabel`; translate it with the rest of the UI.",
    "`start` and `end` follow the reading direction from `DirectionProvider` (exported by this package); wrap right-to-left apps in it as well as setting `dir`.",
  ],
  cssVars: {
    "--jp-drawer-radius":
      "Corner radius of the inner edge of top and bottom drawers. Defaults to --jp-radius-lg.",
  },
  usage: {
    do: [
      "Use a drawer for secondary tasks that keep the page in view: filters, settings, a record's details.",
      'Use `side="start"` for navigation and `side="end"` for details and settings.',
      "Use Sheet instead on small screens when content should sit low and reachable by thumb.",
    ],
    dont: [
      "Don't use a drawer for a short yes/no question; use AlertDialog or Dialog.",
      "Don't put essential, always-needed content in a non-modal drawer that users can lose.",
    ],
  },
  related: ["Sheet", "Dialog", "Popover"],
  playground: { props: { side: "end" } },
});
