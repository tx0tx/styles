import { parseArgs } from "node:util";
import { DEFAULT_HTTP_PORT } from "./http-constants.ts";

export type CliOptions = { transport: "stdio" } | { transport: "http"; port: number };

export class CliUsageError extends Error {}

export const USAGE = "usage: jp-styles-mcp [--http [--port <0-65535>]]";

const MAX_PORT = 65535;

export function parseCliArgs(argv: readonly string[]): CliOptions {
  let values: { http?: boolean | undefined; port?: string | undefined };
  try {
    ({ values } = parseArgs({
      args: [...argv],
      options: { http: { type: "boolean" }, port: { type: "string" } },
      strict: true,
      allowPositionals: false,
    }));
  } catch (error) {
    if (error instanceof TypeError) throw new CliUsageError(`${error.message}\n${USAGE}`);
    throw error;
  }
  if (values.http !== true) {
    if (values.port !== undefined) throw new CliUsageError(`--port needs --http\n${USAGE}`);
    return { transport: "stdio" };
  }
  if (values.port === undefined) return { transport: "http", port: DEFAULT_HTTP_PORT };
  const port = Number(values.port);
  if (!/^\d+$/.test(values.port) || port > MAX_PORT) {
    throw new CliUsageError(`--port must be an integer from 0 to ${MAX_PORT}\n${USAGE}`);
  }
  return { transport: "http", port };
}
