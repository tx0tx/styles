import { useState } from "react";
import { Button } from "../button/button.tsx";
import { Input } from "../input/input.tsx";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog.tsx";

export function Confirmation() {
  return (
    <Dialog>
      <DialogTrigger render={<Button tone="danger" variant="outline" />}>
        Delete project
      </DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Delete this project?</DialogTitle>
          <DialogDescription>
            This removes the project and its 14 deployments. You can't undo this.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter style={{ paddingTop: "1.5rem" }}>
          <DialogClose render={<Button variant="ghost" tone="neutral" />}>Cancel</DialogClose>
          <DialogClose render={<Button tone="danger" />}>Delete project</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function WithForm() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>Invite teammate</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite a teammate</DialogTitle>
          <DialogDescription>They'll get an email with a link to join.</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setOpen(false);
          }}
        >
          <DialogBody>
            <label
              htmlFor="dialog-invite-email"
              style={{ display: "grid", gap: "0.375rem", fontWeight: 500 }}
            >
              Email
              <Input
                id="dialog-invite-email"
                type="email"
                required
                placeholder="name@company.com"
              />
            </label>
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" tone="neutral" />}>Cancel</DialogClose>
            <Button type="submit">Send invite</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function Sizes() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <Dialog key={size}>
          <DialogTrigger render={<Button variant="outline" />}>Open {size}</DialogTrigger>
          <DialogContent size={size}>
            <DialogHeader>
              <DialogTitle>Size {size}</DialogTitle>
              <DialogDescription>
                The dialog grows to this width when space allows.
              </DialogDescription>
            </DialogHeader>
            <DialogBody>Content goes here.</DialogBody>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  );
}
