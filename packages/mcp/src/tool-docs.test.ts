import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { beforeAll, describe, expect, it } from "vitest";
import brand from "../../styles/brand.generated.json" with { type: "json" };
import manifest from "../../styles/manifest.generated.json" with { type: "json" };
import tokens from "../../styles/src/tokens/tokens.generated.json" with { type: "json" };
import type { StylesData } from "./data.ts";
import { createStylesServer } from "./server.ts";
import { PROMPT_DOCS, RESOURCE_DOCS, TOOL_DOCS } from "./tool-docs.ts";

let client: Client;

beforeAll(async () => {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await createStylesServer({ manifest, tokens, brand } as StylesData, "0.0.0-test").connect(
    serverTransport,
  );
  client = new Client({ name: "test", version: "0.0.0" });
  await client.connect(clientTransport);
});

describe("MCP documentation", () => {
  it("documents exactly the tools the server registers", async () => {
    const { tools } = await client.listTools();
    expect(TOOL_DOCS.map((doc) => doc.name).sort()).toEqual(tools.map((tool) => tool.name).sort());
  });

  it("gives every tool a purpose and an example prompt", () => {
    for (const doc of TOOL_DOCS) {
      expect(doc.purpose, doc.name).not.toBe("");
      expect(doc.examplePrompt, doc.name).not.toBe("");
    }
  });

  it("documents exactly the resources the server registers", async () => {
    const { resources } = await client.listResources();
    const { resourceTemplates } = await client.listResourceTemplates();
    const registered = [
      ...resourceTemplates.map((template) => template.uriTemplate),
      ...resources
        .map((resource) => resource.uri)
        .filter((uri) => !uri.startsWith("styles://components/")),
    ];
    expect(RESOURCE_DOCS.map((doc) => doc.uri).sort()).toEqual(registered.sort());
  });

  it("documents exactly the prompts the server registers", async () => {
    const { prompts } = await client.listPrompts();
    expect(PROMPT_DOCS.map((doc) => doc.name).sort()).toEqual(
      prompts.map((prompt) => prompt.name).sort(),
    );
  });
});
