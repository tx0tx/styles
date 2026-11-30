import { Logo } from "../logo/logo.tsx";
import { ClearSpace } from "./clear-space.tsx";

export function MarkClearSpace() {
  return (
    <ClearSpace
      space="1.5rem"
      caption="Keep empty space equal to half the mark's height on every side."
    >
      <Logo variant="mark" height="3rem" label="JPlimack mark" />
    </ClearSpace>
  );
}

export function LockupClearSpace() {
  return (
    <ClearSpace space="1rem" caption="The primary lockup keeps half its height clear.">
      <Logo variant="primary" height="2rem" label="JPlimack" />
    </ClearSpace>
  );
}

export function DefaultSpace() {
  return (
    <ClearSpace>
      <Logo variant="wordmark" height="2rem" label="JPlimack wordmark" />
    </ClearSpace>
  );
}
