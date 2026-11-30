import { describe, expect, it, vi } from "vitest";
import { type Command, run } from "./cli.ts";

function collect() {
  const stdout: string[] = [];
  const stderr: string[] = [];
  return {
    stdout,
    stderr,
    io: {
      stdout: (line: string) => {
        stdout.push(line);
      },
      stderr: (line: string) => {
        stderr.push(line);
      },
    },
  };
}

const USAGE = [
  "Usage: jp-styles <command> [options]",
  "",
  "Commands:",
  "  theme build <theme.ts>       Write a theme",
  "",
  "Options:",
  "  -h, --help                   Show this help",
  "  -v, --version                Print the version",
];

const commands: Record<string, Command> = {
  "theme build": { usage: "theme build <theme.ts>", summary: "Write a theme", run: async () => 0 },
};

describe("run", () => {
  it.each([[["--help"]], [[]]])("prints usage", async (argv) => {
    const { io, stdout } = collect();
    expect(await run(argv, io, "0.2.0", commands)).toBe(0);
    expect(stdout).toEqual(USAGE);
  });

  it.each(["--version", "-v"])("prints the version", async (flag) => {
    const { io, stdout } = collect();
    expect(await run([flag], io, "0.2.0")).toBe(0);
    expect(stdout).toEqual(["0.2.0"]);
  });

  it.each(["frobnicate", "constructor"])("rejects an unknown command", async (name) => {
    const { io, stdout, stderr } = collect();
    expect(await run([name], io, "0.2.0", commands)).toBe(2);
    expect(stderr[0]).toBe(`jp-styles: unknown command "${name}"`);
    expect(stderr.slice(1)).toEqual(USAGE);
    expect(stdout).toEqual([]);
  });

  it("matches two-word commands first", async () => {
    const { io } = collect();
    const commandA: Command = { usage: "theme", summary: "A", run: vi.fn(async () => 0) };
    const commandB: Command = { usage: "theme build", summary: "B", run: vi.fn(async () => 0) };
    const both = { theme: commandA, "theme build": commandB };
    expect(await run(["theme", "build", "x.ts"], io, "0.2.0", both)).toBe(0);
    expect(commandB.run).toHaveBeenCalledWith(["x.ts"], io);
    expect(commandA.run).not.toHaveBeenCalled();
    await run(["theme", "x.ts"], io, "0.2.0", both);
    expect(commandA.run).toHaveBeenCalledWith(["x.ts"], io);
  });
});

describe("registered commands", () => {
  it("lists theme build in the help", async () => {
    const { io, stdout } = collect();
    expect(await run(["--help"], io, "0.2.0")).toBe(0);
    expect(stdout).toContain(
      `  ${"theme build <theme.ts>".padEnd(28)} Write a theme stylesheet from a createTheme() module`,
    );
  });
});
