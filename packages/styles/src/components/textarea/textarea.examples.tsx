import { Textarea } from "./textarea.tsx";

const field = { display: "grid", gap: "0.375rem", maxWidth: "24rem" } as const;
const label = { fontSize: "0.875rem", fontWeight: 500 } as const;

export function Basic() {
  return (
    <div style={field}>
      <label htmlFor="textarea-feedback" style={label}>
        Feedback
      </label>
      <Textarea id="textarea-feedback" placeholder="What could be better?" />
    </div>
  );
}

export function AutoGrow() {
  return (
    <div style={field}>
      <label htmlFor="textarea-notes" style={label}>
        Release notes
      </label>
      <Textarea
        id="textarea-notes"
        autoGrow
        rows={2}
        defaultValue={"Faster search.\nFixed the export bug.\nNew dark theme."}
      />
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ ...field, gap: "0.75rem" }}>
      <Textarea size="sm" aria-label="Small" placeholder="Small" rows={2} />
      <Textarea size="md" aria-label="Medium" placeholder="Medium" rows={2} />
      <Textarea size="lg" aria-label="Large" placeholder="Large" rows={2} />
    </div>
  );
}

export function Invalid() {
  return (
    <div style={field}>
      <label htmlFor="textarea-bio" style={label}>
        Bio
      </label>
      <Textarea
        id="textarea-bio"
        invalid
        aria-describedby="textarea-bio-error"
        defaultValue="Hi"
        resize="none"
      />
      <span
        id="textarea-bio-error"
        style={{ fontSize: "0.75rem", color: "var(--jp-color-danger-subtle-fg)" }}
      >
        Write at least 20 characters.
      </span>
    </div>
  );
}
