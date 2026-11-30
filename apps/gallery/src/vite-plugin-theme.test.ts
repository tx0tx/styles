import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { themePlugin } from "../vite-plugin-theme.ts";

type Hooks = {
  resolveId(id: string): string | undefined;
  load(this: { addWatchFile(file: string): void }, id: string): string | undefined;
};

function cssFileWith(css: string): string {
  const file = join(mkdtempSync(join(tmpdir(), "jp-theme-css-")), "theme.css");
  writeFileSync(file, css);
  return file;
}

describe("themePlugin", () => {
  it("imports the theme stylesheet and exports its class", () => {
    const cssFile = cssFileWith(".jp-theme-acme {\n  --jp-accent-hue: 30;\n}\n");
    const hooks = themePlugin({ cssFile }) as unknown as Hooks;
    const context = { addWatchFile: vi.fn() };
    expect(hooks.load.call(context, "\0virtual:jp-theme")).toBe(
      `import ${JSON.stringify(cssFile)};\nexport const className = "jp-theme-acme";`,
    );
    expect(context.addWatchFile).toHaveBeenCalledWith(cssFile);
    expect(context.addWatchFile).toHaveBeenCalledTimes(1);
    expect(hooks.resolveId("virtual:jp-theme")).toBe("\0virtual:jp-theme");
  });

  it("serves no theme by default", () => {
    const hooks = themePlugin({}) as unknown as Hooks;
    const context = { addWatchFile: vi.fn() };
    expect(hooks.load.call(context, "\0virtual:jp-theme")).toBe(
      "export const className = undefined;",
    );
    expect(context.addWatchFile).toHaveBeenCalledTimes(0);
  });

  it("rejects a stylesheet without a theme class", () => {
    const cssFile = cssFileWith(".card { color: red; }");
    const hooks = themePlugin({ cssFile }) as unknown as Hooks;
    const context = { addWatchFile: vi.fn() };
    expect(() => hooks.load.call(context, "\0virtual:jp-theme")).toThrow(
      `${cssFile} has no .jp-theme-<name> class: build it with jp-styles theme build`,
    );
  });
});
