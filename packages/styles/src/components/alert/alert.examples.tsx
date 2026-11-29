import { useState } from "react";
import { Button } from "../button/button.tsx";
import { Alert, AlertActions, AlertDescription, AlertTitle } from "./alert.tsx";

export function Tones() {
  return (
    <div style={{ display: "grid", gap: "0.75rem", maxWidth: "36rem" }}>
      <Alert tone="info">
        <AlertTitle>New version available</AlertTitle>
        <AlertDescription>Reload the page to get the latest release.</AlertDescription>
      </Alert>
      <Alert tone="success">
        <AlertTitle>Payment received</AlertTitle>
        <AlertDescription>Your invoice for October has been paid in full.</AlertDescription>
      </Alert>
      <Alert tone="warning">
        <AlertTitle>Storage almost full</AlertTitle>
        <AlertDescription>You have used 92% of your 50 GB plan.</AlertDescription>
      </Alert>
      <Alert tone="danger">
        <AlertTitle>Deployment failed</AlertTitle>
        <AlertDescription>The build exited with code 1. Check the logs and retry.</AlertDescription>
      </Alert>
      <Alert tone="neutral">
        <AlertTitle>Scheduled maintenance</AlertTitle>
        <AlertDescription>Saturday 02:00 to 04:00 UTC.</AlertDescription>
      </Alert>
    </div>
  );
}

export function Variants() {
  return (
    <div style={{ display: "grid", gap: "0.75rem", maxWidth: "36rem" }}>
      <Alert tone="success" variant="soft">
        <AlertTitle>Soft</AlertTitle>
        <AlertDescription>Tinted background for most messages.</AlertDescription>
      </Alert>
      <Alert tone="success" variant="outline">
        <AlertTitle>Outline</AlertTitle>
        <AlertDescription>Border only, for dense layouts.</AlertDescription>
      </Alert>
      <Alert tone="success" variant="solid">
        <AlertTitle>Solid</AlertTitle>
        <AlertDescription>Filled, for messages that must stand out.</AlertDescription>
      </Alert>
    </div>
  );
}

export function WithActions() {
  return (
    <Alert tone="warning" style={{ maxWidth: "36rem" }}>
      <AlertTitle>Your card expires next month</AlertTitle>
      <AlertDescription>Update your payment method to avoid losing access.</AlertDescription>
      <AlertActions>
        <Button size="sm" variant="outline" tone="neutral">
          Update card
        </Button>
        <Button size="sm" variant="ghost" tone="neutral">
          Remind me later
        </Button>
      </AlertActions>
    </Alert>
  );
}

export function Dismissible() {
  const [visible, setVisible] = useState(true);
  if (!visible) return <Button onClick={() => setVisible(true)}>Show alert again</Button>;
  return (
    <Alert tone="info" onDismiss={() => setVisible(false)} style={{ maxWidth: "36rem" }}>
      <AlertTitle>Tip</AlertTitle>
      <AlertDescription>Press the question mark key to see every shortcut.</AlertDescription>
    </Alert>
  );
}

export function CustomIcon() {
  return (
    <Alert
      tone="info"
      icon={
        <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true">
          <path d="m12 2 3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z" />
        </svg>
      }
      style={{ maxWidth: "36rem" }}
    >
      <AlertTitle>Launch day</AlertTitle>
      <AlertDescription>The new dashboard is live for everyone.</AlertDescription>
    </Alert>
  );
}
