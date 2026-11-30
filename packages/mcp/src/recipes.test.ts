import type { Manifest } from "@jplimack/styles";
import { describe, expect, it } from "vitest";
import manifest from "../../styles/manifest.generated.json" with { type: "json" };
import { validateUsage } from "./validate.ts";

const typed = manifest as Manifest;

describe.each(typed.recipes)("recipe $slug", (recipe) => {
  it("passes styles_validate_usage", () => {
    const { checked, unparsed, issues } = validateUsage(typed, recipe.code);
    expect(issues).toEqual([]);
    expect(unparsed).toEqual([]);
    expect(checked.length).toBeGreaterThan(0);
  });
});
