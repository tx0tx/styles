import { CheckIcon, InfoIcon, XIcon } from "lucide-react";
import { Timeline, TimelineItem } from "./timeline.tsx";

export function Deployments() {
  return (
    <Timeline aria-label="Deployment history" style={{ maxWidth: "28rem" }}>
      <TimelineItem
        tone="success"
        icon={<CheckIcon size="1em" aria-hidden />}
        title="Deployed to production"
        description="Release 4.12.0 passed all checks."
        time="2 hours ago"
        dateTime="2026-03-14T09:30"
      />
      <TimelineItem
        tone="danger"
        icon={<XIcon size="1em" aria-hidden />}
        title="Staging deploy failed"
        description="Migration 0042 timed out."
        time="5 hours ago"
        dateTime="2026-03-14T06:10"
      />
      <TimelineItem
        tone="info"
        icon={<InfoIcon size="1em" aria-hidden />}
        title="Pull request opened"
        time="Yesterday"
        dateTime="2026-03-13T16:45"
      />
    </Timeline>
  );
}

export function Minimal() {
  return (
    <Timeline aria-label="Order status" style={{ maxWidth: "24rem" }}>
      <TimelineItem title="Order placed" time="Mon, 9 March" />
      <TimelineItem title="Packed at warehouse" time="Tue, 10 March" />
      <TimelineItem tone="accent" title="Out for delivery" time="Thu, 12 March" />
    </Timeline>
  );
}
