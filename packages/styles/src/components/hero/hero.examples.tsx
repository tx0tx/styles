import { Badge } from "../badge/badge.tsx";
import { Button } from "../button/button.tsx";
import { Field, FieldLabel } from "../field/field.tsx";
import { Input } from "../input/input.tsx";
import { Hero, HeroActions, HeroDescription, HeroEyebrow, HeroMedia, HeroTitle } from "./hero.tsx";

const TINT_FILL = { fill: "var(--jp-color-accent-subtle)" };

const SURFACE_FILL = { fill: "var(--jp-color-surface)" };

const ACCENT_GRADIENT =
  "linear-gradient(135deg, var(--jp-color-accent-subtle), var(--jp-color-accent) 140%)";

export function Centered() {
  return (
    <Hero>
      <HeroEyebrow>Release 4.0</HeroEyebrow>
      <HeroTitle>Ship the product, not the plumbing</HeroTitle>
      <HeroDescription>
        Deploys, previews and rollbacks in one calm workflow, so a team of five moves like a team of
        fifty.
      </HeroDescription>
      <HeroActions>
        <Button size="lg">Start for free</Button>
        <Button size="lg" variant="outline" tone="neutral">
          Book a demo
        </Button>
      </HeroActions>
    </Hero>
  );
}

export function Split() {
  return (
    <Hero
      variant="split"
      media={
        <HeroMedia>
          <svg viewBox="0 0 400 300" role="img" aria-label="Dashboard with a rising revenue chart">
            <rect width="400" height="300" style={{ fill: "var(--jp-color-bg-subtle)" }} />
            <rect x="24" y="24" width="352" height="40" rx="8" style={SURFACE_FILL} />
            <rect x="24" y="84" width="108" height="76" rx="8" style={TINT_FILL} />
            <rect x="146" y="84" width="108" height="76" rx="8" style={SURFACE_FILL} />
            <rect x="268" y="84" width="108" height="76" rx="8" style={SURFACE_FILL} />
            <rect x="24" y="176" width="352" height="100" rx="8" style={SURFACE_FILL} />
            <path
              d="M40 256 L110 224 L170 238 L240 196 L310 208 L360 186"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ stroke: "var(--jp-color-accent)" }}
            />
          </svg>
        </HeroMedia>
      }
    >
      <Badge tone="accent" dot>
        New: usage alerts
      </Badge>
      <HeroTitle>See every dollar before it leaves</HeroTitle>
      <HeroDescription>
        Live spend tracking by team and project, with alerts that fire while there is still time to
        act.
      </HeroDescription>
      <HeroActions>
        <Button size="lg">Try the dashboard</Button>
        <Button size="lg" variant="ghost" tone="neutral">
          Read the docs
        </Button>
      </HeroActions>
    </Hero>
  );
}

export function MediaBackground() {
  return (
    <Hero
      variant="media-background"
      media={<div role="presentation" style={{ background: ACCENT_GRADIENT, minHeight: "100%" }} />}
    >
      <HeroEyebrow>Field notes</HeroEyebrow>
      <HeroTitle>Built where the signal is weakest</HeroTitle>
      <HeroDescription>
        Offline-first sync that keeps working in tunnels, on ships and in the back of a warehouse.
      </HeroDescription>
      <HeroActions>
        <Button size="lg">Explore the stories</Button>
      </HeroActions>
    </Hero>
  );
}

export function WithForm() {
  return (
    <Hero
      variant="with-form"
      form={
        <form action="/subscribe" method="post">
          <Field>
            {(control) => (
              <>
                <FieldLabel>Work email</FieldLabel>
                <Input
                  id={control.id}
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  required
                  size="lg"
                />
              </>
            )}
          </Field>
          <HeroActions>
            <Button type="submit" size="lg">
              Join the waitlist
            </Button>
          </HeroActions>
        </form>
      }
    >
      <HeroEyebrow>Early access</HeroEyebrow>
      <HeroTitle level={2}>Be first in line for the new editor</HeroTitle>
      <HeroDescription>One email when your invite is ready. Nothing else.</HeroDescription>
    </Hero>
  );
}
