/**
 * Starts the built MCP server over stdio and over HTTP and calls every tool
 * once on each. Fails on any tool error.
 */
import { spawn } from "node:child_process";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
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
const HTTP_START_TIMEOUT_MS = 10_000;
const BIN = join(ROOT, "packages/mcp/dist/bin.js");
const LISTENING = /listening on (http:\/\/\S+)/;

async function smoke(client: Client, label: "stdio" | "http"): Promise<void> {
  const { tools } = await client.listTools();
  const untested = tools
    .map((tool) => tool.name)
    .filter((name) => !CALLS.some(([called]) => called === name));
  if (untested.length > 0) fail(`mcp-smoke does not call: ${untested.join(", ")}`);
  for (const [name, args] of CALLS) {
    const result = await client.callTool({ name, arguments: args });
    const text = (result.content as Array<{ text: string }>).map((part) => part.text).join("\n");
    if (result.isError) fail(`${name} returned an error over ${label}: ${text}`);
    console.log(`ok ${name.padEnd(26)} ${text.split("\n")[0]?.slice(0, PREVIEW_LENGTH)}`);
  }
  const { resources } = await client.listResources();
  const { prompts } = await client.listPrompts();
  console.log(
    `mcp (${label}): ${tools.length} tools, ${resources.length} resources, ${prompts.length} prompts`,
  );
}

function newClient(): Client {
  return new Client({ name: "mcp-smoke", version: "0.0.0" });
}

const stdioClient = newClient();
await stdioClient.connect(
  new StdioClientTransport({ command: process.execPath, args: [BIN], stderr: "inherit" }),
);
try {
  await smoke(stdioClient, "stdio");
} finally {
  await stdioClient.close();
}

const child = spawn(process.execPath, [BIN, "--http", "--port", "0"], {
  stdio: ["ignore", "inherit", "pipe"],
});
// fail() exits without running finally, so make sure the server never outlives us.
process.on("exit", () => {
  child.kill();
});
try {
  const url = await new Promise<string>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`HTTP server did not start within ${HTTP_START_TIMEOUT_MS} ms`)),
      HTTP_START_TIMEOUT_MS,
    );
    createInterface({ input: child.stderr }).on("line", (line) => {
      process.stderr.write(`${line}\n`);
      const match = LISTENING.exec(line);
      if (match) {
        clearTimeout(timer);
        resolve(match[1] ?? "");
      }
    });
  });
  const httpClient = newClient();
  await httpClient.connect(new StreamableHTTPClientTransport(new URL(url)));
  try {
    await smoke(httpClient, "http");
  } finally {
    await httpClient.close();
  }
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
} finally {
  child.kill();
}
