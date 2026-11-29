import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card.tsx";

const textStyle = { margin: 0 } as const;

export function ProfileLink() {
  return (
    <p style={textStyle}>
      Reviewed by{" "}
      <HoverCard>
        <HoverCardTrigger href="https://example.com/people/maria-chen">@mchen</HoverCardTrigger>
        <HoverCardContent>
          <div style={{ display: "grid", gap: "0.25rem" }}>
            <strong>Maria Chen</strong>
            <span>Staff engineer, Platform</span>
            <span style={{ opacity: 0.75 }}>Joined in 2021 and maintains the build tooling.</span>
          </div>
        </HoverCardContent>
      </HoverCard>
      .
    </p>
  );
}

export function DocumentationLink() {
  return (
    <p style={textStyle}>
      Read{" "}
      <HoverCard>
        <HoverCardTrigger href="https://example.com/docs/caching" delay={300} closeDelay={150}>
          the caching guide
        </HoverCardTrigger>
        <HoverCardContent arrow side="top" align="start">
          <div style={{ display: "grid", gap: "0.25rem" }}>
            <strong>Caching</strong>
            <span>
              How responses are cached at the edge, when entries expire and how to purge them.
            </span>
          </div>
        </HoverCardContent>
      </HoverCard>{" "}
      before changing cache headers.
    </p>
  );
}

export function SidePlacement() {
  return (
    <p style={textStyle}>
      Latest release:{" "}
      <HoverCard>
        <HoverCardTrigger href="https://example.com/releases/4.2.0">v4.2.0</HoverCardTrigger>
        <HoverCardContent side="right" align="start">
          <div style={{ display: "grid", gap: "0.25rem" }}>
            <strong>Version 4.2.0</strong>
            <span>Adds streaming exports and fixes three timezone bugs.</span>
          </div>
        </HoverCardContent>
      </HoverCard>
    </p>
  );
}
