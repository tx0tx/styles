import {
  DescriptionDetails,
  DescriptionList,
  type DescriptionListProps,
  DescriptionTerm,
} from "./description-list.tsx";

export function Playground(props: DescriptionListProps) {
  return (
    <DescriptionList {...props}>
      <DescriptionTerm>Plan</DescriptionTerm>
      <DescriptionDetails>Team, billed annually</DescriptionDetails>
      <DescriptionTerm>Owner</DescriptionTerm>
      <DescriptionDetails>Grace Hopper</DescriptionDetails>
      <DescriptionTerm>Region</DescriptionTerm>
      <DescriptionDetails>eu-west-1</DescriptionDetails>
    </DescriptionList>
  );
}
