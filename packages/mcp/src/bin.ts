#!/usr/bin/env node
import brand from "@jplimack/styles/brand.json" with { type: "json" };
import manifest from "@jplimack/styles/manifest.json" with { type: "json" };
import stylesPackage from "@jplimack/styles/package.json" with { type: "json" };
import tokens from "@jplimack/styles/tokens.json" with { type: "json" };
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import type { StylesData } from "./data.ts";
import { createStylesServer } from "./server.ts";

const data = { manifest, tokens, brand } as StylesData;
const server = createStylesServer(data, stylesPackage.version);
await server.connect(new StdioServerTransport());
// stdout carries the protocol, so status goes to stderr.
console.error(
  `jplimack-styles MCP server ready: ${manifest.components.length} components, ${tokens.length} tokens`,
);
