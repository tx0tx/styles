import { type ComponentPropsWithoutRef, forwardRef } from "react";
import { cx } from "../../internal/cx.ts";
import { withCustomProperties } from "../../internal/layout-style.ts";
import { type TokenName, token } from "../../tokens/index.ts";
import { Badge } from "../badge/badge.tsx";

export interface TypeSpecimenProps extends ComponentPropsWithoutRef<"figure"> {
  /** Which job the face does; display samples are set large and bold. */
  kind: "display" | "body" | "mono";
  /**
   * Text of the badge that names the kind. Translate it with the rest of the UI.
   * @default the value of `kind`
   */
  kindLabel?: string;
  /** Typeface name, e.g. "Inter Tight". */
  name: string;
  /** Font token the sample is set in, e.g. `font-display`. */
  token: TokenName;
  /** Text set in the face. */
  sample: string;
  /** Where to use the face. */
  usage?: string;
}

/** A typeface shown with its role, name, token and a sample. */
export const TypeSpecimen = forwardRef<HTMLElement, TypeSpecimenProps>(function TypeSpecimen(
  { kind, kindLabel, name, token: fontToken, sample, usage, className, ...rest },
  ref,
) {
  return (
    <figure ref={ref} className={cx("jp-type-specimen", className)} data-kind={kind} {...rest}>
      <p
        className="jp-type-specimen__sample"
        style={withCustomProperties({ "--jp-type-specimen-font": token(fontToken) }, undefined)}
      >
        {sample}
      </p>
      <figcaption className="jp-type-specimen__caption">
        <Badge size="sm">{kindLabel ?? kind}</Badge>
        <span className="jp-type-specimen__name">{name}</span>
        <code className="jp-type-specimen__token">--jp-{fontToken}</code>
        {usage ? <span className="jp-type-specimen__usage">{usage}</span> : null}
      </figcaption>
    </figure>
  );
});
