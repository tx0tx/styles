import { Button } from "../button/button.tsx";
import { Container } from "../container/container.tsx";
import { Stack } from "../stack/stack.tsx";
import { Section } from "./section.tsx";

export function Basic() {
  return (
    <Section aria-labelledby="features-heading">
      <Container>
        <Stack>
          <h2 id="features-heading">Everything your team needs</h2>
          <p>Plan work, review changes and ship together from a single workspace.</p>
        </Stack>
      </Container>
    </Section>
  );
}

export function Tones() {
  return (
    <div>
      <Section tone="default" padding="sm">
        <Container>Default tone</Container>
      </Section>
      <Section tone="subtle" padding="sm">
        <Container>Subtle tone</Container>
      </Section>
      <Section tone="inverted" padding="sm">
        <Container>Inverted tone</Container>
      </Section>
    </div>
  );
}

export function CallToAction() {
  return (
    <Section tone="inverted" padding="lg" aria-labelledby="cta-heading">
      <Container size="md">
        <Stack align="start">
          <h2 id="cta-heading">Start your free trial</h2>
          <p>No credit card required. Cancel any time.</p>
          <Button>Get started</Button>
        </Stack>
      </Container>
    </Section>
  );
}
