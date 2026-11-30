import { ToggleGroup, ToggleGroupItem, type ToggleGroupProps } from "./toggle-group.tsx";

export function Playground(props: ToggleGroupProps) {
  return (
    <ToggleGroup {...props}>
      <ToggleGroupItem value="list">List</ToggleGroupItem>
      <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
      <ToggleGroupItem value="board">Board</ToggleGroupItem>
    </ToggleGroup>
  );
}
