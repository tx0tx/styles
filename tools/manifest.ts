/**
 * Builds packages/styles/manifest.generated.json: the single description of
 * every component that the gallery, the MCP server and the generated tests read.
 *
 * Sources per component folder:
 *   <slug>.meta.ts       hand-written description, a11y notes, usage guidance
 *   <slug>.tsx           prop names, types, defaults and docs (read from TypeScript)
 *   <slug>.examples.tsx  one exported function per example
 *   <slug>.playground.tsx optional composed playground (see playground-source.ts)
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript-api";
import {
  CATEGORIES,
  type ComponentDoc,
  type ComponentMeta,
  type ExampleDoc,
  type Manifest,
  type PartDoc,
  type PropDoc,
  type RecipeDoc,
  type RecipeMeta,
  stylesheetFor,
} from "../packages/styles/src/internal/define.ts";
import {
  COMPONENTS_DIR,
  componentSlugs,
  fail,
  loadMeta,
  RECIPES_DIR,
  SRC_DIR,
  STYLES_DIR,
} from "./lib.ts";
import { bareRootPlayground, extractPlaygroundJsx } from "./playground-source.ts";

const PACKAGE_NAME = "@jplimack/styles";

/** Source of each public entry point, keyed by the specifier examples are published with. */
const ENTRY_FILES: Record<string, string> = {
  [PACKAGE_NAME]: join(SRC_DIR, "index.ts"),
  [`${PACKAGE_NAME}/charts`]: join(SRC_DIR, "charts/index.generated.ts"),
  [`${PACKAGE_NAME}/charts/financial`]: join(SRC_DIR, "charts/financial/index.generated.ts"),
};

const slugs = componentSlugs();
const program = ts.createProgram(
  [
    ...slugs.map((slug) => join(COMPONENTS_DIR, slug, `${slug}.tsx`)),
    ...Object.values(ENTRY_FILES),
  ],
  {
    target: ts.ScriptTarget.ES2023,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    noEmit: true,
    allowImportingTsExtensions: true,
    skipLibCheck: true,
  },
);
const checker = program.getTypeChecker();

/** Every name each entry point exports; `getExportsOfModule` follows `export *`. */
const entryExports = new Map<string, Set<string>>();
for (const [specifier, file] of Object.entries(ENTRY_FILES)) {
  const source = program.getSourceFile(file);
  const symbol = source && checker.getSymbolAtLocation(source);
  if (!symbol) fail(`cannot read ${file}`);
  entryExports.set(specifier, new Set(checker.getExportsOfModule(symbol).map((s) => s.name)));
}

function isOwnDeclaration(symbol: ts.Symbol): boolean {
  const declarations = symbol.getDeclarations() ?? [];
  return declarations.some(
    (declaration) => !declaration.getSourceFile().fileName.includes("/node_modules/"),
  );
}

function nativeElement(declaration: ts.InterfaceDeclaration): string | undefined {
  const heritage = declaration.heritageClauses?.map((clause) => clause.getText()).join(" ") ?? "";
  return /ComponentPropsWithoutRef<"([a-z0-9]+)">/.exec(heritage)?.[1];
}

function readPart(slug: string, part: string): PartDoc {
  const file = join(COMPONENTS_DIR, slug, `${slug}.tsx`);
  const source = program.getSourceFile(file);
  if (!source) fail(`cannot read ${file}`);
  const moduleSymbol = checker.getSymbolAtLocation(source);
  const propsName = `${part}Props`;
  const propsSymbol =
    moduleSymbol && checker.getExportsOfModule(moduleSymbol).find((s) => s.name === propsName);
  if (!propsSymbol) fail(`components/${slug}/${slug}.tsx must export interface ${propsName}`);
  const declaration = propsSymbol.getDeclarations()?.find(ts.isInterfaceDeclaration);
  const type = checker.getDeclaredTypeOfSymbol(propsSymbol);

  const props = checker
    .getPropertiesOfType(type)
    .filter(isOwnDeclaration)
    .map((prop): PropDoc => {
      const propDeclaration = prop.getDeclarations()?.[0];
      const typeNode =
        propDeclaration && ts.isPropertySignature(propDeclaration)
          ? propDeclaration.type
          : undefined;
      const defaultTag = prop.getJsDocTags(checker).find((tag) => tag.name === "default");
      const description = ts
        .displayPartsToString(prop.getDocumentationComment(checker))
        .replace(/\s+/g, " ");
      const defaultValue = defaultTag ? ts.displayPartsToString(defaultTag.text).trim() : undefined;
      return {
        name: prop.name,
        type: (typeNode?.getText() ?? checker.typeToString(checker.getTypeOfSymbol(prop))).replace(
          /\s+/g,
          " ",
        ),
        required: (prop.flags & ts.SymbolFlags.Optional) === 0,
        ...(defaultValue ? { default: defaultValue } : {}),
        description,
      };
    })
    .sort((a, b) => Number(b.required) - Number(a.required) || a.name.localeCompare(b.name));

  const element = declaration && nativeElement(declaration);
  return { name: part, ...(element ? { element } : {}), props };
}

function titleFromName(name: string): string {
  const words = name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const IMPORT_PATTERN = /^import\s+(type\s+)?\{([^}]+)\}\s+from\s+"([^"]+)";?$/gm;

/** The import path for a component part, e.g. `@jplimack/styles/charts`. */
function importPath(meta: ComponentMeta): string {
  return meta.entry ? `${PACKAGE_NAME}/${meta.entry}` : PACKAGE_NAME;
}

function readExamples(slug: string, pathOf: Map<string, string>): ExampleDoc[] {
  const file = join(COMPONENTS_DIR, slug, `${slug}.examples.tsx`);
  if (!existsSync(file)) fail(`components/${slug} is missing ${slug}.examples.tsx`);
  return readExampleFile(file, `${slug}.examples.tsx`, pathOf);
}

/** A name imported from the library, and whether only its type is imported. */
interface LibraryName {
  name: string;
  typeOnly: boolean;
}

/** A top-level `const`, `type`, `interface` or `function` that is not an example, with its leading comment. */
interface SharedDeclaration {
  name: string;
  text: string;
}

function isExample(statement: ts.Statement): statement is ts.FunctionDeclaration {
  return (
    ts.isFunctionDeclaration(statement) &&
    statement.name !== undefined &&
    /^[A-Z]/.test(statement.name.text) &&
    statement.parameters.length === 0 &&
    (statement.modifiers ?? []).some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
  );
}

function declaredName(statement: ts.Statement): string | undefined {
  if (
    ts.isFunctionDeclaration(statement) ||
    ts.isTypeAliasDeclaration(statement) ||
    ts.isInterfaceDeclaration(statement)
  )
    return statement.name?.text;
  if (ts.isVariableStatement(statement)) {
    const [declaration] = statement.declarationList.declarations;
    return declaration && ts.isIdentifier(declaration.name) ? declaration.name.text : undefined;
  }
  return undefined;
}

const mentions = (identifier: string, text: string) => new RegExp(`\\b${identifier}\\b`).test(text);

/** Splits a file into one self-contained snippet per exported function. */
function readExampleFile(file: string, label: string, pathOf: Map<string, string>): ExampleDoc[] {
  const source = readFileSync(file, "utf8");

  const libraryNames: LibraryName[] = [];
  const externalImports: Array<{ names: string[]; from: string }> = [];
  for (const match of source.matchAll(IMPORT_PATTERN)) {
    const entries = (match[2] ?? "")
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);
    const from = match[3] ?? "";
    if (from.startsWith("."))
      libraryNames.push(
        ...entries.map((entry) => ({
          name: entry.replace(/^type\s+/, ""),
          typeOnly: match[1] !== undefined || entry.startsWith("type "),
        })),
      );
    else externalImports.push({ names: entries, from });
  }

  for (const { name } of libraryNames) {
    const from = pathOf.get(name) ?? PACKAGE_NAME;
    if (!entryExports.get(from)?.has(name))
      fail(`${label} imports ${name}, which ${from} does not export`);
  }

  const sourceFile = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.ES2023,
    true,
    ts.ScriptKind.TSX,
  );
  const examples: Array<{ name: string; body: string }> = [];
  const shared: SharedDeclaration[] = [];
  for (const statement of sourceFile.statements) {
    if (isExample(statement)) {
      examples.push({ name: statement.name?.text ?? "", body: statement.getText(sourceFile) });
      continue;
    }
    const name = declaredName(statement);
    if (name) shared.push({ name, text: statement.getFullText(sourceFile).trim() });
  }
  if (examples.length === 0) fail(`${label} must export at least one \`export function Name()\``);

  return examples.map(({ name, body }) => {
    const chosen = new Set<SharedDeclaration>();
    let added = true;
    while (added) {
      added = false;
      const reach = [body, ...[...chosen].map((declaration) => declaration.text)].join("\n");
      for (const declaration of shared) {
        if (!chosen.has(declaration) && mentions(declaration.name, reach)) {
          chosen.add(declaration);
          added = true;
        }
      }
    }
    const sharedUsed = shared.filter((declaration) => chosen.has(declaration)).map((d) => d.text);
    const published = [...sharedUsed, body].join("\n");
    const uses = (identifier: string) => mentions(identifier, published);
    const imports = [
      ...externalImports
        .map(({ names, from }) => ({ names: names.filter(uses), from }))
        .filter(({ names }) => names.length > 0)
        .map(({ names, from }) => `import { ${names.join(", ")} } from "${from}";`),
      ...libraryImports(
        libraryNames.filter(({ name: libraryName }) => uses(libraryName)),
        pathOf,
      ),
    ];
    const code = [imports.join("\n"), ...sharedUsed, body].filter(Boolean).join("\n\n");
    return { name, title: titleFromName(name), code: `${code}\n` };
  });
}

/** One import line per entry point, so a chart example imports Card and LineChart from different paths. */
function libraryImports(names: readonly LibraryName[], pathOf: Map<string, string>): string[] {
  const valueNames = new Set(names.filter((entry) => !entry.typeOnly).map((entry) => entry.name));
  const grouped = new Map<string, string[]>();
  for (const name of [...new Set(names.map((entry) => entry.name))].sort()) {
    const from = pathOf.get(name) ?? PACKAGE_NAME;
    const printed = valueNames.has(name) ? name : `type ${name}`;
    grouped.set(from, [...(grouped.get(from) ?? []), printed]);
  }
  return [...grouped]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([from, list]) => `import { ${list.join(", ")} } from "${from}";`);
}

const metas = new Map<string, ComponentMeta>();
for (const slug of slugs) {
  if (!existsSync(join(COMPONENTS_DIR, slug, `${slug}.meta.ts`)))
    fail(`components/${slug} is missing ${slug}.meta.ts`);
  metas.set(slug, await loadMeta(slug));
}
/** Where each exported part is imported from. */
const pathOf = new Map<string, string>();
for (const meta of metas.values()) {
  for (const part of meta.parts ?? [meta.name]) pathOf.set(part, importPath(meta));
}
/** The component each exported part belongs to. */
const componentOf = new Map<string, string>();
for (const meta of metas.values()) {
  for (const part of meta.parts ?? [meta.name]) componentOf.set(part, meta.name);
}

const components: ComponentDoc[] = [];
for (const slug of slugs) {
  const meta = metas.get(slug) as ComponentMeta;
  if (!CATEGORIES.includes(meta.category)) fail(`${slug}: unknown category "${meta.category}"`);
  if (meta.a11y.length === 0)
    fail(`${slug}: meta.a11y must describe keyboard and screen-reader behaviour`);
  const parts = meta.parts ?? [meta.name];
  if (parts[0] !== meta.name) fail(`${slug}: meta.parts must start with "${meta.name}"`);
  const playgroundFile = join(COMPONENTS_DIR, slug, `${slug}.playground.tsx`);
  let playgroundJsx: string | undefined;
  if (existsSync(playgroundFile)) {
    if (!meta.playground || meta.playground.children !== undefined)
      fail(`${slug}: a playground file needs meta.playground without children`);
    try {
      playgroundJsx = extractPlaygroundJsx(slug, meta.name, readFileSync(playgroundFile, "utf8"));
    } catch (error) {
      fail((error as Error).message);
    }
  }
  const bareRoot = bareRootPlayground(slug, meta, existsSync(playgroundFile));
  if (bareRoot) fail(bareRoot);
  components.push({
    ...meta,
    slug,
    import: `import { ${parts.join(", ")} } from "${importPath(meta)}";`,
    css: `${PACKAGE_NAME}/css/${slug}.css`,
    stylesheet: `${PACKAGE_NAME}/${stylesheetFor(meta)}.css`,
    partDocs: parts.map((part) => readPart(slug, part)),
    examples: readExamples(slug, pathOf),
    ...(playgroundJsx ? { playgroundJsx } : {}),
  });
}

components.sort((a, b) => a.name.localeCompare(b.name));
const RECIPE_SUFFIX = ".recipe.tsx";
const recipeMetas = (
  (await import(join(RECIPES_DIR, "recipes.meta.ts"))) as { default: RecipeMeta[] }
).default;
const recipeFiles = readdirSync(RECIPES_DIR)
  .filter((file) => file.endsWith(RECIPE_SUFFIX))
  .sort();
for (const file of recipeFiles) {
  const slug = file.slice(0, -RECIPE_SUFFIX.length);
  if (!recipeMetas.some((meta) => meta.slug === slug))
    fail(`recipes/${file} has no entry in recipes.meta.ts`);
}
const recipes: RecipeDoc[] = [];
for (const meta of recipeMetas) {
  const file = `${meta.slug}${RECIPE_SUFFIX}`;
  if (!recipeFiles.includes(file))
    fail(`recipes.meta.ts lists "${meta.slug}", but recipes/${file} does not exist`);
  const docs = readExampleFile(join(RECIPES_DIR, file), file, pathOf);
  const [doc] = docs;
  if (docs.length !== 1 || !doc)
    fail(`${file} must export exactly one \`export function Name()\`, found ${docs.length}`);
  const used: string[] = [];
  for (const match of doc.code.matchAll(IMPORT_PATTERN)) {
    if (!(match[3] ?? "").startsWith(PACKAGE_NAME)) continue;
    for (const name of (match[2] ?? "").split(",")) {
      const component = componentOf.get(name.trim());
      if (component) used.push(component);
    }
  }
  recipes.push({ ...meta, components: [...new Set(used)].sort(), code: doc.code });
}
recipes.sort((a, b) => a.slug.localeCompare(b.slug));

const manifest: Manifest = { package: PACKAGE_NAME, components, recipes };
writeFileSync(
  join(STYLES_DIR, "manifest.generated.json"),
  `${JSON.stringify(manifest, null, 2)}\n`,
);
console.log(
  `manifest: ${components.length} components, ${components.reduce((n, c) => n + c.examples.length, 0)} examples, ${recipes.length} recipes`,
);
