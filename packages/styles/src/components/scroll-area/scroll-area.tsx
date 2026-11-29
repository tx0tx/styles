"use client";

import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface ScrollAreaProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Which axes scroll. Content that fits never shows a scrollbar.
   * @default "vertical"
   */
  orientation?: "vertical" | "horizontal" | "both";
}

/** A scroll container with styled scrollbars that stays natively scrollable and keyboard focusable. */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(
  function ScrollArea(props, ref) {
    const {
      orientation = "vertical",
      className,
      children,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      ...rest
    } = useDefaults("ScrollArea", props);
    const labelled = ariaLabel !== undefined || ariaLabelledby !== undefined;
    return (
      <BaseScrollArea.Root ref={ref} className={cx("jp-scroll-area", className)} {...rest}>
        <BaseScrollArea.Viewport
          className="jp-scroll-area__viewport"
          data-orientation={orientation}
          tabIndex={0}
          {...(labelled ? { role: "region" } : {})}
          {...(ariaLabel !== undefined ? { "aria-label": ariaLabel } : {})}
          {...(ariaLabelledby !== undefined ? { "aria-labelledby": ariaLabelledby } : {})}
        >
          <BaseScrollArea.Content className="jp-scroll-area__content">
            {children}
          </BaseScrollArea.Content>
        </BaseScrollArea.Viewport>
        {orientation !== "horizontal" ? (
          <BaseScrollArea.Scrollbar className="jp-scroll-area__scrollbar" orientation="vertical">
            <BaseScrollArea.Thumb className="jp-scroll-area__thumb" />
          </BaseScrollArea.Scrollbar>
        ) : null}
        {orientation !== "vertical" ? (
          <BaseScrollArea.Scrollbar className="jp-scroll-area__scrollbar" orientation="horizontal">
            <BaseScrollArea.Thumb className="jp-scroll-area__thumb" />
          </BaseScrollArea.Scrollbar>
        ) : null}
        {orientation === "both" ? (
          <BaseScrollArea.Corner className="jp-scroll-area__corner" />
        ) : null}
      </BaseScrollArea.Root>
    );
  },
);
