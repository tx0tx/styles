export {
  BREAKPOINTS,
  CONTRAST_PAIRS,
  HUES,
  type HueName,
  NON_TEXT_CONTRAST_PAIRS,
  PREFIX,
  RAMP_STEPS,
  type RampStep,
  SELECTION_CONTRAST_PAIRS,
  SELECTION_NON_TEXT_CONTRAST_PAIRS,
  SEMANTIC_COLORS,
  SPACE_STEPS,
  TYPE_SCALE,
} from "./definitions.ts";
export { HUE_NAMES, TOKEN_NAMES, type TokenName } from "./tokens.generated.ts";

import { PREFIX } from "./definitions.ts";
import type { TokenName } from "./tokens.generated.ts";

/** `token("color-bg")` → `"var(--jp-color-bg)"`, for inline styles and CSS-in-JS. */
export function token(name: TokenName): string {
  return `var(--${PREFIX}-${name})`;
}

/** `tokenVar("color-bg")` → `"--jp-color-bg"`. */
export function tokenVar(name: TokenName): `--${string}` {
  return `--${PREFIX}-${name}`;
}
