import { Button } from "../button/button.tsx";
import { EmptyState } from "./empty-state.tsx";

function FolderIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden="true"
    >
      <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
    </svg>
  );
}

export function FirstRun() {
  return (
    <EmptyState
      icon={<FolderIcon />}
      title="No projects yet"
      description="Projects keep your files, members and settings together. Create one to get started."
      action={<Button>Create project</Button>}
      secondaryAction={
        <Button variant="outline" tone="neutral">
          Import from Git
        </Button>
      }
    />
  );
}

export function NoResults() {
  return (
    <EmptyState
      headingLevel={2}
      title="No results for “invoice 2031”"
      description="Check the spelling or try a broader search term."
      action={
        <Button variant="outline" tone="neutral">
          Clear search
        </Button>
      }
    />
  );
}

export function TextOnly() {
  return <EmptyState title="Inbox zero" description="You are all caught up." />;
}
