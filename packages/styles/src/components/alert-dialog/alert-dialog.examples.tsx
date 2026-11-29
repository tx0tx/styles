import { useState } from "react";
import { Button } from "../button/button.tsx";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog.tsx";

export function DeleteProject() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button tone="danger" variant="outline" />}>
        Delete project
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this project?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes the project and its 14 deployments. You can't undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep project</AlertDialogCancel>
          <AlertDialogAction>Delete project</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function DiscardChanges() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="ghost" tone="neutral" />}>
        Close editor
      </AlertDialogTrigger>
      <AlertDialogContent size="md">
        <AlertDialogHeader>
          <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
          <AlertDialogDescription>
            Your edits to the pricing page haven't been published. Closing the editor discards them.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep editing</AlertDialogCancel>
          <AlertDialogAction tone="accent">Discard changes</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function Controlled() {
  const [status, setStatus] = useState("Subscribed");
  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <p style={{ margin: 0 }}>Status: {status}</p>
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="outline" />}>Unsubscribe</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unsubscribe from release notes?</AlertDialogTitle>
            <AlertDialogDescription>
              You will stop receiving the monthly product digest.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Stay subscribed</AlertDialogCancel>
            <AlertDialogAction onClick={() => setStatus("Unsubscribed")}>
              Unsubscribe
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
