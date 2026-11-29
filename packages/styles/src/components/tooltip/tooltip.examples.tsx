import { Button } from "../button/button.tsx";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip.tsx";

export function IconButton() {
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label="Archive conversation"
        render={<Button variant="outline" size="sm" />}
      >
        Archive
      </TooltipTrigger>
      <TooltipContent>Archive conversation (E)</TooltipContent>
    </Tooltip>
  );
}

export function GroupedToolbar() {
  const actions = [
    { label: "Bold", hint: "Bold (Ctrl+B)" },
    { label: "Italic", hint: "Italic (Ctrl+I)" },
    { label: "Link", hint: "Insert link (Ctrl+K)" },
  ];
  return (
    <TooltipProvider delay={400} closeDelay={100}>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        {actions.map((action) => (
          <Tooltip key={action.label}>
            <TooltipTrigger render={<Button variant="soft" tone="neutral" size="sm" />}>
              {action.label}
            </TooltipTrigger>
            <TooltipContent arrow>{action.hint}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}

export function Placement() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Tooltip key={side}>
          <TooltipTrigger render={<Button variant="outline" size="sm" />}>{side}</TooltipTrigger>
          <TooltipContent side={side} align="center">
            Appears on the {side}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
