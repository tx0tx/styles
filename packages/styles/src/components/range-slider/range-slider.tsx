"use client";

import { forwardRef } from "react";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { type SliderProps, SliderShell } from "../slider/slider.tsx";

const DEFAULT_MIN = 0;
const DEFAULT_MAX = 100;
const DEFAULT_STEP = 1;

export interface RangeSliderProps
  extends Omit<SliderProps, "value" | "defaultValue" | "onValueChange" | "onValueCommitted"> {
  /** Controlled `[low, high]` pair. */
  value?: [number, number];
  /** Initial `[low, high]` pair when uncontrolled. Defaults to the full range. */
  defaultValue?: [number, number];
  /** Called with the new `[low, high]` pair while the user drags or presses keys. */
  onValueChange?: (value: [number, number]) => void;
  /** Called once when the user finishes a drag or key press. Use it to save. */
  onValueCommitted?: (value: [number, number]) => void;
  /**
   * Smallest gap allowed between the two thumbs, in value units. It is rounded up to a whole
   * number of steps.
   * @default 0
   */
  minDistance?: number;
  /**
   * Accessible names of the low and high thumbs. Translate them for other locales.
   * @default ["Minimum", "Maximum"]
   */
  thumbLabels?: [string, string];
}

const DEFAULT_THUMB_LABELS: [string, string] = ["Minimum", "Maximum"];

/** Picks a span between two numbers with two thumbs, e.g. a price range. */
export const RangeSlider = forwardRef<HTMLDivElement, RangeSliderProps>(
  function RangeSlider(props, ref) {
    const {
      value,
      defaultValue,
      onValueChange,
      onValueCommitted,
      minDistance = 0,
      thumbLabels = DEFAULT_THUMB_LABELS,
      min = DEFAULT_MIN,
      max = DEFAULT_MAX,
      step = DEFAULT_STEP,
      ...rest
    } = useDefaults("RangeSlider", props);

    return (
      <SliderShell
        ref={ref}
        {...rest}
        min={min}
        max={max}
        step={step}
        value={value}
        defaultValue={value === undefined ? (defaultValue ?? [min, max]) : undefined}
        onValueChange={(next) => onValueChange?.(next as [number, number])}
        onValueCommitted={(next) => onValueCommitted?.(next as [number, number])}
        minStepsBetweenValues={Math.ceil(minDistance / step)}
        thumbLabels={thumbLabels}
      />
    );
  },
);
