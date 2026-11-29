"use client";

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
  Button,
  Stack,
  Toaster,
  ToastProvider,
  useToast,
} from "@jplimack/styles";
import { useState } from "react";

const PROJECT = "Atlas redesign";

function ProjectRow() {
  const { add } = useToast();
  const [deleted, setDeleted] = useState(false);

  if (deleted) return <p>No projects. Deleted projects can be restored for a few seconds.</p>;

  return (
    <Stack gap="3" align="start">
      <p style={{ margin: 0 }}>{PROJECT}</p>
      <AlertDialog>
        <AlertDialogTrigger render={<Button tone="danger" variant="outline" />}>
          Delete project
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {PROJECT}?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the project and its 14 deployments from your workspace.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep project</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setDeleted(true);
                add({
                  tone: "success",
                  title: `${PROJECT} deleted`,
                  action: { label: "Undo", onClick: () => setDeleted(false) },
                });
              }}
            >
              Delete project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Stack>
  );
}

export function ConfirmDelete() {
  return (
    <ToastProvider>
      <ProjectRow />
      <Toaster />
    </ToastProvider>
  );
}
