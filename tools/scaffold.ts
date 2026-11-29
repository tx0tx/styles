/**
 * Creates a new component folder with every file the pipeline expects.
 * Usage: node tools/scaffold.ts <kebab-name> <category>
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CATEGORIES, type Category } from "../packages/styles/src/internal/define.ts";
import { COMPONENTS_DIR, fail } from "./lib.ts";

const [slug, category] = process.argv.slice(2);
if (!slug || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(slug))
  fail("NAME must be kebab-case, e.g. date-picker");
if (!category || !CATEGORIES.includes(category as Category))
  fail(`CATEGORY must be one of: ${CATEGORIES.join(", ")}`);

const dir = join(COMPONENTS_DIR, slug);
if (existsSync(dir)) fail(`components/${slug} already exists`);

const name = slug
  .split("-")
  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  .join("");

const files: Record<string, string> = {
  [`${slug}.tsx`]: `import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

export interface ${name}Props extends ComponentPropsWithoutRef<"div"> {
  /**
   * Control size.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
}

/** TODO: one sentence saying what ${name} is for. */
export const ${name} = forwardRef<HTMLDivElement, ${name}Props>(function ${name}(
  { size = "md", className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx("jp-${slug}", className)} data-size={size} {...rest} />;
});
`,
  [`${slug}.css`]: `.jp-${slug} {
  color: var(--jp-color-fg);
  font-family: var(--jp-font-sans);
}
`,
  [`${slug}.meta.ts`]: `import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "${name}",
  category: "${category}",
  description: "TODO: what it is and when to reach for it.",
  a11y: ["TODO: keyboard behaviour, roles, and what the caller must supply."],
});
`,
  [`${slug}.examples.tsx`]: `import { ${name} } from "./${slug}.tsx";

export function Basic() {
  return <${name}>${name}</${name}>;
}
`,
  "index.ts": `export { ${name}, type ${name}Props } from "./${slug}.tsx";
`,
};

mkdirSync(dir);
for (const [file, content] of Object.entries(files)) writeFileSync(join(dir, file), content);
console.log(`scaffolded components/${slug}: ${Object.keys(files).join(", ")}`);
