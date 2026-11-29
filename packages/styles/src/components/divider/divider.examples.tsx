import { Inline } from "../inline/inline.tsx";
import { Stack } from "../stack/stack.tsx";
import { Divider } from "./divider.tsx";

export function Basic() {
  return (
    <Stack>
      <p>Account settings</p>
      <Divider />
      <p>Danger zone</p>
    </Stack>
  );
}

export function WithLabel() {
  return (
    <Stack>
      <button type="button">Continue with email</button>
      <Divider label="or" />
      <button type="button">Continue with SSO</button>
    </Stack>
  );
}

export function Vertical() {
  return (
    <Inline gap="3" style={{ blockSize: "1.5rem" }}>
      <span>Docs</span>
      <Divider orientation="vertical" />
      <span>Changelog</span>
      <Divider orientation="vertical" />
      <span>Status</span>
    </Inline>
  );
}
