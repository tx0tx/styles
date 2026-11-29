"use client";

import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { ChevronDownIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface CollapsibleProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  /** Controlled open state. */
  open?: boolean;
  /**
   * Initial open state when uncontrolled.
   * @default false
   */
  defaultOpen?: boolean;
  /** Called with the new state when the user opens or closes the panel. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Prevents opening and closing.
   * @default false
   */
  disabled?: boolean;
}

/** A single region that a trigger shows and hides. */
export const Collapsible = forwardRef<HTMLDivElement, CollapsibleProps>(
  function Collapsible(props, ref) {
    const {
      open,
      defaultOpen = false,
      onOpenChange,
      disabled = false,
      className,
      ...rest
    } = useDefaults("Collapsible", props);
    return (
      <BaseCollapsible.Root
        ref={ref}
        className={cx("jp-collapsible", className)}
        defaultOpen={defaultOpen}
        disabled={disabled}
        {...(open !== undefined ? { open } : {})}
        onOpenChange={(next) => onOpenChange?.(next)}
        {...rest}
      />
    );
  },
);

export interface CollapsibleTriggerProps extends ComponentPropsWithoutRef<"button"> {
  /**
   * Replaces the default chevron. Pass `null` for no indicator.
   * @default <ChevronDownIcon />
   */
  indicator?: ReactNode;
}

/** The button that toggles the panel. It carries `aria-expanded` and `aria-controls`. */
export const CollapsibleTrigger = forwardRef<HTMLButtonElement, CollapsibleTriggerProps>(
  function CollapsibleTrigger(
    { indicator = <ChevronDownIcon />, className, children, ...rest },
    ref,
  ) {
    return (
      <BaseCollapsible.Trigger
        ref={ref}
        className={cx("jp-collapsible__trigger", className)}
        {...rest}
      >
        {children}
        {indicator ? (
          <span className="jp-collapsible__indicator" aria-hidden="true">
            {indicator}
          </span>
        ) : null}
      </BaseCollapsible.Trigger>
    );
  },
);

export interface CollapsibleContentProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Keeps the content in the DOM while closed, to preserve its state.
   * @default false
   */
  keepMounted?: boolean;
}

/** The region that is shown or hidden. Its height animates. */
export const CollapsibleContent = forwardRef<HTMLDivElement, CollapsibleContentProps>(
  function CollapsibleContent({ className, children, ...rest }, ref) {
    return (
      <BaseCollapsible.Panel ref={ref} className={cx("jp-collapsible__panel", className)} {...rest}>
        <div className="jp-collapsible__content">{children}</div>
      </BaseCollapsible.Panel>
    );
  },
);
