import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import {
  type ContrastIssue,
  createTheme,
  type Theme,
  type ThemeOptions,
} from "@jplimack/styles/create-theme";
import { type Command, EXIT_FAILURE, EXIT_OK, EXIT_USAGE } from "./command.ts";

export interface BuildThemeOptions {
  out?: string | undefined;
  allowContrastIssues?: boolean | undefined;
}

export interface BuildThemeResult {
  outFile: string | undefined;
  className: string;
  contrastIssues: ContrastIssue[];
}

const USAGE = [
  "Usage: jp-styles theme build <theme.ts> [--out <file>] [--allow-contrast-issues]",
  "",
  "The module must export default a createTheme() result or its options (erasable TypeScript only).",
  "  -o, --out <file>             Where to write the CSS (default: beside the module)",
  "  --allow-contrast-issues      Write even when a colour pair fails WCAG AA",
  "  -h, --help                   Show this help",
];

export async function buildTheme(
  input: string,
  options?: BuildThemeOptions,
): Promise<BuildThemeResult> {
  const file = resolve(input);
  if (!existsSync(file)) throw new Error(`cannot read ${input}`);
  let module: Record<string, unknown>;
  try {
    module = (await import(pathToFileURL(file).href)) as Record<string, unknown>;
  } catch (error) {
    throw new Error(`cannot load ${input}: ${(error as Error).message}`);
  }
  const value = module.default ?? module.theme;
  let theme: Theme;
  if (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Theme).css === "string" &&
    typeof (value as Theme).className === "string"
  ) {
    theme = value as Theme;
  } else if (
    typeof value === "object" &&
    value !== null &&
    typeof (value as ThemeOptions).name === "string"
  ) {
    theme = createTheme(value as ThemeOptions);
  } else {
    throw new Error(
      `${input} exports no theme: export default createTheme(options) or the options object`,
    );
  }
  const outFile = options?.out ?? join(dirname(input), `${basename(input, extname(input))}.css`);
  if (resolve(outFile) === resolve(input)) {
    throw new Error(`--out ${outFile} is the theme module itself; choose another file`);
  }
  if (theme.contrastIssues.length > 0 && !options?.allowContrastIssues) {
    return {
      outFile: undefined,
      className: theme.className,
      contrastIssues: theme.contrastIssues,
    };
  }
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, theme.css);
  return { outFile, className: theme.className, contrastIssues: theme.contrastIssues };
}

function parseThemeArgs(args: string[]) {
  try {
    return parseArgs({
      args,
      allowPositionals: true,
      strict: true,
      options: {
        out: { type: "string", short: "o" },
        "allow-contrast-issues": { type: "boolean" },
        help: { type: "boolean", short: "h" },
      },
    });
  } catch {
    return undefined;
  }
}

export const themeBuildCommand: Command = {
  usage: "theme build <theme.ts>",
  summary: "Write a theme stylesheet from a createTheme() module",
  async run(args, io) {
    const parsed = parseThemeArgs(args);
    if (parsed === undefined) {
      for (const line of USAGE) io.stderr(line);
      return EXIT_USAGE;
    }
    const { values, positionals } = parsed;
    if (values.help) {
      for (const line of USAGE) io.stdout(line);
      return EXIT_OK;
    }
    const [input] = positionals;
    if (positionals.length !== 1 || input === undefined) {
      for (const line of USAGE) io.stderr(line);
      return EXIT_USAGE;
    }
    let result: BuildThemeResult;
    try {
      result = await buildTheme(input, {
        out: values.out,
        allowContrastIssues: values["allow-contrast-issues"],
      });
    } catch (error) {
      io.stderr(`jp-styles: ${(error as Error).message}`);
      return EXIT_FAILURE;
    }
    for (const issue of result.contrastIssues) {
      io.stderr(
        `contrast: ${issue.scheme} ${issue.foreground} on ${issue.background} is ${issue.ratio.toFixed(2)}:1, needs ${issue.required}:1`,
      );
    }
    if (result.outFile === undefined) return EXIT_FAILURE;
    io.stdout(`wrote ${relative(process.cwd(), result.outFile)} (${result.className})`);
    return EXIT_OK;
  },
};
