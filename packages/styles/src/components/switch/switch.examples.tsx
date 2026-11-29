import { Switch } from "./switch.tsx";

const stack = { display: "grid", gap: "0.75rem", maxWidth: "22rem" } as const;

export function Basic() {
  return (
    <div style={stack}>
      <Switch defaultChecked>Push notifications</Switch>
      <Switch>Weekly digest</Switch>
    </div>
  );
}

export function Sizes() {
  return (
    <div style={stack}>
      <Switch size="sm" defaultChecked>
        Small
      </Switch>
      <Switch size="md" defaultChecked>
        Medium
      </Switch>
      <Switch size="lg" defaultChecked>
        Large
      </Switch>
    </div>
  );
}

export function Disabled() {
  return (
    <div style={stack}>
      <Switch disabled>Beta features (admins only)</Switch>
      <Switch disabled defaultChecked>
        Audit log (always on)
      </Switch>
    </div>
  );
}

export function WithoutVisibleLabel() {
  return <Switch aria-label="Enable dark mode" defaultChecked />;
}
