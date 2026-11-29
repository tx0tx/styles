export type DiffKind = "added" | "removed" | "unchanged";

export interface DiffLine {
  kind: DiffKind;
  text: string;
  /** 1-based line number in the old text, or null for an added line. */
  oldNumber: number | null;
  /** 1-based line number in the new text, or null for a removed line. */
  newNumber: number | null;
}

export interface SplitRow {
  old: DiffLine | null;
  new: DiffLine | null;
}

function splitLines(text: string): string[] {
  return text === "" ? [] : text.replace(/\n$/, "").split("\n");
}

/** Computes a line diff with the longest-common-subsequence algorithm. */
export function diffLines(oldText: string, newText: string): DiffLine[] {
  const before = splitLines(oldText);
  const after = splitLines(newText);
  // lcs[i][j] is the length of the longest common subsequence of before[i..] and after[j..].
  const lcs = Array.from({ length: before.length + 1 }, () =>
    new Array<number>(after.length + 1).fill(0),
  );
  const common = (i: number, j: number) => lcs[i]?.[j] ?? 0;
  for (let i = before.length - 1; i >= 0; i--) {
    const row = lcs[i];
    if (!row) continue;
    for (let j = after.length - 1; j >= 0; j--) {
      row[j] =
        before[i] === after[j]
          ? common(i + 1, j + 1) + 1
          : Math.max(common(i + 1, j), common(i, j + 1));
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < before.length || j < after.length) {
    const oldLine = before[i];
    const newLine = after[j];
    if (oldLine !== undefined && oldLine === newLine) {
      result.push({ kind: "unchanged", text: oldLine, oldNumber: ++i, newNumber: ++j });
    } else if (
      oldLine !== undefined &&
      (newLine === undefined || common(i + 1, j) >= common(i, j + 1))
    ) {
      result.push({ kind: "removed", text: oldLine, oldNumber: ++i, newNumber: null });
    } else if (newLine !== undefined) {
      result.push({ kind: "added", text: newLine, oldNumber: null, newNumber: ++j });
    }
  }
  return result;
}

/** Lays a diff out in two columns: runs of removals sit beside the additions that replaced them. */
export function toSplitRows(lines: readonly DiffLine[]): SplitRow[] {
  const rows: SplitRow[] = [];
  let removed: DiffLine[] = [];
  let added: DiffLine[] = [];
  const flush = () => {
    const height = Math.max(removed.length, added.length);
    for (let index = 0; index < height; index++) {
      rows.push({ old: removed[index] ?? null, new: added[index] ?? null });
    }
    removed = [];
    added = [];
  };
  for (const line of lines) {
    if (line.kind === "removed") removed.push(line);
    else if (line.kind === "added") added.push(line);
    else {
      flush();
      rows.push({ old: line, new: line });
    }
  }
  flush();
  return rows;
}
