import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import {
  InfoIcon,
  LightbulbIcon,
  OctagonAlertIcon,
  TriangleAlertIcon,
} from "../../internal/icons.tsx";

const CALLOUT_ICONS = {
  note: InfoIcon,
  tip: LightbulbIcon,
  warning: TriangleAlertIcon,
  danger: OctagonAlertIcon,
};

export interface CalloutProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  /**
   * Kind of note. It picks the colours and the default icon.
   * @default "note"
   */
  tone?: "note" | "tip" | "warning" | "danger";
  /** Short heading in bold. State the kind in words here, for example "Tip" or "Warning". */
  title?: ReactNode;
  /** Replaces the icon for the tone. Pass `null` to hide the icon. */
  icon?: ReactNode;
}

/** An editorial note, tip or warning set apart from the surrounding prose. */
export const Callout = forwardRef<HTMLDivElement, CalloutProps>(function Callout(
  { tone = "note", title, icon, className, children, ...rest },
  ref,
) {
  const ToneIcon = CALLOUT_ICONS[tone];
  return (
    <div ref={ref} role="note" className={cx("jp-callout", className)} data-tone={tone} {...rest}>
      {icon === null ? null : <span className="jp-callout__icon">{icon ?? <ToneIcon />}</span>}
      <div className="jp-callout__body">
        {title ? <p className="jp-callout__title">{title}</p> : null}
        <div className="jp-callout__content">{children}</div>
      </div>
    </div>
  );
});
