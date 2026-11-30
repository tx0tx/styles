import { TypeSpecimen } from "./type-specimen.tsx";

export function Display() {
  return (
    <TypeSpecimen
      kind="display"
      name="Inter Tight"
      token="font-display"
      sample="Software that stays out of your way."
      usage="Headlines and heroes. Bold, with tight tracking."
    />
  );
}

export function Body() {
  return (
    <TypeSpecimen
      kind="body"
      name="Inter Tight"
      token="font-sans"
      sample="Every screen should make the next action obvious."
      usage="Interface and body text. Regular for reading; labels are semibold, small and uppercase."
    />
  );
}

export function Mono() {
  return (
    <TypeSpecimen
      kind="mono"
      name="JetBrains Mono"
      token="font-mono"
      sample="make ci  ·  0.1.0  ·  1,284.50"
      usage="Code, identifiers and figures that need to line up."
    />
  );
}
