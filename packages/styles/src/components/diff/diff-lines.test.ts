import { describe, expect, it } from "vitest";
import { type DiffLine, diffLines, toSplitRows } from "./diff-lines.ts";

const summary = (lines: DiffLine[]) =>
  lines.map(({ kind, text }) => `${{ added: "+", removed: "-", unchanged: " " }[kind]}${text}`);

describe("diffLines", () => {
  it("marks identical text as unchanged", () => {
    expect(summary(diffLines("a\nb", "a\nb"))).toEqual([" a", " b"]);
  });

  it("finds an added line", () => {
    expect(summary(diffLines("a\nc", "a\nb\nc"))).toEqual([" a", "+b", " c"]);
  });

  it("finds a removed line", () => {
    expect(summary(diffLines("a\nb\nc", "a\nc"))).toEqual([" a", "-b", " c"]);
  });

  it("shows a changed line as a removal followed by an addition", () => {
    expect(summary(diffLines("port: 80", "port: 8080"))).toEqual(["-port: 80", "+port: 8080"]);
  });

  it("keeps the longest common subsequence when lines move", () => {
    expect(summary(diffLines("a\nb\nc\nd", "b\nc\nd\na"))).toEqual(["-a", " b", " c", " d", "+a"]);
  });

  it("numbers old and new lines independently", () => {
    const lines = diffLines("a\nb", "x\nb");
    expect(lines.map((line) => [line.oldNumber, line.newNumber])).toEqual([
      [1, null],
      [null, 1],
      [2, 2],
    ]);
  });

  it("handles empty input on either side", () => {
    expect(summary(diffLines("", "a\nb"))).toEqual(["+a", "+b"]);
    expect(summary(diffLines("a\nb", ""))).toEqual(["-a", "-b"]);
    expect(diffLines("", "")).toEqual([]);
  });

  it("ignores a single trailing newline", () => {
    expect(summary(diffLines("a\n", "a"))).toEqual([" a"]);
  });

  it("treats blank lines as lines", () => {
    expect(summary(diffLines("a\n\nb", "a\nb"))).toEqual([" a", "-", " b"]);
  });
});

describe("toSplitRows", () => {
  it("pairs a removal with the addition that replaced it", () => {
    const rows = toSplitRows(diffLines("a\nold\nz", "a\nnew\nz"));
    expect(rows.map((row) => [row.old?.text ?? null, row.new?.text ?? null])).toEqual([
      ["a", "a"],
      ["old", "new"],
      ["z", "z"],
    ]);
  });

  it("leaves the other side empty when only one side changed", () => {
    const rows = toSplitRows(diffLines("a\nb", "a\nb\nc"));
    expect(rows[2]?.old).toBeNull();
    expect(rows[2]?.new?.text).toBe("c");
  });

  it("pads the shorter side of an uneven change", () => {
    const rows = toSplitRows(diffLines("x\ny", "z"));
    expect(rows.map((row) => [row.old?.text ?? null, row.new?.text ?? null])).toEqual([
      ["x", "z"],
      ["y", null],
    ]);
  });
});
