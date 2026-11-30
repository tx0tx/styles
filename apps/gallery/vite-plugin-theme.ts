import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

const VIRTUAL_ID = "virtual:jp-theme";
const RESOLVED_ID = `\0${VIRTUAL_ID}`;
const THEME_CLASS = /\.(jp-theme-[a-z0-9-]+)/;

/** Serves a theme stylesheet and its `.jp-theme-<name>` class as `virtual:jp-theme`. */
export function themePlugin(options: { cssFile?: string }): Plugin {
  const { cssFile } = options;
  return {
    name: "jp-theme",
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined;
      if (!cssFile) return "export const className = undefined;";
      this.addWatchFile(cssFile);
      const match = THEME_CLASS.exec(readFileSync(cssFile, "utf8"));
      if (!match?.[1])
        throw new Error(
          `${cssFile} has no .jp-theme-<name> class: build it with jp-styles theme build`,
        );
      return `import ${JSON.stringify(cssFile)};\nexport const className = ${JSON.stringify(match[1])};`;
    },
  };
}
