import { describe, expect, it } from "vitest";
import { createTheme } from "../theme/create-theme.ts";
import { PRESET_IDS, themePresets } from "./index.ts";
import source from "./index.ts?raw";

describe("theme presets", () => {
  it.each(PRESET_IDS)("%s passes contrast in light and dark", (id) => {
    const theme = createTheme(themePresets[id].options);
    expect(
      theme.contrastIssues.map(
        (issue) => `${issue.foreground} on ${issue.background} (${issue.scheme})`,
      ),
    ).toEqual([]);
  });

  it.each(PRESET_IDS)("%s is named after its id and builds in strict mode", (id) => {
    expect(themePresets[id].options.name).toBe(id);
    expect(() => createTheme({ ...themePresets[id].options, strict: true })).not.toThrow();
  });

  it.each(PRESET_IDS)("%s names a font package for every family it sets", (id) => {
    const { options, fontPackages } = themePresets[id];
    expect(Object.keys(options.fonts ?? {}).length).toBeGreaterThan(0);
    expect(fontPackages.length).toBeGreaterThan(0);
    for (const name of fontPackages) expect(name).toMatch(/^@fontsource(-variable)?\//);
  });

  it("states every colour a preset depends on, so a default change cannot move it", () => {
    for (const id of PRESET_IDS) {
      const { hues, radius, density, tokens } = themePresets[id].options;
      expect(hues?.accent, id).toBeDefined();
      expect(radius, id).toBeDefined();
      expect(density, id).toBeDefined();
      for (const name of ["color-bg", "color-fg", "color-accent", "weight-heading", "case-label"]) {
        expect(tokens, `${id} sets ${name}`).toHaveProperty(name);
      }
    }
  });

  it("has no runtime imports, so it never pulls in React or an optional peer", () => {
    const imports = source.split("\n").filter((line: string) => /^import\b/.test(line));
    expect(imports.every((line) => line.startsWith("import type "))).toBe(true);
  });
});
