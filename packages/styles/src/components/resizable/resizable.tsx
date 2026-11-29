"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import {
  Children,
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  isValidElement,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useContext,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { cx } from "../../internal/cx.ts";
import { withCustomProperties } from "../../internal/layout-style.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

const FULL_SIZE = 100;
const DEFAULT_MIN_SIZE = 10;
const DEFAULT_KEYBOARD_STEP = 5;

type Orientation = "horizontal" | "vertical";

interface Limits {
  min: number;
  max: number;
}

interface DragStart {
  pointer: number;
  sizes: number[];
}

interface ResizableContextValue {
  orientation: Orientation;
  sizes: number[];
  limits: Limits[];
  keyboardStep: number;
  baseId: string;
  containerRef: RefObject<HTMLDivElement | null>;
  commit: (sizes: number[]) => void;
}

const ResizableContext = createContext<ResizableContextValue | null>(null);
const IndexContext = createContext(0);

function useResizable(part: string): ResizableContextValue {
  const context = useContext(ResizableContext);
  if (!context) throw new Error(`${part} must be rendered inside ResizablePanels`);
  return context;
}

function equalSizes(count: number): number[] {
  return Array.from({ length: count }, () => FULL_SIZE / count);
}

/** Range the boundary after panel `index` can occupy as the size of the panel before it. */
function boundaryRange(sizes: number[], limits: Limits[], index: number): Limits | undefined {
  const before = sizes[index];
  const after = sizes[index + 1];
  const beforeLimits = limits[index];
  const afterLimits = limits[index + 1];
  if (before === undefined || after === undefined || !beforeLimits || !afterLimits) {
    return undefined;
  }
  const total = before + after;
  const min = Math.max(beforeLimits.min, total - afterLimits.max);
  const max = Math.min(beforeLimits.max, total - afterLimits.min);
  return min <= max ? { min, max } : undefined;
}

/** Sizes after moving the boundary after panel `index` to `target`, clamped to both panels' limits. */
function moveBoundary(sizes: number[], limits: Limits[], index: number, target: number): number[] {
  const range = boundaryRange(sizes, limits, index);
  const before = sizes[index];
  const after = sizes[index + 1];
  if (!range || before === undefined || after === undefined) return sizes;
  const next = Math.min(Math.max(target, range.min), range.max);
  return sizes.map((size, position) => {
    if (position === index) return next;
    if (position === index + 1) return before + after - next;
    return size;
  });
}

function panelId(baseId: string, index: number): string {
  return `${baseId}-panel-${index}`;
}

function isHandle(child: ReactNode): boolean {
  return isValidElement(child) && child.type === ResizableHandle;
}

export interface ResizablePanelsProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  /**
   * `horizontal` places panels side by side with vertical handles; `vertical` stacks them.
   * @default "horizontal"
   */
  orientation?: Orientation;
  /** Controlled panel sizes as percentages that add up to 100, one per ResizablePanel. */
  sizes?: number[];
  /** Initial panel sizes when uncontrolled. Panels share the space equally when omitted. */
  defaultSizes?: number[];
  /** Called with the new sizes while a handle is dragged or operated by keyboard. */
  onSizesChange?: (sizes: number[]) => void;
  /**
   * Percentage a handle moves per arrow key press.
   * @default 5
   */
  keyboardStep?: number;
  /** Alternating ResizablePanel and ResizableHandle elements, starting and ending with a panel. */
  children?: ReactNode;
}

/** Lays out panels that the user can resize with a pointer or the keyboard. */
export const ResizablePanels = forwardRef<HTMLDivElement, ResizablePanelsProps>(
  function ResizablePanels(props, ref) {
    const {
      orientation = "horizontal",
      sizes: sizesProp,
      defaultSizes,
      onSizesChange,
      keyboardStep = DEFAULT_KEYBOARD_STEP,
      className,
      children,
      ...rest
    } = useDefaults("ResizablePanels", props);
    const baseId = useId();
    const containerRef = useRef<HTMLDivElement | null>(null);
    useImperativeHandle(ref, () => containerRef.current as HTMLDivElement);
    const items = Children.toArray(children);
    const panelLimits = items.flatMap((child): Limits[] =>
      isValidElement<ResizablePanelProps>(child) && child.type === ResizablePanel
        ? [{ min: child.props.minSize ?? DEFAULT_MIN_SIZE, max: child.props.maxSize ?? FULL_SIZE }]
        : [],
    );
    const count = panelLimits.length;
    const [uncontrolled, setUncontrolled] = useState(() => defaultSizes);
    const requested = sizesProp ?? uncontrolled;
    const sizes = requested?.length === count ? requested : equalSizes(count);

    const commit = (next: number[]) => {
      if (sizesProp === undefined) setUncontrolled(next);
      onSizesChange?.(next);
    };
    const context: ResizableContextValue = {
      orientation,
      sizes,
      limits: panelLimits,
      keyboardStep,
      baseId,
      containerRef,
      commit,
    };

    let panelIndex = 0;
    let handleIndex = 0;
    const indexed = items.map((child) => {
      const index = isHandle(child) ? handleIndex++ : panelIndex++;
      return (
        <IndexContext.Provider key={isValidElement(child) ? child.key : index} value={index}>
          {child}
        </IndexContext.Provider>
      );
    });

    return (
      <ResizableContext.Provider value={context}>
        <div
          ref={containerRef}
          className={cx("jp-resizable", className)}
          data-orientation={orientation}
          {...rest}
        >
          {indexed}
        </div>
      </ResizableContext.Provider>
    );
  },
);

export interface ResizablePanelProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Smallest size the panel can reach, as a percentage of the group.
   * @default 10
   */
  minSize?: number;
  /**
   * Largest size the panel can reach, as a percentage of the group.
   * @default 100
   */
  maxSize?: number;
}

/** One resizable region. Its size comes from the parent ResizablePanels. */
export const ResizablePanel = forwardRef<HTMLDivElement, ResizablePanelProps>(
  function ResizablePanel(
    { minSize: _minSize, maxSize: _maxSize, className, style, ...rest },
    ref,
  ) {
    const { baseId, sizes } = useResizable("ResizablePanel");
    const index = useContext(IndexContext);
    return (
      <div
        ref={ref}
        id={panelId(baseId, index)}
        className={cx("jp-resizable__panel", className)}
        style={withCustomProperties({ "--jp-resizable-size": sizes[index] }, style)}
        {...rest}
      />
    );
  },
);

export interface ResizableHandleProps extends ComponentPropsWithoutRef<"div"> {}

/**
 * The draggable separator between two panels. Give it an `aria-label` that names what it resizes.
 */
export const ResizableHandle = forwardRef<HTMLDivElement, ResizableHandleProps>(
  function ResizableHandle({ className, ...rest }, ref) {
    const { orientation, sizes, limits, keyboardStep, baseId, containerRef, commit } =
      useResizable("ResizableHandle");
    const index = useContext(IndexContext);
    const dragStart = useRef<DragStart | null>(null);
    const [dragging, setDragging] = useState(false);
    const horizontal = orientation === "horizontal";
    const range = boundaryRange(sizes, limits, index);
    const now = sizes[index] ?? 0;

    const direction = (): 1 | -1 =>
      horizontal &&
      containerRef.current &&
      getComputedStyle(containerRef.current).direction === "rtl"
        ? -1
        : 1;

    const moveTo = (target: number) => {
      const next = moveBoundary(sizes, limits, index, target);
      if (next !== sizes) commit(next);
    };

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (!range) return;
      const forward = horizontal ? "ArrowRight" : "ArrowDown";
      const backward = horizontal ? "ArrowLeft" : "ArrowUp";
      const sign = direction();
      if (event.key === forward) moveTo(now + keyboardStep * sign);
      else if (event.key === backward) moveTo(now - keyboardStep * sign);
      else if (event.key === "Home") moveTo(range.min);
      else if (event.key === "End") moveTo(range.max);
      else return;
      event.preventDefault();
    };

    const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      dragStart.current = { pointer: horizontal ? event.clientX : event.clientY, sizes };
      setDragging(true);
    };

    const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
      const start = dragStart.current;
      const container = containerRef.current;
      if (!start || !container) return;
      const rect = container.getBoundingClientRect();
      const extent = horizontal ? rect.width : rect.height;
      if (extent === 0) return;
      const travelled = (horizontal ? event.clientX : event.clientY) - start.pointer;
      const startSize = start.sizes[index] ?? 0;
      const next = moveBoundary(
        start.sizes,
        limits,
        index,
        startSize + ((travelled * direction()) / extent) * FULL_SIZE,
      );
      commit(next);
    };

    const endDrag = () => {
      dragStart.current = null;
      setDragging(false);
    };

    return (
      <div
        ref={ref}
        {...mergeProps<"div">(
          {
            className: cx("jp-resizable__handle", className),
            role: "separator",
            tabIndex: 0,
            "aria-orientation": horizontal ? "vertical" : "horizontal",
            "aria-valuenow": Math.round(now),
            "aria-valuemin": Math.round(range?.min ?? now),
            "aria-valuemax": Math.round(range?.max ?? now),
            "aria-controls": panelId(baseId, index),
            "data-orientation": orientation,
            "data-dragging": dragging ? "" : undefined,
            onKeyDown,
            onPointerDown,
            onPointerMove,
            onPointerUp: endDrag,
            onPointerCancel: endDrag,
          } as ComponentPropsWithoutRef<"div">,
          rest,
        )}
      />
    );
  },
);
