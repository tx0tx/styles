import {
  CommandPalette,
  CommandPaletteEmpty,
  CommandPaletteGroup,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList,
  type TokenRecord,
} from "@jplimack/styles";
import tokens from "@jplimack/styles/tokens.json";
import { useMemo, useState } from "react";
import type { ComponentSummary } from "../manifest-index.ts";
import { href } from "../router.ts";
import { buildSearchIndex, type SearchGroup, TOKEN_QUERY_MIN } from "./search-index.ts";

export interface SearchPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: SearchGroup[];
  onNavigate: (path: string) => void;
}

export function SearchPalette({ open, onOpenChange, groups, onNavigate }: SearchPaletteProps) {
  const [query, setQuery] = useState("");
  return (
    <CommandPalette
      open={open}
      onOpenChange={(next) => {
        if (!next) setQuery("");
        onOpenChange(next);
      }}
      label="Search the gallery"
    >
      <CommandPaletteInput
        value={query}
        onValueChange={setQuery}
        placeholder="Search components, docs and tokens…"
      />
      <CommandPaletteList>
        <CommandPaletteEmpty>Nothing matches that search.</CommandPaletteEmpty>
        {groups
          .filter((group) => group.heading !== "Tokens" || query.trim().length >= TOKEN_QUERY_MIN)
          .map((group) => (
            <CommandPaletteGroup key={group.heading} heading={group.heading}>
              {group.items.map((item) => (
                <CommandPaletteItem
                  key={item.value}
                  value={item.value}
                  keywords={item.keywords}
                  onSelect={onNavigate}
                >
                  <span className="g-search__row">
                    <span>{item.label}</span>
                    <span className="g-search__hint">{item.hint}</span>
                  </span>
                </CommandPaletteItem>
              ))}
            </CommandPaletteGroup>
          ))}
      </CommandPaletteList>
    </CommandPalette>
  );
}

export function GallerySearch({
  open,
  onOpenChange,
  components,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  components: ComponentSummary[];
}) {
  const groups = useMemo(() => buildSearchIndex(components, tokens as TokenRecord[]), [components]);
  return (
    <SearchPalette
      open={open}
      onOpenChange={onOpenChange}
      groups={groups}
      onNavigate={(path) => {
        window.location.hash = href(path);
      }}
    />
  );
}
