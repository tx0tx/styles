import { Testimonial, TestimonialGrid } from "./testimonial.tsx";

const AVATAR_STYLE = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  inlineSize: "var(--jp-control-lg)",
  blockSize: "var(--jp-control-lg)",
  background: "linear-gradient(135deg, var(--jp-color-accent-subtle), var(--jp-color-accent))",
  color: "var(--jp-color-accent-subtle-fg)",
  fontWeight: "var(--jp-weight-semibold)",
} as const;

const LOGO_MARK = (
  <svg viewBox="0 0 96 24" role="img" aria-label="Northwind">
    <path d="M2 20V4l10 16V4" fill="none" stroke="currentColor" strokeWidth="2.5" />
    <text x="20" y="18" fill="currentColor" fontSize="15" fontWeight="700">
      Northwind
    </text>
  </svg>
);

export function Featured() {
  return (
    <Testimonial
      author="Priya Raman"
      authorRole="VP Engineering"
      avatar={<span style={AVATAR_STYLE}>PR</span>}
      logo={LOGO_MARK}
    >
      We moved from a day-long release train to shipping whenever a change is ready. The first week,
      our on-call pages dropped by half.
    </Testimonial>
  );
}

export function WithoutLogo() {
  return (
    <Testimonial author="Tomás Herrera" authorRole="Founder, Brightside Health">
      I stopped thinking about infrastructure the week we switched. That is the whole review.
    </Testimonial>
  );
}

export function Grid() {
  return (
    <TestimonialGrid>
      <Testimonial
        author="Amara Okafor"
        authorRole="Staff engineer, Lumen"
        avatar={<span style={AVATAR_STYLE}>AO</span>}
      >
        Previews for every pull request changed how our designers and engineers review work.
      </Testimonial>
      <Testimonial
        author="Jonas Weber"
        authorRole="CTO, Foxglove"
        avatar={<span style={AVATAR_STYLE}>JW</span>}
      >
        Rollbacks are boring now, and boring is exactly what we paid for.
      </Testimonial>
      <Testimonial
        author="Mei Lin"
        authorRole="Head of platform, Orbital"
        avatar={<span style={AVATAR_STYLE}>ML</span>}
      >
        Our cloud bill finally has an owner for every line, and the alerts catch drift early.
      </Testimonial>
    </TestimonialGrid>
  );
}
