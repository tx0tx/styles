import { describe, expect, it } from "vitest";
import { CliUsageError, parseCliArgs } from "./cli.ts";
import { DEFAULT_HTTP_PORT } from "./http-constants.ts";

describe("parseCliArgs", () => {
  it("defaults to stdio and switches to HTTP on --http", () => {
    expect(parseCliArgs([])).toEqual({ transport: "stdio" });
    expect(parseCliArgs(["--http"])).toEqual({ transport: "http", port: DEFAULT_HTTP_PORT });
    expect(parseCliArgs(["--http", "--port", "0"])).toEqual({ transport: "http", port: 0 });
  });

  it.each([
    [["--port", "4000"], "--port"],
    [["--http", "--port", "65536"], "--port"],
    [["--http", "--port", "-1"], "--port"],
    [["--http", "--port", "3.5"], "--port"],
    [["--http", "--port", "abc"], "--port"],
    [["--verbose"], "--verbose"],
  ])(
    "rejects a port without --http, out-of-range or non-integer ports and unknown flags: %j",
    (argv, flag) => {
      expect(() => parseCliArgs(argv)).toThrow(CliUsageError);
      let message = "";
      try {
        parseCliArgs(argv);
      } catch (error) {
        message = (error as Error).message;
      }
      expect(message).toContain(flag);
    },
  );

  it("accepts the highest port", () => {
    expect(parseCliArgs(["--http", "--port", "65535"])).toEqual({
      transport: "http",
      port: 65535,
    });
  });
});
