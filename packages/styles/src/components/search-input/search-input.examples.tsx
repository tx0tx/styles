import { useState } from "react";
import { SearchInput } from "./search-input.tsx";

const frame = { maxWidth: "22rem" } as const;

export function Basic() {
  return (
    <div style={frame}>
      <SearchInput aria-label="Search documentation" placeholder="Search documentation" />
    </div>
  );
}

export function SearchOnEnter() {
  const [submitted, setSubmitted] = useState("");

  return (
    <div style={{ ...frame, display: "grid", gap: "0.5rem" }}>
      <SearchInput
        aria-label="Search issues"
        placeholder="Search issues, press Enter"
        defaultValue="login timeout"
        onSearch={setSubmitted}
      />
      <span style={{ fontSize: "0.875rem" }}>
        {submitted ? `Searched for "${submitted}"` : "Nothing searched yet"}
      </span>
    </div>
  );
}

export function Loading() {
  return (
    <div style={frame}>
      <SearchInput aria-label="Search people" defaultValue="Sam" loading />
    </div>
  );
}

export function Sizes() {
  return (
    <div style={{ ...frame, display: "grid", gap: "0.75rem" }}>
      <SearchInput size="sm" aria-label="Small search" placeholder="Small" />
      <SearchInput size="md" aria-label="Medium search" placeholder="Medium" />
      <SearchInput size="lg" aria-label="Large search" placeholder="Large" />
    </div>
  );
}
