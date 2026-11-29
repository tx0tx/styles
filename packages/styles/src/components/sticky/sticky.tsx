"use client";

import { type ComponentPropsWithoutRef, forwardRef, useEffect, useRef, useState } from "react";
import { cx } from "../../internal/cx.ts";
import { type SpaceStep, spaceVar, withCustomProperties } from "../../internal/layout-style.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface StickyProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Distance from the top of the viewport at which the element sticks, as a space token step.
   * @default "0"
   */
  offset?: SpaceStep;
}

/**
 * Keeps its content pinned to the top of the viewport while the page scrolls, and sets
 * `data-stuck` on itself while pinned so it can be styled.
 */
export const Sticky = forwardRef<HTMLDivElement, StickyProps>(function Sticky(props, ref) {
  const { offset = "0", className, style, ...rest } = useDefaults("Sticky", props);
  const sentinelRef = useRef<HTMLSpanElement | null>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") return;
    // The sentinel sits just above the element and scrolls out of view the moment it sticks.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setStuck(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const offsetProperties = { "--jp-sticky-offset": spaceVar(offset) };
  return (
    <>
      <span
        ref={sentinelRef}
        className="jp-sticky__sentinel"
        aria-hidden="true"
        style={withCustomProperties(offsetProperties, undefined)}
      />
      <div
        ref={ref}
        className={cx("jp-sticky", className)}
        data-stuck={stuck ? "" : undefined}
        style={withCustomProperties(offsetProperties, style)}
        {...rest}
      />
    </>
  );
});
