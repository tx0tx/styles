import { useState } from "react";
import { TagInput, type TagRejection } from "./tag-input.tsx";

const field = { display: "grid", gap: "0.375rem", maxWidth: "24rem" } as const;
const label = { fontSize: "0.875rem", fontWeight: 500 } as const;
const help = { fontSize: "0.75rem", color: "var(--jp-color-fg-muted)" } as const;

export function Basic() {
  return (
    <div style={field}>
      <label htmlFor="tag-keywords" style={label}>
        Keywords
      </label>
      <TagInput
        id="tag-keywords"
        placeholder="Type and press Enter"
        defaultValue={["design", "tokens"]}
        aria-describedby="tag-keywords-help"
      />
      <span id="tag-keywords-help" style={help}>
        Press Enter or a comma to add a keyword.
      </span>
    </div>
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const messages: Record<TagRejection, string> = {
  duplicate: "That address is already on the list.",
  invalid: "Enter a valid email address.",
  max: "You can invite up to 5 people.",
};

export function ValidatedEmails() {
  const [message, setMessage] = useState("Paste a list to add several at once.");
  return (
    <div style={field}>
      <label htmlFor="tag-invite" style={label}>
        Invite teammates
      </label>
      <TagInput
        id="tag-invite"
        placeholder="name@company.com"
        maxTags={5}
        validate={(tag) => EMAIL.test(tag)}
        onReject={(_tag, reason) => setMessage(messages[reason])}
        aria-describedby="tag-invite-help"
      />
      <span id="tag-invite-help" role="status" style={help}>
        {message}
      </span>
    </div>
  );
}

export function Controlled() {
  const [tags, setTags] = useState(["react", "css"]);
  return (
    <div style={field}>
      <TagInput aria-label="Topics" value={tags} onValueChange={setTags} />
      <span style={help}>{tags.length} topics</span>
    </div>
  );
}

export function TranslatedRemoveLabel() {
  return (
    <div style={field}>
      <TagInput
        aria-label="Etiquetas"
        defaultValue={["diseño"]}
        removeLabel={(tag) => `Quitar ${tag}`}
      />
    </div>
  );
}

export function Disabled() {
  return (
    <div style={field}>
      <TagInput aria-label="Locked tags" defaultValue={["archived"]} disabled />
    </div>
  );
}
