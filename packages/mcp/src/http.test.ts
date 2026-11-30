import { type IncomingHttpHeaders, request } from "node:http";
import { connect } from "node:net";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import brand from "../../styles/brand.generated.json" with { type: "json" };
import manifest from "../../styles/manifest.generated.json" with { type: "json" };
import tokens from "../../styles/src/tokens/tokens.generated.json" with { type: "json" };
import type { StylesData } from "./data.ts";
import {
  HEADERS_TIMEOUT_MS,
  KEEP_ALIVE_TIMEOUT_MS,
  REQUEST_TIMEOUT_MS,
  type RunningHttpServer,
  startHttpServer,
} from "./http.ts";
import { MCP_HTTP_PATH } from "./http-constants.ts";
import { TOOL_DOCS } from "./tool-docs.ts";

const data = { manifest, tokens, brand } as StylesData;
const INITIALIZE = JSON.stringify({
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "t", version: "0" },
  },
});

interface SendOptions {
  method?: "GET" | "POST";
  path?: string;
  host?: string;
  origin?: string;
}

function send(
  running: RunningHttpServer,
  options: SendOptions = {},
): Promise<{ status: number; headers: IncomingHttpHeaders; body: string }> {
  const method = options.method ?? "POST";
  const headers: Record<string, string> = {
    Host: options.host ?? `127.0.0.1:${running.url.port}`,
  };
  if (typeof options.origin === "string") headers.Origin = options.origin;
  if (method === "POST") {
    headers["Content-Type"] = "application/json";
    headers.Accept = "application/json, text/event-stream";
  }
  return new Promise((resolve, reject) => {
    const req = request(
      {
        hostname: running.url.hostname,
        port: running.url.port,
        path: options.path ?? MCP_HTTP_PATH,
        method,
        headers,
      },
      (res) => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk: string) => {
          body += chunk;
        });
        res.on("end", () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body }));
        res.on("error", reject);
      },
    );
    req.on("error", reject);
    if (method === "POST") req.write(INITIALIZE);
    req.end();
  });
}

let running: RunningHttpServer;
let client: Client;

beforeAll(async () => {
  running = await startHttpServer(data, "0.0.0-test", { port: 0 });
  client = new Client({ name: "test", version: "0.0.0" });
  await client.connect(new StreamableHTTPClientTransport(running.url));
});

afterAll(async () => {
  await client.close();
  await running.close();
});

describe("styles MCP HTTP server", () => {
  it("lists every documented tool and answers a tool call over HTTP", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual(TOOL_DOCS.map((doc) => doc.name).sort());
    const result = await client.callTool({
      name: "styles_get_component",
      arguments: { name: "button" },
    });
    const content = result.content as Array<{ type: string; text: string }>;
    expect(content.map((part) => part.text).join("\n")).toContain("# Button");
  });

  it("binds to the loopback address only", () => {
    expect(running.url.hostname).toBe("127.0.0.1");
    expect(running.url.pathname).toBe("/mcp");
    expect(running.server.address()).toMatchObject({ address: "127.0.0.1" });
  });

  it("refuses a request whose Host header is not loopback", async () => {
    expect((await send(running, { host: "evil.example" })).status).toBe(403);
    const allowed = await send(running, { host: `localhost:${running.url.port}` });
    expect(allowed.status).toBe(200);
    expect(JSON.parse(allowed.body).result.serverInfo.name).toBe("jplimack-styles");
  });

  it("refuses a cross-origin request", async () => {
    expect((await send(running, { origin: "https://evil.example" })).status).toBe(403);
    expect((await send(running, { origin: `http://localhost:${running.url.port}` })).status).toBe(
      200,
    );
  });

  it("rejects GET and unknown paths and sets explicit timeouts", async () => {
    const get = await send(running, { method: "GET" });
    expect(get.status).toBe(405);
    expect(get.headers.allow).toBe("POST");
    expect((await send(running, { path: "/other" })).status).toBe(404);
    expect(running.server.requestTimeout).toBe(REQUEST_TIMEOUT_MS);
    expect(running.server.headersTimeout).toBe(HEADERS_TIMEOUT_MS);
    expect(running.server.keepAliveTimeout).toBe(KEEP_ALIVE_TIMEOUT_MS);
  });

  it("answers an unparseable request target with 404 and keeps serving", async () => {
    const statusLine = await new Promise<string>((resolve, reject) => {
      const socket = connect(Number(running.url.port), "127.0.0.1", () => {
        socket.write("GET http://[ HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n");
      });
      let received = "";
      socket.on("data", (chunk) => {
        received += chunk.toString();
      });
      socket.on("end", () => resolve(received.split("\r\n")[0] ?? ""));
      socket.on("error", reject);
    });
    expect(statusLine).toBe("HTTP/1.1 404 Not Found");
    expect((await send(running, { path: "/other" })).status).toBe(404);
  });
});
