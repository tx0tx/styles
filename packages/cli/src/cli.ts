import { type CliIo, type Command, EXIT_OK, EXIT_USAGE } from "./command.ts";
import { galleryCommand } from "./gallery.ts";
import { themeBuildCommand } from "./theme-build.ts";

export { type CliIo, type Command, EXIT_FAILURE, EXIT_OK, EXIT_USAGE } from "./command.ts";

const USAGE_COLUMN = 28;

export const COMMANDS: Record<string, Command> = {
  "theme build": themeBuildCommand,
  gallery: galleryCommand,
};

function usageLines(commands: Record<string, Command>): string[] {
  return [
    "Usage: jp-styles <command> [options]",
    "",
    "Commands:",
    ...Object.values(commands).map(
      (command) => `  ${command.usage.padEnd(USAGE_COLUMN)} ${command.summary}`,
    ),
    "",
    "Options:",
    `  ${"-h, --help".padEnd(USAGE_COLUMN)} Show this help`,
    `  ${"-v, --version".padEnd(USAGE_COLUMN)} Print the version`,
  ];
}

export async function run(
  argv: string[],
  io: CliIo,
  version: string,
  commands: Record<string, Command> = COMMANDS,
): Promise<number> {
  const [first] = argv;
  if (first === undefined || first === "-h" || first === "--help") {
    for (const line of usageLines(commands)) io.stdout(line);
    return EXIT_OK;
  }
  if (first === "-v" || first === "--version") {
    io.stdout(version);
    return EXIT_OK;
  }
  const two = argv.slice(0, 2).join(" ");
  if (argv.length >= 2 && Object.hasOwn(commands, two))
    return commands[two]?.run(argv.slice(2), io) ?? EXIT_USAGE;
  if (Object.hasOwn(commands, first)) return commands[first]?.run(argv.slice(1), io) ?? EXIT_USAGE;
  io.stderr(`jp-styles: unknown command "${first}"`);
  for (const line of usageLines(commands)) io.stderr(line);
  return EXIT_USAGE;
}
