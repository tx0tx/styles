"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { useRender } from "@base-ui/react/use-render";
import {
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface TooltipProviderProps {
  /** The tooltips that share these timings. Usually the whole app or a toolbar. */
  children?: ReactNode;
  /** Milliseconds before a tooltip opens on hover. A trigger's own `delay` overrides it. */
  delay?: number;
  /** Milliseconds before a tooltip closes. A trigger's own `closeDelay` overrides it. */
  closeDelay?: number;
  /**
   * Milliseconds after one tooltip closes during which the next opens instantly, so moving
   * along a toolbar does not restart the delay.
   * @default 400
   */
  timeout?: number;
}

/** Shares delays between tooltips so moving across a toolbar feels continuous. Optional. */
export function TooltipProvider({ children, delay, closeDelay, timeout }: TooltipProviderProps) {
  return (
    <BaseTooltip.Provider
      {...(delay !== undefined ? { delay } : {})}
      {...(closeDelay !== undefined ? { closeDelay } : {})}
      {...(timeout !== undefined ? { timeout } : {})}
    >
      {children}
    </BaseTooltip.Provider>
  );
}

export interface TooltipProps {
  /** A TooltipTrigger and a TooltipContent. */
  children?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the tooltip opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Prevents the tooltip from opening.
   * @default false
   */
  disabled?: boolean;
}

interface TooltipDescription {
  id: string;
  open: boolean;
  setContentId: (id: string | undefined) => void;
}

const TooltipDescriptionContext = createContext<TooltipDescription | null>(null);

/** A short text hint shown when its trigger is hovered or keyboard-focused. */
export function Tooltip({
  children,
  open,
  defaultOpen,
  onOpenChange,
  disabled = false,
}: TooltipProps) {
  const generatedId = useId();
  const [contentId, setContentId] = useState<string | undefined>(undefined);
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  const description = useMemo(
    () => ({ id: contentId ?? generatedId, open: isOpen, setContentId }),
    [contentId, generatedId, isOpen],
  );
  return (
    <TooltipDescriptionContext.Provider value={description}>
      <BaseTooltip.Root open={isOpen} onOpenChange={(next) => setOpen(next)} disabled={disabled}>
        {children}
      </BaseTooltip.Root>
    </TooltipDescriptionContext.Provider>
  );
}

export interface TooltipTriggerProps extends ComponentPropsWithoutRef<"button"> {
  /** The element the tooltip describes, usually `render={<Button />}` or `render={<a href="..." />}`. */
  render?: useRender.RenderProp;
  /**
   * Milliseconds to wait before opening on hover. Keyboard focus opens it immediately.
   * @default 600
   */
  delay?: number;
  /**
   * Milliseconds to wait before closing.
   * @default 0
   */
  closeDelay?: number;
  /**
   * Whether pressing the trigger closes the tooltip.
   * @default true
   */
  closeOnClick?: boolean;
}

/** The element a tooltip describes. It renders a button unless `render` swaps the element. */
export const TooltipTrigger = forwardRef<HTMLButtonElement, TooltipTriggerProps>(
  function TooltipTrigger(props, ref) {
    const description = useContext(TooltipDescriptionContext);
    const describedBy = description?.open
      ? [props["aria-describedby"], description.id].filter(Boolean).join(" ")
      : props["aria-describedby"];
    return (
      <BaseTooltip.Trigger
        ref={ref}
        {...(props as object)}
        {...(describedBy !== undefined ? { "aria-describedby": describedBy } : {})}
      />
    );
  },
);

export interface TooltipContentProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Side of the trigger the tooltip appears on. It flips when there is no room.
   * @default "top"
   */
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
  /**
   * Alignment along the chosen side.
   * @default "center"
   */
  align?: "start" | "center" | "end";
  /**
   * Distance in pixels between the trigger and the tooltip.
   * @default 6
   */
  sideOffset?: number;
  /**
   * Shows an arrow pointing at the trigger.
   * @default false
   */
  arrow?: boolean;
  /**
   * Element the tooltip is rendered into. Pass one inside a themed subtree so the tooltip inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

const DEFAULT_SIDE_OFFSET = 6;

/** The hint bubble. Text only: it is never focusable and disappears when the pointer leaves. */
export const TooltipContent = forwardRef<HTMLDivElement, TooltipContentProps>(
  function TooltipContent(props, ref) {
    const {
      side = "top",
      align = "center",
      sideOffset = DEFAULT_SIDE_OFFSET,
      arrow = false,
      container,
      className,
      children,
      id,
      ...rest
    } = useDefaults("TooltipContent", props);
    const description = useContext(TooltipDescriptionContext);
    const setContentId = description?.setContentId;
    useEffect(() => {
      if (id === undefined || setContentId === undefined) return undefined;
      setContentId(id);
      return () => setContentId(undefined);
    }, [id, setContentId]);
    return (
      <BaseTooltip.Portal {...(container ? { container } : {})}>
        <BaseTooltip.Positioner
          className="jp-tooltip__positioner"
          side={side}
          align={align}
          sideOffset={sideOffset}
        >
          <BaseTooltip.Popup
            ref={ref}
            className={cx("jp-tooltip", className)}
            id={id ?? description?.id}
            role="tooltip"
            {...rest}
          >
            {arrow ? <BaseTooltip.Arrow className="jp-tooltip__arrow" /> : null}
            {children}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    );
  },
);
