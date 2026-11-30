import type { Plugin } from "vite";

const VIRTUAL_ID = "virtual:jp-brand";
const RESOLVED_ID = `\0${VIRTUAL_ID}`;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/** Serves one export of a brand module as the default export of `virtual:jp-brand`. */
export function brandPlugin(options: { module: string; exportName: string }): Plugin {
  const { module, exportName } = options;
  if (!IDENTIFIER.test(exportName)) {
    throw new Error(`brand export "${exportName}" is not an identifier`);
  }
  return {
    name: "jp-brand",
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined;
      return `export { ${exportName} as default } from ${JSON.stringify(module)};`;
    },
  };
}
