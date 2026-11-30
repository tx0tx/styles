import { describe, expect, it } from "vitest";
import { composeSnippet, formatAttributes } from "./playground-code.ts";

const template = "<Dialog {...props}>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>";

describe("playground code", () => {
  it("replaces the props spread with the current attributes", () => {
    expect(composeSnippet(template, { modal: false, defaultOpen: true })).toBe(
      "<Dialog modal={false} defaultOpen>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>",
    );
  });

  it("drops the spread when no attribute is set", () => {
    expect(composeSnippet(template, {})).toBe(
      "<Dialog>\n  <DialogTrigger>Open</DialogTrigger>\n</Dialog>",
    );
  });

  it("formats each attribute value as JSX", () => {
    expect(
      formatAttributes({
        side: "start",
        label: 'Say "hi"',
        arrow: true,
        modal: false,
        defaultValue: ["list"],
        style: { maxWidth: "32rem" },
        count: 3,
        open: undefined,
        title: "",
      }),
    ).toEqual([
      'side="start"',
      'label={"Say \\"hi\\""}',
      "arrow",
      "modal={false}",
      'defaultValue={["list"]}',
      'style={{"maxWidth":"32rem"}}',
      "count={3}",
    ]);
  });
});
