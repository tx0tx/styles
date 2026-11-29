import { Badge } from "../badge/badge.tsx";
import { Button } from "../button/button.tsx";
import { Inline } from "./inline.tsx";

export function Basic() {
  return (
    <Inline>
      <Button>Save</Button>
      <Button variant="ghost">Cancel</Button>
    </Inline>
  );
}

export function WrappingTags() {
  return (
    <Inline gap="1.5" style={{ maxWidth: "16rem" }}>
      <Badge>Design</Badge>
      <Badge>Engineering</Badge>
      <Badge>Accessibility</Badge>
      <Badge>Documentation</Badge>
      <Badge>Release</Badge>
    </Inline>
  );
}

export function SpaceBetween() {
  return (
    <Inline justify="between">
      <strong>Recent activity</strong>
      <Button variant="ghost">View all</Button>
    </Inline>
  );
}

export function BaselineAligned() {
  return (
    <Inline align="baseline" gap="3">
      <span style={{ fontSize: "2rem" }}>$48</span>
      <span>per member, billed monthly</span>
    </Inline>
  );
}
