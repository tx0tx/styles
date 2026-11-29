"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useRef,
  useState,
} from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../dialog/dialog.tsx";
import { IconButton } from "../icon-button/icon-button.tsx";

/** Horizontal travel, in pixels, that counts as a swipe rather than a tap or a drag to pan. */
const SWIPE_THRESHOLD_PX = 48;

export interface LightboxItem {
  /** Image address. */
  src: string;
  /** Text alternative of the image. */
  alt: string;
  /** Caption shown under the image. */
  caption?: ReactNode;
}

export interface LightboxProps {
  /** The images to browse, in order. */
  items: LightboxItem[];
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the viewer opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Controlled index of the shown item. */
  index?: number;
  /**
   * Initially shown item when uncontrolled.
   * @default 0
   */
  defaultIndex?: number;
  /** Called with the new index when the user moves to another item. */
  onIndexChange?: (index: number) => void;
  /**
   * Wraps from the last item to the first and back instead of stopping at the ends.
   * @default false
   */
  loop?: boolean;
  /**
   * Accessible name of the viewer dialog. Translate it with the rest of the UI.
   * @default "Image viewer"
   */
  label?: string;
  /**
   * Accessible name of the previous button.
   * @default "Previous image"
   */
  previousLabel?: string;
  /**
   * Accessible name of the next button.
   * @default "Next image"
   */
  nextLabel?: string;
  /**
   * Accessible name of the close button.
   * @default "Close"
   */
  closeLabel?: string;
  /**
   * Accessible name of the zoom button while the image is not zoomed.
   * @default "Zoom in"
   */
  zoomInLabel?: string;
  /**
   * Accessible name of the zoom button while the image is zoomed.
   * @default "Zoom out"
   */
  zoomOutLabel?: string;
  /**
   * Builds the counter text from the 1-based position and the total. Translate or restyle it here.
   * @default (position, total) => `${position} of ${total}`
   */
  counterLabel?: (position: number, total: number) => string;
  /**
   * Element the viewer is rendered into. Pass one inside a themed subtree so the viewer inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Optional DialogTrigger rendered inside the dialog root, for a viewer that opens from its own button. */
  children?: ReactNode;
}

const defaultCounterLabel = (position: number, total: number) => `${position} of ${total}`;

function isRightToLeft(element: Element): boolean {
  return getComputedStyle(element).direction === "rtl";
}

interface StageProps {
  item: LightboxItem;
  position: number;
  total: number;
  atStart: boolean;
  atEnd: boolean;
  onPrevious: () => void;
  onNext: () => void;
  previousLabel: string;
  nextLabel: string;
  zoomInLabel: string;
  zoomOutLabel: string;
  counterLabel: (position: number, total: number) => string;
}

function LightboxStage(props: StageProps) {
  const { item, position, total, atStart, atEnd, onPrevious, onNext } = props;
  // Remembering which item is zoomed resets zoom on navigation without an effect.
  const [zoomedPosition, setZoomedPosition] = useState<number | null>(null);
  const zoomed = zoomedPosition === position;
  const swipeStart = useRef<number | null>(null);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    swipeStart.current = zoomed ? null : event.clientX;
  };
  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (start === null) return;
    const travel = event.clientX - start;
    if (Math.abs(travel) < SWIPE_THRESHOLD_PX) return;
    // Dragging towards the start edge reveals the following item.
    const towardsStart = isRightToLeft(event.currentTarget) ? travel > 0 : travel < 0;
    if (towardsStart) onNext();
    else onPrevious();
  };

  return (
    <>
      <div className="jp-lightbox__toolbar">
        <span className="jp-lightbox__counter" aria-live="polite">
          {props.counterLabel(position + 1, total)}
        </span>
        <IconButton
          size="sm"
          aria-label={zoomed ? props.zoomOutLabel : props.zoomInLabel}
          aria-pressed={zoomed}
          onClick={() => setZoomedPosition(zoomed ? null : position)}
        >
          {zoomed ? <ZoomOutIcon /> : <ZoomInIcon />}
        </IconButton>
      </div>
      <div
        className="jp-lightbox__stage"
        data-zoomed={zoomed ? "" : undefined}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          swipeStart.current = null;
        }}
      >
        <img className="jp-lightbox__image" src={item.src} alt={item.alt} draggable={false} />
      </div>
      <IconButton
        className="jp-lightbox__nav"
        data-side="start"
        aria-label={props.previousLabel}
        aria-disabled={atStart || undefined}
        onClick={onPrevious}
      >
        <ChevronLeftIcon />
      </IconButton>
      <IconButton
        className="jp-lightbox__nav"
        data-side="end"
        aria-label={props.nextLabel}
        aria-disabled={atEnd || undefined}
        onClick={onNext}
      >
        <ChevronRightIcon />
      </IconButton>
      {item.caption ? (
        <DialogDescription className="jp-lightbox__caption">{item.caption}</DialogDescription>
      ) : null}
    </>
  );
}

/** A full-screen viewer for a set of images with previous/next, zoom, captions and swipe. */
export function Lightbox(props: LightboxProps) {
  const {
    items,
    open,
    defaultOpen,
    onOpenChange,
    index,
    defaultIndex = 0,
    onIndexChange,
    loop = false,
    label = "Image viewer",
    previousLabel = "Previous image",
    nextLabel = "Next image",
    closeLabel = "Close",
    zoomInLabel = "Zoom in",
    zoomOutLabel = "Zoom out",
    counterLabel = defaultCounterLabel,
    container,
    children,
  } = useDefaults("Lightbox", props);
  const [rawIndex, setIndex] = useControllableState({
    value: index,
    defaultValue: defaultIndex,
    onChange: onIndexChange,
  });
  const last = items.length - 1;
  const current = Math.min(Math.max(rawIndex, 0), last);
  const atStart = !loop && current <= 0;
  const atEnd = !loop && current >= last;

  const step = useCallback(
    (direction: 1 | -1) => {
      if (items.length < 2) return;
      const target = current + direction;
      if (target < 0 || target > last) {
        if (loop) setIndex(target < 0 ? last : 0);
        return;
      }
      setIndex(target);
    },
    [items.length, current, last, loop, setIndex],
  );
  const previous = useCallback(() => step(-1), [step]);
  const next = useCallback(() => step(1), [step]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const towardsStart = (event.key === "ArrowLeft") !== isRightToLeft(event.currentTarget);
    if (towardsStart) previous();
    else next();
  };

  const item = items[current];

  return (
    <Dialog
      {...(open !== undefined ? { open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      {...(onOpenChange ? { onOpenChange } : {})}
    >
      {children}
      <DialogContent
        size="full"
        className="jp-lightbox"
        closeLabel={closeLabel}
        {...(container !== undefined ? { container } : {})}
        onKeyDown={handleKeyDown}
      >
        <DialogTitle className="jp-visually-hidden">{label}</DialogTitle>
        {item ? (
          <LightboxStage
            item={item}
            position={current}
            total={items.length}
            atStart={atStart}
            atEnd={atEnd}
            onPrevious={previous}
            onNext={next}
            previousLabel={previousLabel}
            nextLabel={nextLabel}
            zoomInLabel={zoomInLabel}
            zoomOutLabel={zoomOutLabel}
            counterLabel={counterLabel}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
