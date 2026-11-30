/**
 * Checks a TSX page against E-004's bar: clean styles_validate_usage from the
 * built MCP server, public imports only, and it compiles against the built package.
 */
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fail, ROOT } from "./lib.ts";
import { builtPackagePaths, typecheckSnippets } from "./snippet-typecheck.ts";

export interface VerifyResult {
  file: string;
  ok: boolean;
  checked: string[];
  problems: string[];
}

export const ALLOWED_IMPORTS =
  /^(@jplimack\/styles(\/charts(\/financial)?)?|react|react-dom|lucide-react)$/;

const IMPORT_SPECIFIER = /(?:\bfrom|^\s*import)\s+["']([^"']+)["']/gm;
const CHECKED_PREFIX = "No problems found in: ";

async function validateUsage(code: string): Promise<string> {
  const client = new Client({ name: "agent-verify", version: "0.0.0" });
  try {
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: [join(ROOT, "packages/mcp/dist/bin.js")],
        stderr: "inherit",
      }),
    );
    const result = await client.callTool({ name: "styles_validate_usage", arguments: { code } });
    return (result.content as Array<{ text: string }>).map((part) => part.text).join("\n");
  } finally {
    await client.close();
  }
}

export async function verifyPage(file: string): Promise<VerifyResult> {
  let code: string;
  try {
    code = readFileSync(file, "utf8");
  } catch {
    return { file, ok: false, checked: [], problems: [`cannot read ${file}`] };
  }
  const problems: string[] = [];
  let checked: string[] = [];

  for (const match of code.matchAll(IMPORT_SPECIFIER)) {
    const specifier = match[1];
    if (specifier !== undefined && !ALLOWED_IMPORTS.test(specifier)) {
      problems.push(`import "${specifier}" is not a public entry point`);
    }
  }

  const text = await validateUsage(code);
  if (text.startsWith("No library components found")) problems.push("no library components found");
  for (const line of text.split("\n")) {
    if (line.startsWith("- <") || line.startsWith("Could not read these tags")) {
      problems.push(line);
    } else if (line.startsWith(CHECKED_PREFIX)) {
      checked = line.slice(CHECKED_PREFIX.length).replace(/\.$/, "").split(", ");
    }
  }

  const workDir = join(ROOT, "dist/agent-verify");
  rmSync(workDir, { recursive: true, force: true });
  for (const d of typecheckSnippets([{ id: "page", code }], builtPackagePaths(), workDir)) {
    problems.push(`tsc:${d.line}: ${d.message}`);
  }

  return { file, ok: problems.length === 0, checked, problems };
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  const file = process.argv[2];
  if (file === undefined) fail("usage: node tools/agent-verify.ts <file>");
  const result = await verifyPage(file);
  if (result.ok) {
    console.log(`agent-verify: ${file}: ok (${result.checked.join(", ")})`);
  } else {
    console.log(`agent-verify: ${file}: failed`);
    for (const problem of result.problems) console.log(`  ${problem}`);
    process.exitCode = 1;
  }
}
