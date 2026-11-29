/**
 * Starts the built MCP server over stdio, the way an agent host does, and
 * calls every tool once. Fails on any tool error.
 */
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fail, ROOT } from "./lib.ts";

const CALLS: Array<[tool: string, args: Record<string, unknown>]> = [
  ["styles_list_components", {}],
  ["styles_search_components", { query: "confirm delete" }],
  ["styles_get_component", { name: "Button" }],
  ["styles_list_tokens", { group: "color" }],
  ["styles_get_token", { name: "color-accent" }],
  ["styles_create_theme", { name: "smoke", accentHue: 150 }],
  ["styles_get_setup_guide", { tailwind: "4" }],
  ["styles_get_brand", { section: "logo" }],
  ["styles_get_voice", {}],
  ["styles_validate_usage", { code: '<Button variant="solid">Save</Button>' }],
];
const PREVIEW_LENGTH = 72;

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [join(ROOT, "packages/mcp/dist/bin.js")],
  stderr: "inherit",
});
const client = new Client({ name: "mcp-smoke", version: "0.0.0" });
await client.connect(transport);
try {
  const { tools } = await client.listTools();
  const untested = tools
    .map((tool) => tool.name)
    .filter((name) => !CALLS.some(([called]) => called === name));
  if (untested.length > 0) fail(`mcp-smoke does not call: ${untested.join(", ")}`);
  for (const [name, args] of CALLS) {
    const result = await client.callTool({ name, arguments: args });
    const text = (result.content as Array<{ text: string }>).map((part) => part.text).join("\n");
    if (result.isError) fail(`${name} returned an error: ${text}`);
    console.log(`ok ${name.padEnd(26)} ${text.split("\n")[0]?.slice(0, PREVIEW_LENGTH)}`);
  }
  const { resources } = await client.listResources();
  const { prompts } = await client.listPrompts();
  console.log(
    `mcp: ${tools.length} tools, ${resources.length} resources, ${prompts.length} prompts`,
  );
} finally {
  await client.close();
}
