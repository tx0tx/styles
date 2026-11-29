import { Avatar } from "../avatar/avatar.tsx";
import { AvatarGroup } from "./avatar-group.tsx";

const PEOPLE = [
  "Ada Lovelace",
  "Grace Hopper",
  "Alan Turing",
  "Katherine Johnson",
  "Margaret Hamilton",
  "Dennis Ritchie",
];

export function Overflow() {
  return (
    <AvatarGroup aria-label="Reviewers" max={4}>
      {PEOPLE.map((person) => (
        <Avatar key={person} name={person} />
      ))}
    </AvatarGroup>
  );
}

export function Everyone() {
  return (
    <AvatarGroup aria-label="Assignees">
      {PEOPLE.slice(0, 3).map((person) => (
        <Avatar key={person} name={person} />
      ))}
    </AvatarGroup>
  );
}

export function Sizes() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <AvatarGroup key={size} size={size} max={3} aria-label={`Contributors, ${size}`}>
          {PEOPLE.map((person) => (
            <Avatar key={person} name={person} />
          ))}
        </AvatarGroup>
      ))}
    </div>
  );
}

export function TranslatedOverflow() {
  return (
    <AvatarGroup
      aria-label="Mitwirkende"
      max={2}
      overflowLabel={(count) => `${count} weitere Personen`}
    >
      {PEOPLE.map((person) => (
        <Avatar key={person} name={person} />
      ))}
    </AvatarGroup>
  );
}
