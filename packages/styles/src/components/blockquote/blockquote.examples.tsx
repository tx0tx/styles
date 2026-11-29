import { Blockquote, BlockquoteCitation } from "./blockquote.tsx";

export function Basic() {
  return (
    <Blockquote style={{ maxWidth: "32rem" }}>
      Good design is as little design as possible.
    </Blockquote>
  );
}

export function WithCitation() {
  return (
    <Blockquote style={{ maxWidth: "32rem" }} cite="https://example.com/customers/northwind">
      <p>
        We cut our release time from two days to two hours, and the team finally trusts the
        pipeline.
      </p>
      <BlockquoteCitation>Priya Raman, Head of Platform at Northwind</BlockquoteCitation>
    </Blockquote>
  );
}

export function MultipleParagraphs() {
  return (
    <Blockquote style={{ maxWidth: "32rem" }}>
      <p>The best interface is the one you do not notice.</p>
      <p>It gets out of the way and lets the work show.</p>
      <BlockquoteCitation>Design principles, 2024</BlockquoteCitation>
    </Blockquote>
  );
}
