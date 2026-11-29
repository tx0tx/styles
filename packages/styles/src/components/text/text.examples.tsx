import { Text } from "./text.tsx";

export function Tones() {
  return (
    <div style={{ display: "grid", gap: "0.25rem" }}>
      <Text>Your export is ready to download.</Text>
      <Text tone="muted">Generated 4 minutes ago.</Text>
      <Text tone="subtle">Files are kept for 30 days.</Text>
      <Text tone="accent">Includes 3 shared folders.</Text>
      <Text tone="success">Backup completed.</Text>
      <Text tone="warning">Storage is 90% full.</Text>
      <Text tone="danger">Two files failed to upload.</Text>
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ display: "grid", gap: "0.25rem" }}>
      <Text size="xs">Extra small caption</Text>
      <Text size="sm" weight="medium">
        Small medium text
      </Text>
      <Text size="md">Default body copy</Text>
      <Text size="lg" weight="semibold">
        Large semibold text
      </Text>
      <Text size="xl" weight="bold">
        Extra large bold text
      </Text>
    </div>
  );
}

export function Truncation() {
  return (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "20rem" }}>
      <Text truncate>quarterly-planning-review-final-v7-approved-by-finance.pdf</Text>
      <Text lineClamp={2} tone="muted">
        The migration moves every workspace to the new storage backend in batches overnight, keeps
        the previous copy for a week, and notifies owners by email once their workspace has been
        verified.
      </Text>
    </div>
  );
}

export function Elements() {
  return (
    <Text as="div">
      <Text as="strong">Heads up:</Text> invoices are sent on the <Text as="em">first</Text> of the
      month.
    </Text>
  );
}
