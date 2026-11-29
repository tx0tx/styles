import { Diff } from "./diff.tsx";

const BEFORE = `server {
  listen 80;
  server_name example.com;
  root /var/www/html;
}`;

const AFTER = `server {
  listen 443 ssl;
  server_name example.com;
  ssl_certificate /etc/ssl/example.pem;
  root /var/www/html;
}`;

export function Unified() {
  return <Diff label="Changes to nginx.conf" oldText={BEFORE} newText={AFTER} />;
}

export function SideBySide() {
  return <Diff view="split" label="Changes to nginx.conf" oldText={BEFORE} newText={AFTER} />;
}

export function Prose() {
  return (
    <Diff
      label="Edits to the release note"
      oldText={"Version 2.0 ships today.\nIt includes a new editor.\nThanks for reading."}
      newText={
        "Version 2.0 ships today.\nIt includes a new editor and faster search.\nThanks for reading."
      }
    />
  );
}

export function Translated() {
  return (
    <Diff
      label="Änderungen an der Konfiguration"
      addedLabel="Hinzugefügt"
      removedLabel="Entfernt"
      oldText={"debug: true"}
      newText={"debug: false"}
    />
  );
}
