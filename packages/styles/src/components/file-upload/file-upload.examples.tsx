import { useState } from "react";
import { type FileRejection, FileUpload } from "./file-upload.tsx";

const field = { display: "grid", gap: "0.5rem", maxWidth: "28rem" } as const;
const help = { fontSize: "0.75rem", color: "var(--jp-color-fg-muted)" } as const;
const MEGABYTE = 1024 * 1024;

export function Basic() {
  return (
    <div style={field}>
      <FileUpload aria-label="Attachments" hint="Any file type." />
    </div>
  );
}

export function ImagesOnly() {
  return (
    <div style={field}>
      <FileUpload
        aria-label="Photos"
        accept={["image/png", "image/jpeg"]}
        maxSize={5 * MEGABYTE}
        maxFiles={3}
        hint="PNG or JPEG, up to 5 MB each, at most 3 photos."
      />
    </div>
  );
}

export function SingleFile() {
  return (
    <div style={field}>
      <FileUpload
        aria-label="Resume"
        multiple={false}
        accept={["application/pdf"]}
        browseLabel="Choose a PDF"
        dropLabel="Drop your resume here, or"
      />
    </div>
  );
}

export function ReportsRejections() {
  const [reasons, setReasons] = useState<string[]>([]);
  return (
    <div style={field}>
      <FileUpload
        aria-label="Documents"
        accept={["application/pdf"]}
        maxSize={MEGABYTE}
        onReject={(rejections: FileRejection[]) => setReasons(rejections.map((r) => r.reason))}
      />
      <span style={help}>
        {reasons.length > 0 ? `Rejected: ${reasons.join(", ")}` : "Nothing rejected yet."}
      </span>
    </div>
  );
}

export function Translated() {
  return (
    <div style={field}>
      <FileUpload
        aria-label="Archivos adjuntos"
        dropLabel="Arrastra los archivos aquí o"
        browseLabel="Buscar archivos"
        removeLabel={(name) => `Quitar ${name}`}
        defaultValue={[new File(["hola"], "notas.txt", { type: "text/plain" })]}
      />
    </div>
  );
}

export function Disabled() {
  return (
    <div style={field}>
      <FileUpload aria-label="Locked uploads" disabled />
    </div>
  );
}
