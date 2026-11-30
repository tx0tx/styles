import { Button } from "../button/button.tsx";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  type DialogProps,
  DialogTitle,
  DialogTrigger,
} from "./dialog.tsx";

export function Playground(props: DialogProps) {
  return (
    <Dialog {...props}>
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
