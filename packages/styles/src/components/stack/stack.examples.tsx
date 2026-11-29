import { Stack } from "./stack.tsx";

export function Basic() {
  return (
    <Stack>
      <strong>Billing email</strong>
      <span>finance@example.com</span>
      <span>Invoices are sent on the first of every month.</span>
    </Stack>
  );
}

export function Gaps() {
  return (
    <Stack gap="8">
      <Stack gap="1">
        <strong>Tight</strong>
        <span>Gap step 1</span>
        <span>Gap step 1</span>
      </Stack>
      <Stack gap="6">
        <strong>Loose</strong>
        <span>Gap step 6</span>
        <span>Gap step 6</span>
      </Stack>
    </Stack>
  );
}

export function WithDividers() {
  return (
    <Stack dividers gap="3">
      <span>Profile</span>
      <span>Notifications</span>
      <span>Security</span>
    </Stack>
  );
}

export function Centered() {
  return (
    <Stack align="center" gap="2">
      <strong>No results</strong>
      <span>Try a different search term.</span>
    </Stack>
  );
}
