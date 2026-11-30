import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { StylesData } from "./data.ts";
import { LOOPBACK_HOST, MCP_HTTP_PATH } from "./http-constants.ts";
import { createStylesServer } from "./server.ts";

export const REQUEST_TIMEOUT_MS = 30_000;
export const HEADERS_TIMEOUT_MS = 10_000;
export const KEEP_ALIVE_TIMEOUT_MS = 2_000;
export const MAX_BODY_BYTES = 1_048_576;

const HTTP_FORBIDDEN = 403;
const HTTP_NOT_FOUND = 404;
const HTTP_METHOD_NOT_ALLOWED = 405;
const HTTP_INTERNAL_ERROR = 500;
const JSON_RPC_SERVER_ERROR = -32000;
const LOOPBACK_HOSTNAMES: ReadonlySet<string> = new Set(["localhost", "127.0.0.1", "[::1]"]);

export interface HttpServerOptions {
  /** 0 picks a free port. */
  port: number;
}

export interface RunningHttpServer {
  url: URL;
  server: Server;
  close(): Promise<void>;
}

function isLoopbackHostname(value: string | undefined, asOrigin = false): boolean {
  if (value === undefined) return false;
  try {
    const hostname = new URL(asOrigin ? value : `http://${value}`).hostname;
    return LOOPBACK_HOSTNAMES.has(hostname);
  } catch {
    return false;
  }
}

function reject(res: ServerResponse, status: number, message: string, allow?: string): void {
  res.writeHead(status, {
    "Content-Type": "application/json",
    ...(allow === undefined ? {} : { Allow: allow }),
  });
  res.end(
    JSON.stringify({ jsonrpc: "2.0", error: { code: JSON_RPC_SERVER_ERROR, message }, id: null }),
  );
}

/** Serves the styles MCP tools over stateless streamable HTTP, on 127.0.0.1 only. */
export function startHttpServer(
  data: StylesData,
  version: string,
  options: HttpServerOptions,
): Promise<RunningHttpServer> {
  async function dispatch(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const mcp = createStylesServer(data, version);
    const transport = new StreamableHTTPServerTransport({
      enableJsonResponse: true,
      maxRequestBodySize: MAX_BODY_BYTES,
    });
    res.on("close", () => {
      void transport.close();
      void mcp.close();
    });
    await mcp.connect(transport);
    await transport.handleRequest(req, res);
  }

  /** The request path, or `undefined` when the request target is not a parseable URL. */
  function requestPath(target: string | undefined): string | undefined {
    try {
      return new URL(target ?? "/", `http://${LOOPBACK_HOST}`).pathname;
    } catch {
      return undefined;
    }
  }

  async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    if (!isLoopbackHostname(req.headers.host)) {
      reject(res, HTTP_FORBIDDEN, "Forbidden host");
      return;
    }
    const origin = req.headers.origin;
    if (origin !== undefined && !isLoopbackHostname(origin, true)) {
      reject(res, HTTP_FORBIDDEN, "Forbidden origin");
      return;
    }
    if (requestPath(req.url) !== MCP_HTTP_PATH) {
      reject(res, HTTP_NOT_FOUND, "Not found");
      return;
    }
    if (req.method !== "POST") {
      reject(res, HTTP_METHOD_NOT_ALLOWED, "Method not allowed", "POST");
      return;
    }
    try {
      await dispatch(req, res);
    } catch {
      if (res.headersSent) res.destroy();
      else reject(res, HTTP_INTERNAL_ERROR, "Internal error");
    }
  }

  const server = createServer(
    {
      requestTimeout: REQUEST_TIMEOUT_MS,
      headersTimeout: HEADERS_TIMEOUT_MS,
      keepAliveTimeout: KEEP_ALIVE_TIMEOUT_MS,
    },
    (req, res) => {
      void handle(req, res);
    },
  );

  return new Promise((resolve, fail) => {
    server.once("error", fail);
    server.listen(options.port, LOOPBACK_HOST, () => {
      const address = server.address();
      if (address === null || typeof address === "string") {
        fail(new Error("server has no TCP address"));
        return;
      }
      resolve({
        url: new URL(`http://${LOOPBACK_HOST}:${address.port}${MCP_HTTP_PATH}`),
        server,
        close: () =>
          new Promise<void>((done, failClose) => {
            server.closeAllConnections();
            server.close((error) => (error ? failClose(error) : done()));
          }),
      });
    });
  });
}
