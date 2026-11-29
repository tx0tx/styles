"use client";

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useRef,
} from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { cx } from "../../internal/cx.ts";
import { ArrowsHorizontalIcon } from "../../internal/icons.tsx";
import { withCustomProperties } from "../../internal/layout-style.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

const MIN = 0;
const MAX = 100;

export interface CompareProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  /** The "before" media, shown on the start side (top when vertical). Give any image inside it real alt text. */
  before: ReactNode;
  /** The "after" media, shown on the end side (bottom when vertical). Give any image inside it real alt text. */
  after: ReactNode;
  /** Controlled divider position, from 0 (all "after") to 100 (all "before"). */
  value?: number;
  /**
   * Initial divider position when uncontrolled.
   * @default 50
   */
  defaultValue?: number;
  /** Called with the new position as the divider moves. */
  onValueChange?: (value: number) => void;
  /**
   * Whether the divider is a vertical line moving sideways, or a horizontal line moving up and down.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
  /**
   * Width divided by height of the comparison.
   * @default 16 / 9
   */
  ratio?: number;
  /**
   * Percentage moved by an arrow key.
   * @default 2
   */
  step?: number;
  /**
   * Percentage moved by Page Up and Page Down.
   * @default 10
   */
  largeStep?: number;
  /**
   * Accessible name of the slider. Translate it and say what is compared.
   * @default "Comparison"
   */
  label?: string;
  /**
   * Name of the "before" side, used in the spoken value. Translate it.
   * @default "before"
   */
  beforeLabel?: string;
  /**
   * Name of the "after" side, used in the spoken value. Translate it.
   * @default "after"
   */
  afterLabel?: string;
  /**
   * Builds the spoken `aria-valuetext` from the position. Replace it to translate the whole sentence.
   * @default (value) => `${value}% ${beforeLabel}, ${100 - value}% ${afterLabel}`
   */
  valueText?: (value: number) => string;
}

const clamp = (value: number) => Math.min(MAX, Math.max(MIN, value));

/** Overlays two pieces of media and reveals them either side of a draggable, keyboard-operable divider. */
export const Compare = forwardRef<HTMLDivElement, CompareProps>(function Compare(props, ref) {
  const {
    before,
    after,
    value,
    defaultValue = 50,
    onValueChange,
    orientation = "horizontal",
    ratio = 16 / 9,
    step = 2,
    largeStep = 10,
    label = "Comparison",
    beforeLabel = "before",
    afterLabel = "after",
    valueText,
    className,
    style,
    ...rest
  } = useDefaults("Compare", props);
  const [position, setPosition] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const current = Math.round(clamp(position));
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dragging = useRef(false);
  const vertical = orientation === "vertical";
  const spokenValue = `${current}% ${beforeLabel}, ${MAX - current}% ${afterLabel}`;

  const moveTo = (clientX: number, clientY: number) => {
    const root = rootRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const size = vertical ? rect.height : rect.width;
    if (size === 0) return;
    const rtl = !vertical && getComputedStyle(root).direction === "rtl";
    const offset = vertical ? clientY - rect.top : rtl ? rect.right - clientX : clientX - rect.left;
    setPosition(clamp(Math.round((offset / size) * MAX)));
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    dragging.current = true;
    // jsdom and some older browsers lack pointer capture; dragging still works while the pointer stays over the element.
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.currentTarget.focus();
    moveTo(event.clientX, event.clientY);
  };
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) moveTo(event.clientX, event.clientY);
  };
  const endDrag = () => {
    dragging.current = false;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const rtl = !vertical && getComputedStyle(event.currentTarget).direction === "rtl";
    const towardsMax = rtl ? ["ArrowLeft", "ArrowUp"] : ["ArrowRight", "ArrowUp"];
    const towardsMin = rtl ? ["ArrowRight", "ArrowDown"] : ["ArrowLeft", "ArrowDown"];
    let next: number;
    if (towardsMax.includes(event.key)) next = current + step;
    else if (towardsMin.includes(event.key)) next = current - step;
    else if (event.key === "PageUp") next = current + largeStep;
    else if (event.key === "PageDown") next = current - largeStep;
    else if (event.key === "Home") next = MIN;
    else if (event.key === "End") next = MAX;
    else return;
    event.preventDefault();
    setPosition(clamp(next));
  };

  return (
    <div
      ref={(node) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={cx("jp-compare", className)}
      data-orientation={orientation}
      style={withCustomProperties(
        { "--jp-compare-position": `${current}%`, "--jp-compare-ratio": ratio },
        style,
      )}
      {...rest}
    >
      <div className="jp-compare__layer jp-compare__layer--after">{after}</div>
      <div className="jp-compare__layer jp-compare__layer--before">{before}</div>
      <div
        className="jp-compare__handle"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation={orientation}
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        aria-valuenow={current}
        aria-valuetext={valueText ? valueText(current) : spokenValue}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <span className="jp-compare__knob">
          <ArrowsHorizontalIcon />
        </span>
      </div>
    </div>
  );
});
