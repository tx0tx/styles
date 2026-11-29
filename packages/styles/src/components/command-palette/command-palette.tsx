"use client";

import { Command } from "cmdk";
import {
  type ComponentPropsWithoutRef,
  createContext,
  forwardRef,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { useControllableState } from "../../hooks/use-controllable-state.ts";
import { cx } from "../../internal/cx.ts";
import { SearchIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Dialog, DialogContent } from "../dialog/dialog.tsx";
import { Kbd } from "../kbd/kbd.tsx";

const CloseContext = createContext<() => void>(() => {});

export interface CommandPaletteProps {
  /** A CommandPaletteInput and a CommandPaletteList. */
  children?: ReactNode;
  /** Controlled open state. Spread the result of `useCommandPaletteShortcut` to bind Cmd/Ctrl+K. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the palette opens or closes, including when an item is chosen. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Accessible name of the palette dialog. Translate it with the rest of the UI.
   * @default "Command palette"
   */
  label?: string;
  /**
   * Scores how well an item matches the search, from 0 (hidden) to 1 (best). Replaces the built-in fuzzy match.
   */
  filter?: (value: string, search: string, keywords?: string[]) => number;
  /**
   * Whether the palette filters and sorts items itself. Turn it off to render results you fetched.
   * @default true
   */
  shouldFilter?: boolean;
  /**
   * Whether the arrow keys wrap from the last item to the first.
   * @default false
   */
  loop?: boolean;
  /**
   * Element the dialog is rendered into. Pass one inside a themed subtree so the palette inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/**
 * A searchable list of commands in a dialog. Typing filters the items, the arrow keys move
 * between them and Enter runs the selected one.
 */
export function CommandPalette(props: CommandPaletteProps) {
  const {
    children,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    label = "Command palette",
    filter,
    shouldFilter = true,
    loop = false,
    container,
  } = useDefaults("CommandPalette", props);
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        className="jp-command-palette__dialog"
        aria-label={label}
        showClose={false}
        {...(container ? { container } : {})}
      >
        <CloseContext.Provider value={() => setOpen(false)}>
          <Command
            className="jp-command-palette"
            label={label}
            shouldFilter={shouldFilter}
            loop={loop}
            {...(filter ? { filter } : {})}
          >
            {children}
          </Command>
        </CloseContext.Provider>
      </DialogContent>
    </Dialog>
  );
}

export interface CommandPaletteInputProps
  extends Omit<ComponentPropsWithoutRef<"input">, "value" | "onChange" | "type"> {
  /** Controlled search text. */
  value?: string;
  /** Called with the new search text as the user types. */
  onValueChange?: (search: string) => void;
  /**
   * Hint shown while the field is empty. Translate it with the rest of the UI.
   * @default "Type a command or search…"
   */
  placeholder?: string;
}

/** The search field. It filters the list as you type and keeps focus while arrow keys move the selection. */
export const CommandPaletteInput = forwardRef<HTMLInputElement, CommandPaletteInputProps>(
  function CommandPaletteInput(
    { placeholder = "Type a command or search…", className, ...rest },
    ref,
  ) {
    return (
      <div className="jp-command-palette__search">
        <SearchIcon className="jp-command-palette__search-icon" />
        <Command.Input
          ref={ref}
          className={cx("jp-command-palette__input", className)}
          placeholder={placeholder}
          {...rest}
        />
      </div>
    );
  },
);

export interface CommandPaletteListProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Accessible name of the results list. Translate it with the rest of the UI.
   * @default "Suggestions"
   */
  label?: string;
}

/** Scrolling container for groups and items. Put the empty and loading states inside it. */
export const CommandPaletteList = forwardRef<HTMLDivElement, CommandPaletteListProps>(
  function CommandPaletteList({ label = "Suggestions", className, ...rest }, ref) {
    return (
      <Command.List
        ref={ref}
        label={label}
        className={cx("jp-command-palette__list", className)}
        {...rest}
      />
    );
  },
);

export interface CommandPaletteGroupProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  /** Heading shown above the group. It disappears together with the group when nothing matches. */
  heading?: ReactNode;
}

/** A titled set of items. The whole group hides when none of its items match the search. */
export const CommandPaletteGroup = forwardRef<HTMLDivElement, CommandPaletteGroupProps>(
  function CommandPaletteGroup({ className, ...rest }, ref) {
    return (
      <Command.Group ref={ref} className={cx("jp-command-palette__group", className)} {...rest} />
    );
  },
);

export interface CommandPaletteItemProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onSelect" | "value"> {
  /** Icon shown before the label. Decorative; the label carries the meaning. */
  icon?: ReactNode;
  /** Keyboard hint shown at the end, such as `⌘N`. It does not bind the key. */
  shortcut?: ReactNode;
  /** Extra words the search also matches, such as synonyms. */
  keywords?: string[];
  /**
   * What the search matches and `onSelect` receives. Defaults to the children when they are plain
   * text; pass it explicitly otherwise.
   */
  value?: string;
  /** Called with the item's value when it is chosen by click or Enter. */
  onSelect?: (value: string) => void;
  /** Whether the item is dimmed and cannot be chosen. */
  disabled?: boolean;
  /**
   * Whether choosing the item closes the palette after `onSelect` runs.
   * @default true
   */
  closeOnSelect?: boolean;
}

/** A command in the list. The children are its label. */
export const CommandPaletteItem = forwardRef<HTMLDivElement, CommandPaletteItemProps>(
  function CommandPaletteItem(
    { icon, shortcut, value, onSelect, closeOnSelect = true, className, children, ...rest },
    ref,
  ) {
    const close = useContext(CloseContext);
    const itemValue = value ?? (typeof children === "string" ? children : undefined);
    return (
      <Command.Item
        ref={ref}
        className={cx("jp-command-palette__item", className)}
        {...(itemValue !== undefined ? { value: itemValue } : {})}
        onSelect={(selected) => {
          onSelect?.(selected);
          if (closeOnSelect) close();
        }}
        {...rest}
      >
        {icon ? <span className="jp-command-palette__item-icon">{icon}</span> : null}
        <span className="jp-command-palette__item-label">{children}</span>
        {shortcut ? <Kbd className="jp-command-palette__shortcut">{shortcut}</Kbd> : null}
      </Command.Item>
    );
  },
);

export interface CommandPaletteEmptyProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Message shown when nothing matches. Translate it with the rest of the UI.
   * @default "No results found."
   */
  children?: ReactNode;
}

/** Shown in place of the list while the search matches nothing. */
export const CommandPaletteEmpty = forwardRef<HTMLDivElement, CommandPaletteEmptyProps>(
  function CommandPaletteEmpty({ children = "No results found.", className, ...rest }, ref) {
    return (
      <Command.Empty ref={ref} className={cx("jp-command-palette__empty", className)} {...rest}>
        {children}
      </Command.Empty>
    );
  },
);

export interface CommandPaletteLoadingProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Visible message while results load. Translate it with the rest of the UI.
   * @default "Loading…"
   */
  children?: ReactNode;
  /**
   * Accessible name announced for the loading state. Translate it with the rest of the UI.
   * @default "Loading"
   */
  label?: string;
}

/** Render it inside the list while results are being fetched. */
export const CommandPaletteLoading = forwardRef<HTMLDivElement, CommandPaletteLoadingProps>(
  function CommandPaletteLoading(
    { children = "Loading…", label = "Loading", className, ...rest },
    ref,
  ) {
    return (
      <Command.Loading
        ref={ref}
        label={label}
        className={cx("jp-command-palette__loading", className)}
        {...rest}
      >
        {children}
      </Command.Loading>
    );
  },
);

export interface CommandPaletteShortcutState {
  /** Whether the palette is open. Pass it to `CommandPalette`. */
  open: boolean;
  /** Updates `open`. Pass it to `CommandPalette`. */
  onOpenChange: (open: boolean) => void;
}

/**
 * Keeps the palette's open state and toggles it on Cmd+key (macOS) or Ctrl+key, `K` by default.
 * Spread the result onto CommandPalette. The listener is removed when the component unmounts.
 */
export function useCommandPaletteShortcut(key = "k"): CommandPaletteShortcutState {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const wanted = key.toLowerCase();
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === wanted) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [key]);

  return { open, onOpenChange: setOpen };
}
