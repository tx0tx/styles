import { Input } from "./input.tsx";

const field = { display: "grid", gap: "0.375rem", maxWidth: "20rem" } as const;
const label = { fontSize: "0.875rem", fontWeight: 500 } as const;

export function Basic() {
  return (
    <div style={field}>
      <label htmlFor="input-email" style={label}>
        Email
      </label>
      <Input id="input-email" type="email" placeholder="you@example.com" autoComplete="email" />
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ ...field, gap: "0.75rem" }}>
      <Input size="sm" aria-label="Small" placeholder="Small" />
      <Input size="md" aria-label="Medium" placeholder="Medium" />
      <Input size="lg" aria-label="Large" placeholder="Large" />
    </div>
  );
}

export function Invalid() {
  return (
    <div style={field}>
      <label htmlFor="input-username" style={label}>
        Username
      </label>
      <Input
        id="input-username"
        invalid
        defaultValue="jp limack"
        aria-describedby="input-username-error"
      />
      <span
        id="input-username-error"
        style={{ fontSize: "0.75rem", color: "var(--jp-color-danger-subtle-fg)" }}
      >
        Usernames can't contain spaces.
      </span>
    </div>
  );
}

export function Disabled() {
  return (
    <div style={field}>
      <label htmlFor="input-plan" style={label}>
        Plan
      </label>
      <Input id="input-plan" disabled defaultValue="Enterprise" />
    </div>
  );
}
