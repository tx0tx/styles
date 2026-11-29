"use client";

import {
  Children,
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  isValidElement,
  type ReactNode,
  useContext,
  useMemo,
} from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { cx } from "../../internal/cx.ts";
import { AlertCircleIcon, CheckIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { VisuallyHidden } from "../visually-hidden/visually-hidden.tsx";

type StepStatus = "complete" | "current" | "upcoming" | "error";

interface StepperContextValue {
  current: number;
  orientation: "horizontal" | "vertical";
  clickableCompleted: boolean;
  goTo: (index: number) => void;
  completeLabel: string;
  errorLabel: string;
}

const StepperContext = createContext<StepperContextValue>({
  current: 0,
  orientation: "horizontal",
  clickableCompleted: false,
  goTo: () => {},
  completeLabel: "Completed",
  errorLabel: "Error",
});

const StepIndexContext = createContext(0);

export interface StepperProps
  extends Omit<ComponentPropsWithoutRef<"ol">, "onChange" | "defaultValue"> {
  /** Step elements, in order. */
  children?: ReactNode;
  /** Controlled index of the current step, starting at 0. Earlier steps are complete and later ones upcoming. */
  current?: number;
  /**
   * Initial current step when uncontrolled.
   * @default 0
   */
  defaultCurrent?: number;
  /** Called with the step index when the user picks a completed step. */
  onCurrentChange?: (index: number) => void;
  /**
   * Layout direction.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
  /**
   * Turns completed steps into buttons that go back to that step.
   * @default false
   */
  clickableCompleted?: boolean;
  /**
   * Text read to screen readers before a completed step. Translate it with the rest of the UI.
   * @default "Completed"
   */
  completeLabel?: string;
  /**
   * Text read to screen readers before a step in error. Translate it with the rest of the UI.
   * @default "Error"
   */
  errorLabel?: string;
}

/** Shows progress through an ordered process. Which step is current comes from `current`; the other states follow from it. */
export const Stepper = forwardRef<HTMLOListElement, StepperProps>(function Stepper(props, ref) {
  const {
    current: currentProp,
    defaultCurrent = 0,
    onCurrentChange,
    orientation = "horizontal",
    clickableCompleted = false,
    completeLabel = "Completed",
    errorLabel = "Error",
    className,
    children,
    ...rest
  } = useDefaults("Stepper", props);
  const [current, goTo] = useControllableState({
    value: currentProp,
    defaultValue: defaultCurrent,
    onChange: onCurrentChange,
  });
  const context = useMemo<StepperContextValue>(
    () => ({ current, orientation, clickableCompleted, goTo, completeLabel, errorLabel }),
    [current, orientation, clickableCompleted, goTo, completeLabel, errorLabel],
  );

  return (
    <StepperContext.Provider value={context}>
      <ol
        ref={ref}
        className={cx("jp-stepper", className)}
        data-orientation={orientation}
        {...rest}
      >
        {Children.toArray(children)
          .filter(isValidElement)
          .map((child, index) => (
            <StepIndexContext.Provider key={child.key} value={index}>
              {child}
            </StepIndexContext.Provider>
          ))}
      </ol>
    </StepperContext.Provider>
  );
});

export interface StepProps extends Omit<ComponentPropsWithoutRef<"li">, "title"> {
  /** The step's name, for example "Shipping address". */
  label: ReactNode;
  /** Supporting text under the label. */
  description?: ReactNode;
  /**
   * Marks the step as having a problem, such as invalid fields. It overrides complete and upcoming.
   * @default false
   */
  error?: boolean;
}

/** One step of a Stepper. Its state comes from its position relative to the Stepper's `current`, unless `error` is set. */
export const Step = forwardRef<HTMLLIElement, StepProps>(function Step(
  { label, description, error = false, className, children, ...rest },
  ref,
) {
  const { current, clickableCompleted, goTo, completeLabel, errorLabel } =
    useContext(StepperContext);
  const index = useContext(StepIndexContext);
  const status: StepStatus = error
    ? "error"
    : index < current
      ? "complete"
      : index === current
        ? "current"
        : "upcoming";

  const marker = (
    <span className="jp-stepper__marker" aria-hidden="true">
      {status === "complete" ? <CheckIcon /> : status === "error" ? <AlertCircleIcon /> : index + 1}
    </span>
  );
  const text = (
    <span className="jp-stepper__text">
      <span className="jp-stepper__label">
        {status === "complete" ? <VisuallyHidden>{completeLabel} </VisuallyHidden> : null}
        {status === "error" ? <VisuallyHidden>{errorLabel} </VisuallyHidden> : null}
        {label}
      </span>
      {description ? <span className="jp-stepper__description">{description}</span> : null}
    </span>
  );

  return (
    <li
      ref={ref}
      className={cx("jp-stepper__step", className)}
      data-status={status}
      aria-current={index === current ? "step" : undefined}
      {...rest}
    >
      {clickableCompleted && status === "complete" ? (
        <button type="button" className="jp-stepper__content" onClick={() => goTo(index)}>
          {marker}
          {text}
        </button>
      ) : (
        <div className="jp-stepper__content">
          {marker}
          {text}
        </div>
      )}
      {children}
    </li>
  );
});
