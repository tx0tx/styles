import { List, ListItem } from "./list.tsx";

export function Unordered() {
  return (
    <List>
      <ListItem>Unlimited projects</ListItem>
      <ListItem>90 days of history</ListItem>
      <ListItem>Priority support</ListItem>
    </List>
  );
}

export function Ordered() {
  return (
    <List ordered spacing="relaxed">
      <ListItem>Create an API key in Settings.</ListItem>
      <ListItem>Add it to your environment as a secret.</ListItem>
      <ListItem>Redeploy the service.</ListItem>
    </List>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}

export function WithIcons() {
  return (
    <List marker="none" spacing="tight">
      <ListItem icon={<CheckIcon />}>SSO and SCIM provisioning</ListItem>
      <ListItem icon={<CheckIcon />}>Audit log export</ListItem>
      <ListItem icon={<CheckIcon />}>99.99% uptime SLA</ListItem>
    </List>
  );
}

export function Nested() {
  return (
    <List>
      <ListItem>
        Frontend
        <List marker="circle" spacing="tight">
          <ListItem>Components</ListItem>
          <ListItem>Tokens</ListItem>
        </List>
      </ListItem>
      <ListItem>Backend</ListItem>
    </List>
  );
}
