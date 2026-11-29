import { Children, type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";

const DEFAULT_MAX = 4;

export interface AvatarGroupProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Most avatars shown before the rest collapse into a "+N" counter.
   * @default 4
   */
  max?: number;
  /**
   * Size applied to every avatar and the counter, overriding each avatar's own `size`.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Accessible name of the "+N" counter. Translate it for non-English apps.
   * @default (count) => `${count} more`
   */
  overflowLabel?: (count: number) => string;
}

function defaultOverflowLabel(count: number): string {
  return `${count} more`;
}

/** Overlaps a row of Avatars and folds the extra ones into a "+N" counter. */
export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  {
    max = DEFAULT_MAX,
    size = "md",
    overflowLabel = defaultOverflowLabel,
    className,
    children,
    ...rest
  },
  ref,
) {
  const avatars = Children.toArray(children);
  const overflow = Math.max(0, avatars.length - max);

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would add form-control semantics; role=group is the intended grouping.
    <div
      ref={ref}
      role="group"
      className={cx("jp-avatar-group", className)}
      data-size={size}
      {...rest}
    >
      {avatars.slice(0, max)}
      {overflow > 0 ? (
        <span className="jp-avatar-group__overflow" role="img" aria-label={overflowLabel(overflow)}>
          <span aria-hidden="true">+{overflow}</span>
        </span>
      ) : null}
    </div>
  );
});
