import type { ChildProcess } from "node:child_process";
import { createInterface } from "node:readline";

const LISTENING = /listening on (http:\/\/\S+)/;

/**
 * Resolves with the URL a server prints on stderr as `listening on <url>`. Rejects when the
 * process exits or fails to start first, or when `timeoutMs` passes. Echoes each stderr line.
 */
export function waitForListening(child: ChildProcess, timeoutMs: number): Promise<string> {
  const { stderr } = child;
  if (!stderr) return Promise.reject(new Error("waitForListening needs the child's stderr piped"));
  return new Promise<string>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`HTTP server did not start within ${timeoutMs} ms`)),
      timeoutMs,
    );
    const settle = (error: Error) => {
      clearTimeout(timer);
      reject(error);
    };
    child.once("error", settle);
    child.once("exit", (code, signal) =>
      settle(new Error(`HTTP server exited before listening (code ${code}, signal ${signal})`)),
    );
    createInterface({ input: stderr }).on("line", (line) => {
      process.stderr.write(`${line}\n`);
      const match = LISTENING.exec(line);
      if (match) {
        clearTimeout(timer);
        resolve(match[1] ?? "");
      }
    });
  });
}
