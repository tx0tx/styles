import { List, ListItem, type ListProps } from "./list.tsx";

export function Playground(props: ListProps) {
  return (
    <List {...props}>
      <ListItem>Unlimited projects</ListItem>
      <ListItem>90 days of history</ListItem>
      <ListItem>Priority support</ListItem>
    </List>
  );
}
