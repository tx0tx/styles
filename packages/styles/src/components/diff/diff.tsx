import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { VisuallyHidden } from "../visually-hidden/visually-hidden.tsx";
import { type DiffLine, diffLines, toSplitRows } from "./diff-lines.ts";

const MARKERS = { added: "+", removed: "-", unchanged: " " } as const;

export interface DiffProps extends Omit<ComponentPropsWithoutRef<"section">, "children"> {
  /** The original text. */
  oldText: string;
  /** The changed text. */
  newText: string;
  /**
   * `unified` interleaves removed and added lines; `split` puts the old text left and the new right.
   * @default "unified"
   */
  view?: "unified" | "split";
  /**
   * Accessible name of the scroll region. Translate it for non-English apps.
   * @default "Changes"
   */
  label?: string;
  /**
   * Hidden text read before an added line. Translate it for non-English apps.
   * @default "Added"
   */
  addedLabel?: string;
  /**
   * Hidden text read before a removed line. Translate it for non-English apps.
   * @default "Removed"
   */
  removedLabel?: string;
}

/** Compares two texts line by line, in a unified or side-by-side view. */
export const Diff = forwardRef<HTMLElement, DiffProps>(function Diff(
  {
    oldText,
    newText,
    view = "unified",
    label = "Changes",
    addedLabel = "Added",
    removedLabel = "Removed",
    className,
    ...rest
  },
  ref,
) {
  const lines = diffLines(oldText, newText);
  const spoken = { added: addedLabel, removed: removedLabel, unchanged: "" };

  const renderCode = (line: DiffLine) => (
    <>
      <span className="jp-diff__marker" aria-hidden="true">
        {MARKERS[line.kind]}
      </span>
      {line.kind === "unchanged" ? null : <VisuallyHidden>{spoken[line.kind]}: </VisuallyHidden>}
      <span className="jp-diff__text">{line.text}</span>
    </>
  );

  return (
    <section
      ref={ref}
      className={cx("jp-diff", className)}
      data-view={view}
      aria-label={label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be keyboard focusable.
      tabIndex={0}
      {...rest}
    >
      <table className="jp-diff__table">
        <tbody>
          {view === "unified"
            ? lines.map((line) => (
                <tr
                  key={`${line.oldNumber ?? "-"}:${line.newNumber ?? "-"}`}
                  className="jp-diff__row"
                  data-kind={line.kind}
                >
                  <td className="jp-diff__number">{line.oldNumber}</td>
                  <td className="jp-diff__number">{line.newNumber}</td>
                  <td className="jp-diff__code">{renderCode(line)}</td>
                </tr>
              ))
            : toSplitRows(lines).map((row) => (
                <tr
                  key={`${row.old?.oldNumber ?? "-"}:${row.new?.newNumber ?? "-"}`}
                  className="jp-diff__row"
                >
                  <td className="jp-diff__number" data-kind={row.old?.kind}>
                    {row.old?.oldNumber}
                  </td>
                  <td className="jp-diff__code" data-kind={row.old?.kind}>
                    {row.old ? renderCode(row.old) : null}
                  </td>
                  <td className="jp-diff__number" data-kind={row.new?.kind}>
                    {row.new?.newNumber}
                  </td>
                  <td className="jp-diff__code" data-kind={row.new?.kind}>
                    {row.new ? renderCode(row.new) : null}
                  </td>
                </tr>
              ))}
        </tbody>
      </table>
    </section>
  );
});
