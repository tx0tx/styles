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
