import { describe, expect, it } from "vitest";
import type { ComponentMeta } from "../packages/styles/src/internal/define.ts";
import { bareRootPlayground, extractPlaygroundJsx } from "./playground-source.ts";

const drawer: ComponentMeta = {
  name: "Drawer",
  category: "overlays",
  description: "A panel that slides in from an edge.",
  parts: ["Drawer", "DrawerTrigger"],
  a11y: ["Focus moves into the panel when it opens."],
  playground: { props: { side: "end" } },
};
const { playground: _unused, ...withoutPlayground } = drawer;

const SHAPE_ERROR =
  "dialog.playground.tsx must export `export function Playground(props: DialogProps)` whose body is one `return ( … );`";
const SPREAD_ERROR =
  "dialog.playground.tsx must spread {...props} exactly once, on the Dialog element";
const GOOD =
  "export function Playground(props: DialogProps) {\n  return (\n    <Dialog {...props}>\n      <DialogTrigger>Open</DialogTrigger>\n    </Dialog>\n  );\n}\n";

describe("extractPlaygroundJsx", () => {
  it("extracts the JSX returned by Playground", () => {
    expect(extractPlaygroundJsx("dialog", "Dialog", GOOD)).toBe(
      "<Dialog {...props}>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>",
    );
  });

  it("rejects a file without the Playground signature", () => {
    const source = "export function Other() {}\n";
    expect(() => extractPlaygroundJsx("dialog", "Dialog", source)).toThrow(SHAPE_ERROR);
  });

  it("rejects statements before the return", () => {
    const source = GOOD.replace("{\n  return (", "{\n  const x = 1;\n  return (");
    expect(() => extractPlaygroundJsx("dialog", "Dialog", source)).toThrow(SHAPE_ERROR);
  });

  it("rejects a parameter typed for another part", () => {
    const source = GOOD.replace("DialogProps", "TabsProps");
    expect(() => extractPlaygroundJsx("dialog", "Dialog", source)).toThrow(SHAPE_ERROR);
  });

  it("rejects JSX without a props spread", () => {
    const source = GOOD.replace(" {...props}", "");
    expect(() => extractPlaygroundJsx("dialog", "Dialog", source)).toThrow(SPREAD_ERROR);
  });

  it("rejects JSX with two props spreads", () => {
    const source = GOOD.replace("<DialogTrigger>", "<DialogTrigger {...props}>");
    expect(() => extractPlaygroundJsx("dialog", "Dialog", source)).toThrow(SPREAD_ERROR);
  });
});

describe("bareRootPlayground", () => {
  it("flags a multi-part bare-root playground", () => {
    expect(bareRootPlayground("drawer", drawer, false)).toBe(
      "drawer: meta.playground renders Drawer alone; add drawer.playground.tsx or set playground.children",
    );
  });

  it("accepts a playground file", () => {
    expect(bareRootPlayground("drawer", drawer, true)).toBeUndefined();
  });

  it("accepts playground children", () => {
    expect(
      bareRootPlayground("drawer", { ...drawer, playground: { children: "Open" } }, false),
    ).toBeUndefined();
  });

  it("accepts a single-part component", () => {
    expect(bareRootPlayground("drawer", { ...drawer, parts: ["Drawer"] }, false)).toBeUndefined();
  });

  it("accepts a component without a playground", () => {
    expect(bareRootPlayground("drawer", withoutPlayground, false)).toBeUndefined();
  });
});
