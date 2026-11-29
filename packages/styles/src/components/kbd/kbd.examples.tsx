import { Text } from "../text/text.tsx";
import { Kbd } from "./kbd.tsx";

export function SingleKey() {
  return (
    <Text>
      Press <Kbd>Esc</Kbd> to close the dialog.
    </Text>
  );
}

export function Shortcut() {
  return (
    <Text>
      Open the command palette with <Kbd aria-label="Command">⌘</Kbd> + <Kbd>K</Kbd>.
    </Text>
  );
}

export function Sequence() {
  return (
    <Text>
      Press <Kbd>G</Kbd> then <Kbd>I</Kbd> to go to your inbox.
    </Text>
  );
}
