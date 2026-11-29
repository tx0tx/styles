import { Button } from "../button/button.tsx";
import { ButtonGroup } from "./button-group.tsx";

export function Spaced() {
  return (
    <ButtonGroup aria-label="Invoice actions">
      <Button variant="outline">Download PDF</Button>
      <Button variant="outline">Send reminder</Button>
      <Button variant="outline">Mark as paid</Button>
    </ButtonGroup>
  );
}

export function Attached() {
  return (
    <ButtonGroup aria-label="Document actions" attached>
      <Button variant="outline" tone="neutral">
        Save
      </Button>
      <Button variant="outline" tone="neutral">
        Save as
      </Button>
      <Button variant="outline" tone="neutral">
        Export
      </Button>
    </ButtonGroup>
  );
}

export function AttachedSolid() {
  return (
    <ButtonGroup aria-label="Release actions" attached>
      <Button>Approve</Button>
      <Button>Merge</Button>
    </ButtonGroup>
  );
}

export function Vertical() {
  return (
    <ButtonGroup aria-label="Zoom" attached orientation="vertical">
      <Button variant="soft" tone="neutral">
        Zoom in
      </Button>
      <Button variant="soft" tone="neutral">
        Zoom out
      </Button>
      <Button variant="soft" tone="neutral">
        Fit to screen
      </Button>
    </ButtonGroup>
  );
}
