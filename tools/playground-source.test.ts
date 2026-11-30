import { describe, expect, it } from "vitest";
import { extractPlaygroundJsx } from "./playground-source.ts";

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
