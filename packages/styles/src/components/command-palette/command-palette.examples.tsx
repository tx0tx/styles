import { useEffect, useState } from "react";
import {
  BookmarkIcon,
  CalendarIcon,
  CopyIcon,
  EditIcon,
  FileIcon,
  MoonIcon,
  PlusIcon,
  SunIcon,
} from "../../internal/icons.tsx";
import { Button } from "../button/button.tsx";
import { Kbd } from "../kbd/kbd.tsx";
import {
  CommandPalette,
  CommandPaletteEmpty,
  CommandPaletteGroup,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList,
  CommandPaletteLoading,
  useCommandPaletteShortcut,
} from "./command-palette.tsx";

export function WithShortcut() {
  const palette = useCommandPaletteShortcut();
  return (
    <>
      <Button variant="outline" onClick={() => palette.onOpenChange(true)}>
        Search commands <Kbd>⌘K</Kbd>
      </Button>
      <CommandPalette {...palette}>
        <CommandPaletteInput />
        <CommandPaletteList>
          <CommandPaletteEmpty />
          <CommandPaletteItem>Go to dashboard</CommandPaletteItem>
          <CommandPaletteItem>Open settings</CommandPaletteItem>
          <CommandPaletteItem>View billing</CommandPaletteItem>
        </CommandPaletteList>
      </CommandPalette>
    </>
  );
}

export function GroupsWithIconsAndShortcuts() {
  const [last, setLast] = useState("Nothing yet");
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open palette
      </Button>
      <p>Last command: {last}</p>
      <CommandPalette open={open} onOpenChange={setOpen}>
        <CommandPaletteInput />
        <CommandPaletteList>
          <CommandPaletteEmpty />
          <CommandPaletteGroup heading="Create">
            <CommandPaletteItem icon={<PlusIcon />} shortcut="⌘N" onSelect={setLast}>
              New document
            </CommandPaletteItem>
            <CommandPaletteItem icon={<CalendarIcon />} shortcut="⌘E" onSelect={setLast}>
              New event
            </CommandPaletteItem>
          </CommandPaletteGroup>
          <CommandPaletteGroup heading="Document">
            <CommandPaletteItem icon={<EditIcon />} onSelect={setLast}>
              Rename
            </CommandPaletteItem>
            <CommandPaletteItem icon={<CopyIcon />} keywords={["clone"]} onSelect={setLast}>
              Duplicate
            </CommandPaletteItem>
            <CommandPaletteItem icon={<BookmarkIcon />} disabled>
              Add to favourites
            </CommandPaletteItem>
          </CommandPaletteGroup>
        </CommandPaletteList>
      </CommandPalette>
    </>
  );
}

export function ThemeCommands() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState("light");
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Change theme ({theme})
      </Button>
      <CommandPalette open={open} onOpenChange={setOpen} label="Appearance commands">
        <CommandPaletteInput placeholder="Search appearance…" />
        <CommandPaletteList>
          <CommandPaletteEmpty>Nothing matches that search.</CommandPaletteEmpty>
          <CommandPaletteItem
            icon={<SunIcon />}
            value="light"
            keywords={["theme", "bright", "day"]}
            onSelect={setTheme}
          >
            Switch to light theme
          </CommandPaletteItem>
          <CommandPaletteItem
            icon={<MoonIcon />}
            value="dark"
            keywords={["theme", "night"]}
            onSelect={setTheme}
          >
            Switch to dark theme
          </CommandPaletteItem>
        </CommandPaletteList>
      </CommandPalette>
    </>
  );
}

const SEARCH_DELAY_MS = 400;
const DOCUMENTS = ["Quarterly report", "Quarterly roadmap", "Onboarding checklist", "Brand guide"];

export function AsyncResults() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [settled, setSettled] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setSettled(query), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const loading = query !== settled;
  const results = DOCUMENTS.filter((title) => title.toLowerCase().includes(settled.toLowerCase()));

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Find a document
      </Button>
      <CommandPalette open={open} onOpenChange={setOpen} shouldFilter={false}>
        <CommandPaletteInput
          value={query}
          onValueChange={setQuery}
          placeholder="Search documents…"
        />
        <CommandPaletteList>
          {loading ? <CommandPaletteLoading>Searching documents…</CommandPaletteLoading> : null}
          {!loading && results.length === 0 ? <CommandPaletteEmpty /> : null}
          {!loading
            ? results.map((title) => (
                <CommandPaletteItem key={title} icon={<FileIcon />}>
                  {title}
                </CommandPaletteItem>
              ))
            : null}
        </CommandPaletteList>
      </CommandPalette>
    </>
  );
}
