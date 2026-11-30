import type { ComponentMeta } from "../packages/styles/src/internal/define.ts";

/** Reads the composed JSX out of a `<slug>.playground.tsx` file (see the component contract). */
const SHAPE =
  /^export function Playground\(props: (\w+)\) \{\n {2}return \(\n([\s\S]*?)\n {2}\);\n\}$/m;

export function extractPlaygroundJsx(slug: string, rootName: string, source: string): string {
  const match = SHAPE.exec(source);
  if (!match || match[1] !== `${rootName}Props`)
    throw new Error(
      `${slug}.playground.tsx must export \`export function Playground(props: ${rootName}Props)\` whose body is one \`return ( … );\``,
    );
  const jsx = match[2] ?? "";
  if (jsx.split("{...props}").length - 1 !== 1)
    throw new Error(
      `${slug}.playground.tsx must spread {...props} exactly once, on the ${rootName} element`,
    );
  return jsx
    .split("\n")
    .map((line) => line.replace(/^ {1,4}/, ""))
    .join("\n");
}

/** The problem with a multi-part component whose playground would render its root alone, if any. */
export function bareRootPlayground(
  slug: string,
  meta: ComponentMeta,
  hasPlaygroundFile: boolean,
): string | undefined {
  const multiPart = (meta.parts?.length ?? 1) > 1;
  if (!multiPart || !meta.playground || meta.playground.children !== undefined || hasPlaygroundFile)
    return undefined;
  return `${slug}: meta.playground renders ${meta.name} alone; add ${slug}.playground.tsx or set playground.children`;
}
