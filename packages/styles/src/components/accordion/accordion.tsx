"use client";

import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { ChevronDownIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface AccordionProps
  extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  /** Controlled list of open item values. */
  value?: string[];
  /** Open item values when uncontrolled. */
  defaultValue?: string[];
  /** Called with the open item values whenever an item opens or closes. */
  onValueChange?: (value: string[]) => void;
  /**
   * Allows several items to be open at once. When false, opening one closes the others.
   * @default false
   */
  multiple?: boolean;
  /**
   * Disables every item.
   * @default false
   */
  disabled?: boolean;
}

/** A stack of headed sections that each expand and collapse. */
export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(props, ref) {
  const {
    value,
    defaultValue,
    onValueChange,
    multiple = false,
    disabled = false,
    className,
    ...rest
  } = useDefaults("Accordion", props);
  return (
    <BaseAccordion.Root
      ref={ref}
      className={cx("jp-accordion", className)}
      multiple={multiple}
      disabled={disabled}
      {...(value !== undefined ? { value } : {})}
      {...(defaultValue !== undefined ? { defaultValue } : {})}
      onValueChange={(next) => onValueChange?.(next.map(String))}
      {...rest}
    />
  );
});

export interface AccordionItemProps extends ComponentPropsWithoutRef<"div"> {
  /** Identifies the item in `value` and `defaultValue`. Generated when omitted, so set it whenever you control the open items. */
  value?: string;
  /**
   * Prevents this item from opening or closing.
   * @default false
   */
  disabled?: boolean;
}

/** One section: a trigger and the content it reveals. */
export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(function AccordionItem(
  { className, ...rest },
  ref,
) {
  return <BaseAccordion.Item ref={ref} className={cx("jp-accordion__item", className)} {...rest} />;
});

export interface AccordionTriggerProps extends ComponentPropsWithoutRef<"button"> {
  /**
   * Level of the heading that wraps the button. Pick it to fit the page outline.
   * @default 3
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Content before the chevron, such as an icon. */
  children?: ReactNode;
}

/** The heading and button that toggle an item. */
export const AccordionTrigger = forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  function AccordionTrigger({ headingLevel = 3, className, children, ...rest }, ref) {
    const Heading = `h${headingLevel}` as const;
    return (
      <BaseAccordion.Header className="jp-accordion__header" render={<Heading />}>
        <BaseAccordion.Trigger
          ref={ref}
          className={cx("jp-accordion__trigger", className)}
          {...rest}
        >
          <span className="jp-accordion__trigger-label">{children}</span>
          <ChevronDownIcon className="jp-accordion__chevron" />
        </BaseAccordion.Trigger>
      </BaseAccordion.Header>
    );
  },
);

export interface AccordionContentProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Keeps the content in the DOM while collapsed, to preserve its state.
   * @default false
   */
  keepMounted?: boolean;
}

/** The collapsible body of an item. Its height animates open and closed. */
export const AccordionContent = forwardRef<HTMLDivElement, AccordionContentProps>(
  function AccordionContent({ className, children, ...rest }, ref) {
    return (
      <BaseAccordion.Panel ref={ref} className={cx("jp-accordion__panel", className)} {...rest}>
        <div className="jp-accordion__content">{children}</div>
      </BaseAccordion.Panel>
    );
  },
);
