import { FileIcon } from "lucide-react";
import { useState } from "react";
import { Badge } from "../badge/badge.tsx";
import { Tree, TreeItem } from "./tree.tsx";

export function FileBrowser() {
  return (
    <Tree
      aria-label="Project files"
      defaultExpanded={["src"]}
      defaultSelected="button"
      style={{ maxWidth: "20rem" }}
    >
      <TreeItem value="src" label="src">
        <TreeItem value="components" label="components">
          <TreeItem value="button" label="button.tsx" icon={<FileIcon size="1em" aria-hidden />} />
          <TreeItem value="card" label="card.tsx" icon={<FileIcon size="1em" aria-hidden />} />
        </TreeItem>
        <TreeItem value="index" label="index.ts" icon={<FileIcon size="1em" aria-hidden />} />
      </TreeItem>
      <TreeItem value="package" label="package.json" icon={<FileIcon size="1em" aria-hidden />} />
      <TreeItem
        value="readme"
        label="README.md"
        icon={<FileIcon size="1em" aria-hidden />}
        disabled
      />
    </Tree>
  );
}

export function WithBadges() {
  return (
    <Tree aria-label="Mailboxes" defaultExpanded={["inbox"]} style={{ maxWidth: "20rem" }}>
      <TreeItem value="inbox" label="Inbox" badge={<Badge size="sm">12</Badge>}>
        <TreeItem value="work" label="Work" badge={<Badge size="sm">8</Badge>} />
        <TreeItem value="personal" label="Personal" badge={<Badge size="sm">4</Badge>} />
      </TreeItem>
      <TreeItem value="archive" label="Archive" />
    </Tree>
  );
}

export function Controlled() {
  const [expanded, setExpanded] = useState<string[]>(["europe"]);
  const [selected, setSelected] = useState<string | null>("paris");
  return (
    <div style={{ maxWidth: "20rem" }}>
      <p>Selected: {selected ?? "nothing"}</p>
      <Tree
        aria-label="Offices"
        expanded={expanded}
        onExpandedChange={setExpanded}
        selected={selected}
        onSelectedChange={setSelected}
      >
        <TreeItem value="europe" label="Europe">
          <TreeItem value="paris" label="Paris" />
          <TreeItem value="berlin" label="Berlin" />
        </TreeItem>
        <TreeItem value="asia" label="Asia">
          <TreeItem value="tokyo" label="Tokyo" />
        </TreeItem>
      </Tree>
    </div>
  );
}
