"use client";

import {
  Children,
  type ComponentPropsWithoutRef,
  forwardRef,
  isValidElement,
  type ReactNode,
} from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Button } from "../button/button.tsx";
import { CopyButton } from "../copy-button/copy-button.tsx";

function nodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return nodeText(node.props.children);
  return "";
}

function toLines(children: ReactNode): ReactNode[] {
  if (typeof children === "string") return children.replace(/\n$/, "").split("\n");
  return Children.toArray(children);
}

export interface CodeBlockProps
  extends Omit<ComponentPropsWithoutRef<"figure">, "children" | "title"> {
  /**
   * The code. A string is split into lines. Anything else is treated as pre-tokenised: each child is one
   * line, so wrap the tokens of a line in one element or fragment.
   */
  children: ReactNode;
  /** Filename or caption shown in the bar above the code. It also names the scroll region. */
  title?: ReactNode;
  /**
   * Shows a line number gutter.
   * @default false
   */
  lineNumbers?: boolean;
  /**
   * Number of the first line, for excerpts.
   * @default 1
   */
  startLine?: number;
  /** Line numbers to emphasise, counted from `startLine`. */
  highlightLines?: number[];
  /**
   * Shows a button that switches between scrolling and wrapping long lines.
   * @default false
   */
  wrapToggle?: boolean;
  /**
   * Whether long lines wrap. Controlled when `wrap` is set.
   * @default false
   */
  wrap?: boolean;
  /** Called when the user toggles wrapping. */
  onWrapChange?: (wrap: boolean) => void;
  /**
   * Shows the copy button.
   * @default true
   */
  copyable?: boolean;
  /** Text copied instead of the code itself, for example the command without its `$` prompt. */
  copyValue?: string;
  /**
   * Accessible name of the scroll region when there is no `title`. Translate it for non-English apps.
   * @default "Code"
   */
  regionLabel?: string;
  /**
   * Label of the wrap toggle. Translate it for non-English apps.
   * @default "Wrap lines"
   */
  wrapLabel?: string;
}

/** Multi-line code with an optional title bar, line numbers, highlighted lines, wrapping and copy. */
export const CodeBlock = forwardRef<HTMLElement, CodeBlockProps>(function CodeBlock(props, ref) {
  const {
    children,
    title,
    lineNumbers = false,
    startLine = 1,
    highlightLines,
    wrapToggle = false,
    wrap: wrapProp,
    onWrapChange,
    copyable = true,
    copyValue,
    regionLabel = "Code",
    wrapLabel = "Wrap lines",
    className,
    ...rest
  } = useDefaults("CodeBlock", props);
  const [wrap, setWrap] = useControllableState({
    value: wrapProp,
    defaultValue: false,
    onChange: onWrapChange,
  });
  const lines = toLines(children).map((content, index) => ({ number: startLine + index, content }));
  const hasBar = title !== undefined || wrapToggle || copyable;

  return (
    <figure
      ref={ref}
      className={cx("jp-code-block", className)}
      data-wrap={wrap ? "" : undefined}
      {...rest}
    >
      {hasBar ? (
        <figcaption className="jp-code-block__bar">
          <span className="jp-code-block__title">{title}</span>
          <span className="jp-code-block__actions">
            {wrapToggle ? (
              <Button
                size="sm"
                variant="ghost"
                tone="neutral"
                aria-pressed={wrap}
                onClick={() => setWrap(!wrap)}
              >
                {wrapLabel}
              </Button>
            ) : null}
            {copyable ? (
              <CopyButton
                size="sm"
                variant="ghost"
                value={copyValue ?? lines.map((line) => nodeText(line.content)).join("\n")}
              />
            ) : null}
          </span>
        </figcaption>
      ) : null}
      <section
        className="jp-code-block__scroll"
        aria-label={typeof title === "string" ? title : regionLabel}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be keyboard focusable.
        tabIndex={0}
      >
        <pre className="jp-code-block__pre">
          <code className="jp-code-block__code">
            {lines.map((line) => (
              <span
                key={line.number}
                className="jp-code-block__line"
                data-highlighted={highlightLines?.includes(line.number) ? "" : undefined}
              >
                {lineNumbers ? (
                  <span className="jp-code-block__number" aria-hidden="true">
                    {line.number}
                  </span>
                ) : null}
                <span className="jp-code-block__text">{line.content}</span>
              </span>
            ))}
          </code>
        </pre>
      </section>
    </figure>
  );
});
