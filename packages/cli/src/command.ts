export interface CliIo {
  stdout: (line: string) => void;
  stderr: (line: string) => void;
}

export interface Command {
  usage: string;
  summary: string;
  run: (args: string[], io: CliIo) => Promise<number>;
}

export const EXIT_OK = 0;
export const EXIT_FAILURE = 1;
export const EXIT_USAGE = 2;
