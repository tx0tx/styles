import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { withCustomProperties } from "../../internal/layout-style.ts";

export interface ColorSwatchValue {
  /** Name of the value, e.g. "Light" or "Dark". */
  label: string;
  /** The resolved value as text, e.g. `#1c1a17`. */
  value: string;
}

export interface ColorSwatchProps extends Omit<ComponentPropsWithoutRef<"div">, "color"> {
  /** Any CSS colour for the chip: a token reference such as `var(--jp-color-accent)` or a literal such as `#1c1a17`. */
  color: string;
  /** The colour's name, e.g. "Ink". */
  name: string;
  /** Token or code shown in monospace, e.g. `--jp-color-fg`. */
  code?: string;
  /** Resolved values listed under the name, e.g. one per colour scheme. */
  values?: ReadonlyArray<ColorSwatchValue>;
  /** What the colour means and where it appears. */
  usage?: string;
  /**
   * `card` shows a tall chip above the text; `compact` a short chip for ramp steps.
   * @default "card"
   */
  size?: "card" | "compact";
}

/** One colour shown as a chip with its name, token and values. */
export const ColorSwatch = forwardRef<HTMLDivElement, ColorSwatchProps>(function ColorSwatch(
  { color, name, code, values, usage, size = "card", className, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx("jp-color-swatch", className)} data-size={size} {...rest}>
      <div
        className="jp-color-swatch__chip"
        aria-hidden="true"
        style={withCustomProperties({ "--jp-color-swatch-value": color }, undefined)}
      />
      <div className="jp-color-swatch__body">
        <span className="jp-color-swatch__name">{name}</span>
        {code ? <code className="jp-color-swatch__code">{code}</code> : null}
        {values && values.length > 0 ? (
          <dl className="jp-color-swatch__values">
            {values.map((entry, index) => (
              <div key={`${entry.label}-${index}`}>
                <dt>{entry.label}</dt>
                <dd>
                  <code>{entry.value}</code>
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
        {usage ? <p className="jp-color-swatch__usage">{usage}</p> : null}
      </div>
    </div>
  );
});
