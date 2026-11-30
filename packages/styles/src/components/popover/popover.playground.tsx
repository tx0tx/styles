import { Button } from "../button/button.tsx";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  type PopoverProps,
  PopoverTitle,
  PopoverTrigger,
} from "./popover.tsx";

export function Playground(props: PopoverProps) {
  return (
    <Popover {...props}>
      <PopoverTrigger render={<Button variant="outline" />}>Deployment details</PopoverTrigger>
      <PopoverContent arrow>
        <PopoverTitle>Deployed 4 minutes ago</PopoverTitle>
        <PopoverDescription>
          Commit 9f3c2a1 from the main branch went live in the Frankfurt region.
        </PopoverDescription>
        <PopoverClose />
      </PopoverContent>
    </Popover>
  );
}
