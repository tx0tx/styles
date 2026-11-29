import { DescriptionDetails, DescriptionList, DescriptionTerm } from "./description-list.tsx";

export function Horizontal() {
  return (
    <DescriptionList style={{ maxWidth: "32rem" }}>
      <DescriptionTerm>Plan</DescriptionTerm>
      <DescriptionDetails>Team, billed annually</DescriptionDetails>
      <DescriptionTerm>Owner</DescriptionTerm>
      <DescriptionDetails>Grace Hopper</DescriptionDetails>
      <DescriptionTerm>Region</DescriptionTerm>
      <DescriptionDetails>eu-west-1</DescriptionDetails>
    </DescriptionList>
  );
}

export function WithDividers() {
  return (
    <DescriptionList dividers style={{ maxWidth: "32rem" }}>
      <DescriptionTerm>Invoice</DescriptionTerm>
      <DescriptionDetails>INV-2041</DescriptionDetails>
      <DescriptionTerm>Issued</DescriptionTerm>
      <DescriptionDetails>14 March 2026</DescriptionDetails>
      <DescriptionTerm>Amount due</DescriptionTerm>
      <DescriptionDetails>$1,240.00</DescriptionDetails>
    </DescriptionList>
  );
}

export function Stacked() {
  return (
    <DescriptionList layout="stacked" dividers style={{ maxWidth: "20rem" }}>
      <DescriptionTerm>Email</DescriptionTerm>
      <DescriptionDetails>ada@example.com</DescriptionDetails>
      <DescriptionTerm>Time zone</DescriptionTerm>
      <DescriptionDetails>Europe/London (UTC+0)</DescriptionDetails>
    </DescriptionList>
  );
}

export function MultipleDetails() {
  return (
    <DescriptionList layout="stacked" style={{ maxWidth: "20rem" }}>
      <DescriptionTerm>Maintainers</DescriptionTerm>
      <DescriptionDetails>Ada Lovelace</DescriptionDetails>
      <DescriptionDetails>Alan Turing</DescriptionDetails>
      <DescriptionTerm>License</DescriptionTerm>
      <DescriptionDetails>MIT</DescriptionDetails>
    </DescriptionList>
  );
}
