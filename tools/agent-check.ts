/**
 * Runs a headless Claude Code agent restricted to the styles MCP server on each goal in
 * tools/agent-check/goals.json and verifies the page it answers with (E-004's proof).
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { verifyPage } from "./agent-verify.ts";
import { ROOT } from "./lib.ts";

const AGENT_TIMEOUT_MS = 600_000;
const MAX_OUTPUT_BYTES = 64 * 1024 * 1024;
const MCP_PREFIX = "mcp__jplimack-styles__";

export interface AgentSettings {
  model: string;
  budgetUsd: string;
  extraFlags: string;
}

export interface StreamSummary {
  result: string;
  isError: boolean;
  subtype: string;
  costUsd: number;
  turns: number;
  durationMs: number;
  mcpToolCalls: number;
}

export interface GoalReport {
  slug: string;
  goal: string;
  ok: boolean;
  problems: string[];
  mcpToolCalls: number;
  costUsd: number;
  turns: number;
  durationMs: number;
}

export interface AgentReport {
  model: string;
  claudeVersion: string;
  ranAt: string;
  goals: GoalReport[];
}

export function lastTsxBlock(text: string): string | undefined {
  const blocks = [...text.matchAll(/```tsx\n([\s\S]*?)```/g)];
  return blocks.at(-1)?.[1];
}

export function agentPrompt(goal: string): string {
  return `${goal}\n\nUse only the jplimack-styles MCP tools to learn the library: start with styles_list_recipes and styles_get_setup_guide, read every component you use with styles_get_component, and run styles_validate_usage on your page until it reports no problems. Reply with the finished page as one \`\`\`tsx code block containing a complete file that exports the page component. Import only from "@jplimack/styles", "react" and "lucide-react".`;
}

export function claudeArgs(prompt: string, configPath: string, settings: AgentSettings): string[] {
  return [
    "-p",
    prompt,
    "--output-format",
    "stream-json",
    "--verbose",
    "--no-session-persistence",
    "--strict-mcp-config",
    "--mcp-config",
    configPath,
    "--tools",
    "",
    "--allowedTools",
    "mcp__jplimack-styles",
    "--setting-sources",
    "",
    "--max-budget-usd",
    settings.budgetUsd,
    "--model",
    settings.model,
    ...settings.extraFlags.split(" ").filter(Boolean),
  ];
}

export function parseStream(stdout: string): StreamSummary {
  let mcpToolCalls = 0;
  let last: Record<string, unknown> | undefined;
  for (const line of stdout.split("\n")) {
    if (line.trim() === "") continue;
    const message = JSON.parse(line) as Record<string, unknown>;
    if (message.type === "assistant") {
      const content = (message.message as { content?: unknown } | undefined)?.content;
      if (Array.isArray(content)) {
        for (const block of content as Array<Record<string, unknown>>) {
          if (
            block.type === "tool_use" &&
            typeof block.name === "string" &&
            block.name.startsWith(MCP_PREFIX)
          ) {
            mcpToolCalls += 1;
          }
        }
      }
    } else if (message.type === "result") {
      last = message;
    }
  }
  if (last === undefined) throw new Error("no result message in claude output");
  const num = (value: unknown): number => (typeof value === "number" ? value : 0);
  return {
    result: typeof last.result === "string" ? last.result : "",
    isError: last.is_error === true,
    subtype: typeof last.subtype === "string" ? last.subtype : "",
    costUsd: num(last.total_cost_usd),
    turns: num(last.num_turns),
    durationMs: num(last.duration_ms),
    mcpToolCalls,
  };
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  const claude = process.env.CLAUDE || "claude";
  const settings: AgentSettings = {
    model: process.env.AGENT_MODEL || "sonnet",
    budgetUsd: process.env.AGENT_BUDGET_USD || "2",
    extraFlags: process.env.AGENT_FLAGS ?? "",
  };
  const dryRun = (process.env.DRY_RUN ?? "") !== "";

  const OUT = join(ROOT, "dist/agent-check");
  mkdirSync(OUT, { recursive: true });
  writeFileSync(
    join(OUT, "mcp.json"),
    JSON.stringify({
      mcpServers: {
        "jplimack-styles": {
          type: "stdio",
          command: process.execPath,
          args: [join(ROOT, "packages/mcp/dist/bin.js")],
        },
      },
    }),
  );

  const goalList = JSON.parse(
    readFileSync(join(ROOT, "tools/agent-check/goals.json"), "utf8"),
  ) as Array<{
    slug: string;
    goal: string;
  }>;
  const goals: GoalReport[] = [];

  for (const { slug, goal } of goalList) {
    const work = join(OUT, "work", slug);
    rmSync(work, { recursive: true, force: true });
    mkdirSync(work, { recursive: true });
    const args = claudeArgs(agentPrompt(goal), join(OUT, "mcp.json"), settings);
    if (dryRun) {
      console.log(`${slug}: ${[claude, ...args].map((a) => JSON.stringify(a)).join(" ")}`);
      continue;
    }

    const problems: string[] = [];
    let summary: StreamSummary = {
      result: "",
      isError: false,
      subtype: "",
      costUsd: 0,
      turns: 0,
      durationMs: 0,
      mcpToolCalls: 0,
    };
    const run = spawnSync(claude, args, {
      cwd: work,
      encoding: "utf8",
      timeout: AGENT_TIMEOUT_MS,
      maxBuffer: MAX_OUTPUT_BYTES,
    });
    if (run.error) {
      problems.push(run.error.message);
    } else {
      try {
        summary = parseStream(run.stdout);
        if (summary.isError) {
          problems.push(`agent stopped: ${summary.subtype}`);
        } else {
          const page = lastTsxBlock(summary.result);
          if (page === undefined) {
            problems.push("no tsx code block in the agent's answer");
          } else {
            const file = join(OUT, `${slug}.page.tsx`);
            writeFileSync(file, page);
            problems.push(...(await verifyPage(file)).problems);
          }
        }
      } catch (error) {
        problems.push(error instanceof Error ? error.message : String(error));
      }
    }
    const ok = problems.length === 0;
    goals.push({
      slug,
      goal,
      ok,
      problems,
      mcpToolCalls: summary.mcpToolCalls,
      costUsd: summary.costUsd,
      turns: summary.turns,
      durationMs: summary.durationMs,
    });
    console.log(
      `${slug}: ${ok ? "ok" : "failed"} (${summary.mcpToolCalls} MCP calls, $${summary.costUsd.toFixed(2)}, ${summary.turns} turns)`,
    );
    for (const problem of problems) console.log(`  ${problem}`);
  }

  if (!dryRun) {
    const version = spawnSync(claude, ["--version"], { encoding: "utf8" });
    const claudeVersion = version.error
      ? `unavailable: ${version.error.message}`
      : version.stdout.trim();
    const report: AgentReport = {
      model: settings.model,
      claudeVersion,
      ranAt: new Date().toISOString(),
      goals,
    };
    writeFileSync(join(OUT, "report.json"), JSON.stringify(report, null, 2));
    if (!goals.every((g) => g.ok)) process.exitCode = 1;
  }
}
