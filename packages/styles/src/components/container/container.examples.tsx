import { Container } from "./container.tsx";

export function Basic() {
  return (
    <Container>
      <h2>Release notes</h2>
      <p>Version 2.4 ships faster search, a new billing page and several accessibility fixes.</p>
    </Container>
  );
}

export function Sizes() {
  return (
    <div>
      {(["sm", "md", "lg", "xl", "full"] as const).map((size) => (
        <Container key={size} size={size}>
          <p>Container size: {size}</p>
        </Container>
      ))}
    </div>
  );
}

export function WidePadding() {
  return (
    <Container size="md" padding="12">
      <p>Generous inline padding keeps long-form text away from the edges of a narrow screen.</p>
    </Container>
  );
}
