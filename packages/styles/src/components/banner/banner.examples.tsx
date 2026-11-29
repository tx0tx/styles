import { useState } from "react";
import { Button } from "../button/button.tsx";
import { Banner } from "./banner.tsx";

export function Announcement() {
  return (
    <Banner
      tone="info"
      action={
        <Button size="sm" variant="outline" tone="neutral">
          Read the notes
        </Button>
      }
    >
      <strong>Version 2.0 is here.</strong> Faster builds and a redesigned dashboard.
    </Banner>
  );
}

export function Outage() {
  return (
    <Banner
      tone="danger"
      variant="solid"
      action={
        <Button size="sm" variant="soft" tone="neutral">
          Status page
        </Button>
      }
    >
      We are investigating elevated error rates in the EU region.
    </Banner>
  );
}

export function Dismissible() {
  const [visible, setVisible] = useState(true);
  if (!visible) return <Button onClick={() => setVisible(true)}>Show banner again</Button>;
  return (
    <Banner tone="warning" onDismiss={() => setVisible(false)}>
      Your trial ends in 3 days. Add a payment method to keep your projects.
    </Banner>
  );
}

export function Sticky() {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable regions must be keyboard reachable
    <div style={{ height: "10rem", overflow: "auto" }} tabIndex={0}>
      <Banner tone="success" sticky>
        Maintenance finished. Everything is back to normal.
      </Banner>
      <p style={{ margin: "1rem" }}>
        The banner stays pinned to the top of this scrolling area while the content moves beneath
        it.
      </p>
      <div style={{ height: "20rem" }} />
    </div>
  );
}
