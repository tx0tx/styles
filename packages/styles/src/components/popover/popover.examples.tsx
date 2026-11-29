import { Button } from "../button/button.tsx";
import { Input } from "../input/input.tsx";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover.tsx";

export function Basic() {
  return (
    <Popover>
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

export function WithForm() {
  return (
    <Popover>
      <PopoverTrigger render={<Button />}>Rename file</PopoverTrigger>
      <PopoverContent side="bottom" align="start">
        <PopoverTitle>Rename file</PopoverTitle>
        <form style={{ display: "grid", gap: "0.75rem" }} onSubmit={(e) => e.preventDefault()}>
          <label
            htmlFor="popover-file-name"
            style={{ display: "grid", gap: "0.375rem", fontWeight: 500 }}
          >
            File name
            <Input id="popover-file-name" defaultValue="quarterly-report.pdf" />
          </label>
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
            <PopoverClose render={<Button variant="ghost" tone="neutral" size="sm" />}>
              Cancel
            </PopoverClose>
            <PopoverClose render={<Button size="sm" />}>Save</PopoverClose>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

export function OpenOnHover() {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={150}
        aria-label="About API rate limits"
        render={<Button variant="soft" tone="neutral" size="sm" />}
      >
        ?
      </PopoverTrigger>
      <PopoverContent side="right" align="start">
        <PopoverTitle>API rate limits</PopoverTitle>
        <PopoverDescription>
          Each key can make 600 requests a minute. Requests over the limit return a 429 response.
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  );
}
