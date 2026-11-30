"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";
import {
  Children,
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { useMediaQuery } from "../../hooks/use-media-query.ts";
import { cx } from "../../internal/cx.ts";
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "../../internal/icons.tsx";
import { withCustomProperties } from "../../internal/layout-style.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { IconButton, type IconButtonProps } from "../icon-button/icon-button.tsx";

const DEFAULT_AUTOPLAY_INTERVAL_MS = 5000;
const REQUIRED_OBSERVERS = ["IntersectionObserver", "ResizeObserver", "MutationObserver"] as const;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const TEXT_ENTRY_SELECTOR = "input, textarea, select, [contenteditable]";

type EmblaApi = NonNullable<UseEmblaCarouselType[1]>;

interface CarouselContextValue {
  emblaRef: UseEmblaCarouselType[0];
  api: EmblaApi | undefined;
  index: number;
  snapCount: number;
  loop: boolean;
  slideLabel: (position: number, total: number) => string;
  slideRoleDescription: string;
  registerSlideCount: (count: number) => void;
  live: boolean;
  scrollTo: (index: number) => void;
}

const CarouselContext = createContext<CarouselContextValue | null>(null);

function useCarousel(part: string): CarouselContextValue {
  const context = useContext(CarouselContext);
  if (!context) throw new Error(`${part} must be rendered inside a Carousel`);
  return context;
}

interface SlidePosition {
  index: number;
  count: number;
}

const SlideContext = createContext<SlidePosition | null>(null);

export interface CarouselProps
  extends Omit<ComponentPropsWithoutRef<"section">, "defaultValue" | "onChange"> {
  /** Controlled index of the visible slide (or first visible slide of the group). */
  value?: number;
  /**
   * Initial index when uncontrolled.
   * @default 0
   */
  defaultValue?: number;
  /** Called with the new index when the visible slide changes. */
  onValueChange?: (value: number) => void;
  /**
   * Wraps from the last slide to the first and back.
   * @default false
   */
  loop?: boolean;
  /**
   * How many slides are visible at once.
   * @default 1
   */
  slidesPerView?: number;
  /**
   * Advances on a timer. Off by default; when on, a visible pause button is shown, and it stops while hovered, while focus is inside and when the user prefers reduced motion.
   * @default false
   */
  autoplay?: boolean;
  /**
   * Time between slides, in milliseconds, when `autoplay` is on.
   * @default 5000
   */
  autoplayInterval?: number;
  /**
   * Accessible name of the pause button while the slides advance. Translate it.
   * @default "Pause slide show"
   */
  pauseLabel?: string;
  /**
   * Accessible name of the pause button while it is paused. Translate it.
   * @default "Start slide show"
   */
  playLabel?: string;
  /**
   * Spoken type of the whole component (`aria-roledescription`). Translate it.
   * @default "carousel"
   */
  roleDescription?: string;
  /**
   * Spoken type of each slide (`aria-roledescription`). Translate it.
   * @default "slide"
   */
  slideRoleDescription?: string;
  /**
   * Builds each slide's accessible name from its 1-based position and the total. Translate or restyle it.
   * @default (position, total) => `${position} of ${total}`
   */
  slideLabel?: (position: number, total: number) => string;
}

const defaultSlideLabel = (position: number, total: number) => `${position} of ${total}`;

function isRightToLeft(element: Element): boolean {
  return getComputedStyle(element).direction === "rtl";
}

/** A row of slides you move through with buttons, dots, arrow keys or a swipe. Built on Embla, following the WAI-ARIA carousel pattern. */
export const Carousel = forwardRef<HTMLElement, CarouselProps>(function Carousel(props, ref) {
  const {
    value,
    defaultValue = 0,
    onValueChange,
    loop = false,
    slidesPerView = 1,
    autoplay = false,
    autoplayInterval = DEFAULT_AUTOPLAY_INTERVAL_MS,
    pauseLabel = "Pause slide show",
    playLabel = "Start slide show",
    roleDescription = "carousel",
    slideRoleDescription = "slide",
    slideLabel = defaultSlideLabel,
    className,
    style,
    children,
    onKeyDown,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    ...rest
  } = useDefaults("Carousel", props);

  const startIndex = useRef(value ?? defaultValue).current;
  const direction = useDirection();
  const options = useMemo(
    () => ({
      direction,
      // Embla constructs these observers unconditionally. Without them (old engines, jsdom) it
      // stays inactive and the carousel renders its first slide instead of throwing.
      active: REQUIRED_OBSERVERS.every((name) => typeof globalThis[name] === "function"),
      loop,
      startIndex,
      align: "start" as const,
      containScroll: loop ? (false as const) : ("trimSnaps" as const),
    }),
    [direction, loop, startIndex],
  );
  const [emblaRef, api] = useEmblaCarousel(options);
  const [index, setIndex] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const indexRef = useRef(index);
  indexRef.current = index;
  const [snapCount, setSnapCount] = useState(0);
  const [slideCount, setSlideCount] = useState(0);

  useEffect(() => {
    if (!api) return;
    const sync = () => {
      setSnapCount(api.scrollSnapList().length);
      const selected = api.selectedScrollSnap();
      if (selected !== indexRef.current) setIndex(selected);
    };
    sync();
    api.on("select", sync).on("reInit", sync);
    return () => {
      api.off("select", sync).off("reInit", sync);
    };
  }, [api, setIndex]);

  // Follows a controlled `value` that moved without a user gesture.
  useEffect(() => {
    if (api && value !== undefined && value !== api.selectedScrollSnap()) api.scrollTo(value);
  }, [api, value]);

  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const autoplayAvailable = autoplay && !reducedMotion;
  const running = autoplayAvailable && !paused && !hovered && !focusInside;

  useEffect(() => {
    if (!api || !running) return;
    const timer = setInterval(() => {
      if (api.canScrollNext()) api.scrollNext();
      else api.scrollTo(0);
    }, autoplayInterval);
    return () => clearInterval(timer);
  }, [api, running, autoplayInterval]);

  const scrollTo = useCallback((target: number) => api?.scrollTo(target), [api]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !api) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if ((event.target as Element).closest(TEXT_ENTRY_SELECTOR)) return;
    event.preventDefault();
    const towardsStart = (event.key === "ArrowLeft") !== isRightToLeft(event.currentTarget);
    if (towardsStart) api.scrollPrev();
    else api.scrollNext();
  };

  const context: CarouselContextValue = {
    emblaRef,
    api,
    index,
    snapCount: snapCount > 0 ? snapCount : slideCount,
    loop,
    slideLabel,
    slideRoleDescription,
    registerSlideCount: setSlideCount,
    live: !running,
    scrollTo,
  };

  return (
    <CarouselContext.Provider value={context}>
      <section
        ref={ref}
        role="region"
        aria-roledescription={roleDescription}
        className={cx("jp-carousel", className)}
        style={withCustomProperties({ "--jp-carousel-slides": slidesPerView }, style)}
        onKeyDown={handleKeyDown}
        onMouseEnter={(event) => {
          setHovered(true);
          onMouseEnter?.(event);
        }}
        onMouseLeave={(event) => {
          setHovered(false);
          onMouseLeave?.(event);
        }}
        onFocus={(event) => {
          setFocusInside(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocusInside(false);
          onBlur?.(event);
        }}
        {...rest}
      >
        {autoplayAvailable ? (
          <IconButton
            className="jp-carousel__autoplay"
            size="sm"
            variant="soft"
            aria-label={paused ? playLabel : pauseLabel}
            onClick={() => setPaused((previous) => !previous)}
          >
            {paused ? <PlayIcon /> : <PauseIcon />}
          </IconButton>
        ) : null}
        {children}
      </section>
    </CarouselContext.Provider>
  );
});

export interface CarouselContentProps extends ComponentPropsWithoutRef<"div"> {
  /** The CarouselSlide elements. Each must be a direct child so it can be numbered. */
  children?: ReactNode;
}

/** The scrolling track. Put one CarouselSlide per item directly inside it. */
export const CarouselContent = forwardRef<HTMLDivElement, CarouselContentProps>(
  function CarouselContent({ className, children, ...rest }, ref) {
    const { emblaRef, live, registerSlideCount } = useCarousel("CarouselContent");
    const count = Children.count(children);
    useEffect(() => registerSlideCount(count), [count, registerSlideCount]);

    return (
      <div ref={emblaRef} className="jp-carousel__viewport">
        <div
          ref={ref}
          className={cx("jp-carousel__content", className)}
          aria-live={live ? "polite" : "off"}
          {...rest}
        >
          {Children.map(children, (child, index) => (
            <SlideContext.Provider value={{ index, count }}>{child}</SlideContext.Provider>
          ))}
        </div>
      </div>
    );
  },
);

export interface CarouselSlideProps extends ComponentPropsWithoutRef<"div"> {}

/** One slide. Named "N of M" for assistive technology unless you pass your own `aria-label`. */
export const CarouselSlide = forwardRef<HTMLDivElement, CarouselSlideProps>(function CarouselSlide(
  { className, ...rest },
  ref,
) {
  const { slideLabel, slideRoleDescription } = useCarousel("CarouselSlide");
  const position = useContext(SlideContext);
  return (
    // biome-ignore lint/a11y/useSemanticElements: the WAI-ARIA carousel pattern requires role=group with aria-roledescription=slide.
    <div
      ref={ref}
      role="group"
      aria-roledescription={slideRoleDescription}
      aria-label={position ? slideLabel(position.index + 1, position.count) : undefined}
      className={cx("jp-carousel__slide", className)}
      {...rest}
    />
  );
});

type CarouselStepProps = Omit<IconButtonProps, "aria-label" | "children" | "variant" | "shape">;

export interface CarouselPreviousProps extends CarouselStepProps {
  /**
   * Accessible name. Translate it.
   * @default "Previous slide"
   */
  label?: string;
}

/** Moves to the previous slide. At the first slide of a non-looping carousel it is marked `aria-disabled`. */
export const CarouselPrevious = forwardRef<HTMLButtonElement, CarouselPreviousProps>(
  function CarouselPrevious({ label = "Previous slide", className, onClick, ...rest }, ref) {
    const { api, index, loop } = useCarousel("CarouselPrevious");
    const atStart = !loop && index <= 0;
    return (
      <IconButton
        ref={ref}
        variant="outline"
        shape="round"
        aria-label={label}
        aria-disabled={atStart || undefined}
        className={cx("jp-carousel__nav", className)}
        data-side="start"
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !atStart) api?.scrollPrev();
        }}
        {...rest}
      >
        <ChevronLeftIcon />
      </IconButton>
    );
  },
);

export interface CarouselNextProps extends CarouselStepProps {
  /**
   * Accessible name. Translate it.
   * @default "Next slide"
   */
  label?: string;
}

/** Moves to the next slide. At the last slide of a non-looping carousel it is marked `aria-disabled`. */
export const CarouselNext = forwardRef<HTMLButtonElement, CarouselNextProps>(function CarouselNext(
  { label = "Next slide", className, onClick, ...rest },
  ref,
) {
  const { api, index, loop, snapCount } = useCarousel("CarouselNext");
  const atEnd = !loop && snapCount > 0 && index >= snapCount - 1;
  return (
    <IconButton
      ref={ref}
      variant="outline"
      shape="round"
      aria-label={label}
      aria-disabled={atEnd || undefined}
      className={cx("jp-carousel__nav", className)}
      data-side="end"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !atEnd) api?.scrollNext();
      }}
      {...rest}
    >
      <ChevronRightIcon />
    </IconButton>
  );
});

export interface CarouselDotsProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Accessible name of the group of dots. Translate it.
   * @default "Choose slide"
   */
  label?: string;
  /**
   * Builds the accessible name of each dot from its 1-based position and the total. Translate it.
   * @default (position, total) => `Go to slide ${position} of ${total}`
   */
  dotLabel?: (position: number, total: number) => string;
}

const defaultDotLabel = (position: number, total: number) => `Go to slide ${position} of ${total}`;

/** One button per slide position; the current one is marked with `aria-current`. */
export const CarouselDots = forwardRef<HTMLDivElement, CarouselDotsProps>(function CarouselDots(
  { label = "Choose slide", dotLabel = defaultDotLabel, className, ...rest },
  ref,
) {
  const { index, snapCount, scrollTo } = useCarousel("CarouselDots");
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would add form-control semantics; role=group is the intended grouping.
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={cx("jp-carousel__dots", className)}
      {...rest}
    >
      {Array.from({ length: snapCount }, (_, position) => (
        <button
          key={position}
          type="button"
          className="jp-carousel__dot"
          aria-label={dotLabel(position + 1, snapCount)}
          aria-current={position === index ? "true" : undefined}
          onClick={() => scrollTo(position)}
        />
      ))}
    </div>
  );
});
