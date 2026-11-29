import { Children, type ComponentPropsWithoutRef, forwardRef, version } from "react";
import { cx } from "../../internal/cx.ts";

const FIRST_BOOLEAN_INERT_MAJOR = 19;

// React 19 treats `inert` as a boolean attribute, where "" would mean false. React 18 does not
// know the attribute, so it only reaches the DOM as a string.
const INERT_ATTRIBUTE = (
  Number.parseInt(version, 10) >= FIRST_BOOLEAN_INERT_MAJOR ? { inert: true } : { inert: "" }
) as ComponentPropsWithoutRef<"ul">;

export interface MarqueeProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Direction the content travels.
   * @default "left"
   */
  direction?: "left" | "right";
  /**
   * How long one pass of the content takes: `slow` is about eighty seconds, `normal` forty and
   * `fast` twenty. Set `--jp-marquee-duration` for an exact value.
   * @default "normal"
   */
  speed?: "slow" | "normal" | "fast";
}

/**
 * Scrolls its children in an endless horizontal loop. The loop is made of a second copy of the
 * children that is hidden from assistive technology and inert. It pauses on hover and while
 * focus is inside, and shows a static wrapping row when the user prefers reduced motion.
 */
export const Marquee = forwardRef<HTMLDivElement, MarqueeProps>(function Marquee(
  { direction = "left", speed = "normal", className, children, ...rest },
  ref,
) {
  const items = Children.map(children, (child) => <li className="jp-marquee__item">{child}</li>);
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would add form-control semantics; role=group is the intended grouping.
    <div
      ref={ref}
      role="group"
      className={cx("jp-marquee", className)}
      data-direction={direction}
      data-speed={speed}
      {...rest}
    >
      <div className="jp-marquee__track">
        <ul className="jp-marquee__group">{items}</ul>
        <ul className="jp-marquee__group" aria-hidden="true" data-duplicate="" {...INERT_ATTRIBUTE}>
          {items}
        </ul>
      </div>
    </div>
  );
});
