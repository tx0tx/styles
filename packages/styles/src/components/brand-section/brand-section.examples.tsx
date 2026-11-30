import { BrandSection } from "./brand-section.tsx";

export function Basic() {
  return (
    <BrandSection id="story" title="Our story">
      <p>
        JPlimack builds tools for people who run real systems: trading desks, hardware fleets, tax
        filings. The work is serious, so the interface is calm.
      </p>
    </BrandSection>
  );
}

export function WithDescription() {
  return (
    <BrandSection id="ramps" title="Ramps" description="Each ramp is generated from one hue.">
      <p>Change --jp-accent-hue and all twelve accent steps follow.</p>
    </BrandSection>
  );
}

export function Nested() {
  return (
    <BrandSection id="logos" title="Logos">
      <BrandSection id="primary-lockup" title="Primary lockup" level={3}>
        <p>The default. Use it wherever there is room: site headers, documents, slides.</p>
      </BrandSection>
      <BrandSection id="mark" title="Mark" level={3}>
        <p>For small or square spaces: favicons, app icons, avatars, tight headers.</p>
      </BrandSection>
    </BrandSection>
  );
}
