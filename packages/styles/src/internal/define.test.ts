import { describe, expect, it } from "vitest";
import { type ComponentMeta, stylesheetFor } from "./define.ts";

describe("stylesheetFor", () => {
  it("maps chart entries, marketing sections and everything else to their sheets", () => {
    const metas: Array<Pick<ComponentMeta, "entry" | "category">> = [
      { entry: "charts", category: "charts" },
      { entry: "charts/financial", category: "charts" },
      { category: "marketing" },
      { category: "forms" },
    ];
    expect(metas.map((meta) => stylesheetFor(meta))).toEqual([
      "charts",
      "charts",
      "marketing",
      "styles",
    ]);
  });
});
