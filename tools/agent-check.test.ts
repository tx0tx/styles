import { describe, expect, it } from "vitest";
import { claudeArgs, lastTsxBlock, parseStream } from "./agent-check.ts";

const STREAM = [
  JSON.stringify({ type: "system", subtype: "init" }),
  JSON.stringify({
    type: "assistant",
    message: {
      content: [
        {
          type: "tool_use",
          name: "mcp__jplimack-styles__styles_get_component",
          input: { name: "Button" },
        },
        { type: "tool_use", name: "Read", input: {} },
      ],
    },
  }),
  JSON.stringify({
    type: "result",
    subtype: "success",
    is_error: false,
    result: "done",
    total_cost_usd: 0.42,
    num_turns: 7,
    duration_ms: 81000,
  }),
].join("\n");

const BASE = [
  "-p",
  "Build it",
  "--output-format",
  "stream-json",
  "--verbose",
  "--no-session-persistence",
  "--strict-mcp-config",
  "--mcp-config",
  "/tmp/mcp.json",
  "--tools",
  "",
  "--allowedTools",
  "mcp__jplimack-styles",
  "--setting-sources",
  "",
  "--max-budget-usd",
  "2",
  "--model",
  "sonnet",
];

describe("agent-check", () => {
  it("builds the restricted claude argument list", () => {
    expect(
      claudeArgs("Build it", "/tmp/mcp.json", {
        model: "sonnet",
        budgetUsd: "2",
        extraFlags: "--bare",
      }),
    ).toEqual([...BASE, "--bare"]);
    expect(
      claudeArgs("Build it", "/tmp/mcp.json", { model: "sonnet", budgetUsd: "2", extraFlags: "" }),
    ).toEqual(BASE);
  });

  it("extracts the last tsx fence", () => {
    expect(lastTsxBlock("a\n```tsx\nfirst\n```\nb\n```tsx\nsecond\n```\n")).toBe("second\n");
    expect(lastTsxBlock("```ts\nx\n```\n")).toBeUndefined();
    expect(lastTsxBlock("")).toBeUndefined();
  });

  it("reads cost, turns and MCP calls from stream-json", () => {
    expect(parseStream(STREAM)).toEqual({
      result: "done",
      isError: false,
      subtype: "success",
      costUsd: 0.42,
      turns: 7,
      durationMs: 81000,
      mcpToolCalls: 1,
    });
  });
});
