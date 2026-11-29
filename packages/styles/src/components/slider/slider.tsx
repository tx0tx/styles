"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import {
  type ComponentPropsWithoutRef,
  type CSSProperties,
  forwardRef,
  type ReactNode,
} from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { useFieldBinding } from "../field/field.tsx";

const PERCENT = 100;

export interface SliderMark {
  /** Position of the tick, in the slider's value units. */
  value: number;
  /** Text under (or beside, when vertical) the tick. */
  label?: string;
}

interface SliderCommonProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange" | "children"> {
  /** Lowest value. */
  min?: number;
  /** Highest value. */
  max?: number;
  /** Granularity of the value. The thumb snaps to `min + n * step`. */
  step?: number;
  /** Granularity used by Page Up, Page Down and Shift + arrow keys. */
  largeStep?: number;
  /** Visible label above the track. Without one, set `aria-label`. */
  label?: ReactNode;
  /** Shows the formatted current value next to the label. */
  showValue?: boolean;
  /** `Intl.NumberFormat` options for the displayed and announced value, e.g. `{ style: "percent" }`. */
  format?: Intl.NumberFormatOptions;
  /** Ticks drawn along the track, with optional labels. */
  marks?: SliderMark[];
  /**
   * Layout direction. Arrow keys follow it.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
  /**
   * Prevents interaction and dims the control.
   * @default false
   */
  disabled?: boolean;
  /** Field name submitted with a form. */
  name?: string;
}

export interface SliderProps extends SliderCommonProps {
  /** Controlled value. */
  value?: number;
  /** Initial value when uncontrolled. */
  defaultValue?: number;
  /** Called with the new value while the user drags or presses keys. */
  onValueChange?: (value: number) => void;
  /** Called once when the user finishes a drag or key press. Use it to save. */
  onValueCommitted?: (value: number) => void;
}

/** Props of the shared implementation behind Slider and RangeSlider. */
export interface SliderShellProps extends SliderCommonProps {
  value?: number | number[] | undefined;
  defaultValue?: number | number[] | undefined;
  onValueChange?: ((value: number | number[]) => void) | undefined;
  onValueCommitted?: ((value: number | number[]) => void) | undefined;
  /** Steps that must stay between range thumbs. */
  minStepsBetweenValues?: number | undefined;
  /** Accessible name of each thumb, in order. Its length is the number of thumbs. */
  thumbLabels: Array<string | undefined>;
}

/** Shared by Slider and RangeSlider so both keep one set of classes and one stylesheet. */
export const SliderShell = forwardRef<HTMLDivElement, SliderShellProps>(
  function SliderShell(props, ref) {
    const {
      value,
      defaultValue,
      onValueChange,
      onValueCommitted,
      minStepsBetweenValues,
      thumbLabels,
      min = 0,
      max = PERCENT,
      step = 1,
      largeStep,
      label,
      showValue = false,
      format,
      marks,
      orientation = "horizontal",
      disabled,
      name,
      className,
      "aria-label": ariaLabel,
      "aria-labelledby": labelledBy,
      "aria-describedby": describedBy,
      ...rest
    } = props;
    const field = useFieldBinding({ "aria-describedby": describedBy, disabled });
    const fieldLabelledBy = label === undefined ? (labelledBy ?? field.labelId) : labelledBy;
    const hasHeader = label !== undefined || showValue;

    return (
      <BaseSlider.Root
        ref={ref}
        className={cx("jp-slider", className)}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => onValueChange?.(next)}
        onValueCommitted={(next) => onValueCommitted?.(next)}
        minStepsBetweenValues={minStepsBetweenValues}
        min={min}
        max={max}
        step={step}
        largeStep={largeStep}
        format={format}
        orientation={orientation}
        disabled={field.disabled}
        name={name}
        aria-label={ariaLabel}
        aria-labelledby={fieldLabelledBy}
        aria-describedby={field["aria-describedby"]}
        data-invalid={field.invalid ? "" : undefined}
        data-marks={marks?.some((mark) => mark.label) ? "labelled" : undefined}
        {...rest}
      >
        {hasHeader ? (
          <div className="jp-slider__header">
            {label !== undefined ? (
              <BaseSlider.Label className="jp-slider__label">{label}</BaseSlider.Label>
            ) : null}
            {showValue ? <BaseSlider.Value className="jp-slider__value" /> : null}
          </div>
        ) : null}
        <BaseSlider.Control className="jp-slider__control">
          <BaseSlider.Track className="jp-slider__track">
            <BaseSlider.Indicator className="jp-slider__indicator" />
            {marks?.map((mark) => {
              const position = `${((mark.value - min) / (max - min)) * PERCENT}%`;
              return (
                <span
                  key={mark.value}
                  className="jp-slider__mark"
                  style={{ "--_mark-position": position } as CSSProperties}
                  aria-hidden="true"
                >
                  {mark.label ? <span className="jp-slider__mark-label">{mark.label}</span> : null}
                </span>
              );
            })}
            {thumbLabels.map((thumbLabel, index) => (
              <BaseSlider.Thumb
                key={index}
                index={index}
                aria-label={thumbLabel}
                aria-labelledby={fieldLabelledBy}
                aria-invalid={field.invalid || undefined}
                className="jp-slider__thumb"
              />
            ))}
          </BaseSlider.Track>
        </BaseSlider.Control>
      </BaseSlider.Root>
    );
  },
);

/** Picks one number from a range by dragging or with the arrow keys. */
export const Slider = forwardRef<HTMLDivElement, SliderProps>(function Slider(props, ref) {
  const {
    value,
    defaultValue,
    onValueChange,
    onValueCommitted,
    "aria-label": ariaLabel,
    ...rest
  } = useDefaults("Slider", props);
  return (
    <SliderShell
      ref={ref}
      {...rest}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => onValueChange?.(next as number)}
      onValueCommitted={(next) => onValueCommitted?.(next as number)}
      thumbLabels={[ariaLabel]}
    />
  );
});
