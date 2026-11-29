import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { CheckIcon } from "./icons.tsx";

export interface OptionItem {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface OptionGroup {
  /** Heading shown above the group's options. */
  label: string;
  options: OptionItem[];
}

export type OptionEntry = OptionItem | OptionGroup;

interface ListGroup {
  value: string;
  items: OptionItem[];
}

export interface ListItems {
  grouped: boolean;
  /** Flat options for a flat list, groups for a grouped one. */
  items: OptionItem[] | ListGroup[];
  flat: OptionItem[];
}

function isGroup(entry: OptionEntry): entry is OptionGroup {
  return "options" in entry;
}

/** Turns the public `items` shape into what Base UI filters. Loose options between groups get an unlabelled group. */
export function toListItems(entries: OptionEntry[]): ListItems {
  const flat = entries.flatMap((entry) => (isGroup(entry) ? entry.options : [entry]));
  if (!entries.some(isGroup)) return { grouped: false, items: flat, flat };

  const groups: ListGroup[] = [];
  for (const entry of entries) {
    if (isGroup(entry)) {
      groups.push({ value: entry.label, items: entry.options });
      continue;
    }
    const last = groups.at(-1);
    if (last && last.value === "") last.items.push(entry);
    else groups.push({ value: "", items: [entry] });
  }
  return { grouped: true, items: groups, flat };
}

export function findOption(options: OptionItem[], value: string): OptionItem | null {
  return options.find((option) => option.value === value) ?? null;
}

export function isSameOption(a: OptionItem, b: OptionItem): boolean {
  return a.value === b.value;
}

interface OptionListProps {
  /** BEM block of the owning component, e.g. `jp-combobox`. */
  block: string;
  grouped: boolean;
  emptyText: string;
  container: HTMLElement | null | undefined;
}

/** The popup shared by Combobox and MultiSelect: positioner, empty state and the option list. */
export function OptionList({ block, grouped, emptyText, container }: OptionListProps) {
  const renderOption = (option: OptionItem) => (
    <BaseCombobox.Item
      key={option.value}
      value={option}
      disabled={option.disabled}
      className={`${block}__item`}
    >
      <span className={`${block}__item-text`}>{option.label}</span>
      <BaseCombobox.ItemIndicator className={`${block}__item-indicator`}>
        <CheckIcon />
      </BaseCombobox.ItemIndicator>
    </BaseCombobox.Item>
  );

  return (
    <BaseCombobox.Portal {...(container ? { container } : {})}>
      <BaseCombobox.Positioner className={`${block}__positioner`} sideOffset={4}>
        <BaseCombobox.Popup className={`${block}__popup`}>
          <BaseCombobox.Empty className={`${block}__empty`}>{emptyText}</BaseCombobox.Empty>
          <BaseCombobox.List className={`${block}__list`}>
            {grouped
              ? (group: ListGroup) => (
                  <BaseCombobox.Group
                    key={group.value}
                    items={group.items}
                    className={`${block}__group`}
                  >
                    {group.value !== "" && (
                      <BaseCombobox.GroupLabel className={`${block}__group-label`}>
                        {group.value}
                      </BaseCombobox.GroupLabel>
                    )}
                    <BaseCombobox.Collection>{renderOption}</BaseCombobox.Collection>
                  </BaseCombobox.Group>
                )
              : renderOption}
          </BaseCombobox.List>
        </BaseCombobox.Popup>
      </BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  );
}
