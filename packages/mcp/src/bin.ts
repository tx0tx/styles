#!/usr/bin/env node
import brand from "@jplimack/styles/brand.json" with { type: "json" };
import manifest from "@jplimack/styles/manifest.json" with { type: "json" };
import stylesPackage from "@jplimack/styles/package.json" with { type: "json" };
import tokens from "@jplimack/styles/tokens.json" with { type: "json" };
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CliUsageError, parseCliArgs } from "./cli.ts";
import type { StylesData } from "./data.ts";
import { startHttpServer } from "./http.ts";
import { createStylesServer } from "./server.ts";

const EXIT_USAGE = 2;

try {
  const options = parseCliArgs(process.argv.slice(2));
  const data = { manifest, tokens, brand } as StylesData;
  if (options.transport === "http") {
    const running = await startHttpServer(data, stylesPackage.version, { port: options.port });
    console.error(`jplimack-styles MCP server listening on ${running.url}`);
    for (const signal of ["SIGINT", "SIGTERM"] as const) {
      process.on(signal, () => {
        void running.close().then(
          () => process.exit(0),
          () => process.exit(1),
        );
      });
    }
  } else {
    const server = createStylesServer(data, stylesPackage.version);
    await server.connect(new StdioServerTransport());
    // stdout carries the protocol, so status goes to stderr.
    console.error(
      `jplimack-styles MCP server ready: ${manifest.components.length} components, ${tokens.length} tokens`,
    );
  }
} catch (error) {
  if (error instanceof CliUsageError) {
    console.error(error.message);
    process.exit(EXIT_USAGE);
  }
  console.error(`error: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
