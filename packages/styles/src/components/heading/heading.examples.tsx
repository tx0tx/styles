import { Heading } from "./heading.tsx";

export function Levels() {
  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <Heading level={1}>Release notes</Heading>
      <Heading level={2}>What is new in 4.2</Heading>
      <Heading level={3}>Faster cold starts</Heading>
      <Heading level={4}>Migration steps</Heading>
    </div>
  );
}

export function SizeDecoupledFromLevel() {
  return (
    <section aria-labelledby="billing-title">
      <Heading level={2} size="md" id="billing-title">
        Billing
      </Heading>
      <Heading level={3} size="3xl">
        $49 per month
      </Heading>
    </section>
  );
}

export function Balanced() {
  return (
    <div style={{ maxWidth: "24rem" }}>
      <Heading level={2} size="2xl" balance>
        Everything your team needs to plan, build and ship together
      </Heading>
    </div>
  );
}
