"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import {
  Children,
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useRef,
} from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

interface StripPosition {
  index: number;
}

const PositionContext = createContext<StripPosition | null>(null);

export interface ThumbnailStripProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  /** Controlled index of the selected thumbnail. Pair it with a Carousel's or Lightbox's index. */
  value?: number;
  /**
   * Initially selected index when uncontrolled.
   * @default 0
   */
  defaultValue?: number;
  /** Called with the index of the thumbnail the user picked. */
  onValueChange?: (value: number) => void;
  /**
   * Thumbnail size.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
}

/** A scrollable row of thumbnails where exactly one is selected, to drive a Carousel or Lightbox. */
export const ThumbnailStrip = forwardRef<HTMLDivElement, ThumbnailStripProps>(
  function ThumbnailStrip(props, ref) {
    const {
      value,
      defaultValue = 0,
      onValueChange,
      size = "md",
      className,
      children,
      ...rest
    } = useDefaults("ThumbnailStrip", props);
    const [selected, setSelected] = useControllableState({
      value,
      defaultValue,
      onChange: onValueChange,
    });
    const stripRef = useRef<HTMLDivElement | null>(null);

    // Keeps the selected thumbnail visible when the selection is driven from elsewhere.
    useEffect(() => {
      const checked = stripRef.current?.querySelector("[data-checked]");
      // scrollIntoView is missing in jsdom.
      checked?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    }, [selected]);

    return (
      <RadioGroup
        ref={(node: HTMLDivElement | null) => {
          stripRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        value={String(selected)}
        onValueChange={(next) => setSelected(Number(next))}
        className={cx("jp-thumbnail-strip", className)}
        data-size={size}
        {...rest}
      >
        {Children.map(children, (child, index) => (
          <PositionContext.Provider value={{ index }}>{child}</PositionContext.Provider>
        ))}
      </RadioGroup>
    );
  },
);

export interface ThumbnailStripItemProps
  extends Omit<ComponentPropsWithoutRef<"button">, "value" | "onChange"> {
  /** Disables this thumbnail. */
  disabled?: boolean;
}

/** One thumbnail. Its accessible name comes from the image's alt text, so give the image real alt text. Must be a direct child of ThumbnailStrip. */
export const ThumbnailStripItem = forwardRef<HTMLButtonElement, ThumbnailStripItemProps>(
  function ThumbnailStripItem({ className, ...rest }, ref) {
    const position = useContext(PositionContext);
    if (!position) throw new Error("ThumbnailStripItem must be a direct child of ThumbnailStrip");
    return (
      <Radio.Root
        ref={ref}
        value={String(position.index)}
        nativeButton
        render={<button type="button" />}
        className={cx("jp-thumbnail-strip__item", className)}
        {...(rest as object)}
      />
    );
  },
);
