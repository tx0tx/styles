import { type ChildProcess, spawn } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";
import { waitForListening } from "./listening.ts";

const TIMEOUT_MS = 10_000;
const PROMPT_MS = 1_000;

const children: ChildProcess[] = [];

function node(script: string): ChildProcess {
  const child = spawn(process.execPath, ["-e", script], { stdio: ["ignore", "ignore", "pipe"] });
  children.push(child);
  return child;
}

afterEach(() => {
  for (const child of children.splice(0)) child.kill();
});

describe("waitForListening", () => {
  it("rejects within a second when the server exits before listening", async () => {
    const started = performance.now();
    await expect(waitForListening(node("process.exit(3)"), TIMEOUT_MS)).rejects.toThrow(
      "HTTP server exited before listening (code 3, signal null)",
    );
    expect(performance.now() - started).toBeLessThan(PROMPT_MS);
  });

  it("resolves with the URL the server prints", async () => {
    const child = node(
      'console.error("listening on http://127.0.0.1:1/mcp"); setInterval(() => {}, 1000);',
    );
    await expect(waitForListening(child, TIMEOUT_MS)).resolves.toBe("http://127.0.0.1:1/mcp");
  });
});
