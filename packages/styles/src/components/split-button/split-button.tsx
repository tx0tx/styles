"use client";

import { Menu } from "@base-ui/react/menu";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { ChevronDownIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Button, type ButtonProps } from "../button/button.tsx";
import { ButtonGroup } from "../button-group/button-group.tsx";
import { IconButton } from "../icon-button/icon-button.tsx";

export interface SplitButtonItem {
  /** Stable identifier, used as the React key. */
  value: string;
  /** Text of the menu item. */
  label: ReactNode;
  /** Prevents the item from being chosen. */
  disabled?: boolean;
  /** Called when the item is chosen by click, Enter or Space. The menu then closes. */
  onSelect?: () => void;
}

export interface SplitButtonProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children" | "onClick" | "aria-label"> {
  /** Accessible name of the whole control, e.g. "Merge options". */
  "aria-label": string;
  /** Label of the primary action. */
  children: ReactNode;
  /** Called when the primary action is clicked. */
  onClick?: ButtonProps["onClick"];
  /** Secondary actions shown in the menu. */
  items: SplitButtonItem[];
  /**
   * Visual weight shared by both halves.
   * @default "solid"
   */
  variant?: "solid" | "soft" | "outline" | "ghost";
  /**
   * Colour meaning.
   * @default "accent"
   */
  tone?: ButtonProps["tone"];
  /**
   * Control height.
   * @default "md"
   */
  size?: ButtonProps["size"];
  /**
   * Disables both the primary action and the menu.
   * @default false
   */
  disabled?: boolean;
  /**
   * Accessible name of the menu trigger. Translate it for non-English apps.
   * @default "More actions"
   */
  menuLabel?: string;
  /**
   * Element the menu is rendered into. Pass one inside a themed subtree so the menu inherits that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** A primary action with a menu of related secondary actions attached to its edge. */
export const SplitButton = forwardRef<HTMLDivElement, SplitButtonProps>(
  function SplitButton(props, ref) {
    const {
      children,
      onClick,
      items,
      variant = "solid",
      tone = "accent",
      size = "md",
      disabled = false,
      menuLabel = "More actions",
      container,
      className,
      "aria-label": ariaLabel,
      ...rest
    } = useDefaults("SplitButton", props);

    return (
      <ButtonGroup ref={ref} attached aria-label={ariaLabel} className={className} {...rest}>
        <Button variant={variant} tone={tone} size={size} disabled={disabled} onClick={onClick}>
          {children}
        </Button>
        <Menu.Root>
          <Menu.Trigger
            disabled={disabled}
            render={
              <IconButton
                className="jp-split-button__trigger"
                aria-label={menuLabel}
                variant={variant}
                tone={tone}
                size={size}
              >
                <ChevronDownIcon />
              </IconButton>
            }
          />
          <Menu.Portal {...(container ? { container } : {})}>
            <Menu.Positioner className="jp-split-button__positioner" align="end" sideOffset={4}>
              <Menu.Popup className="jp-split-button__popup">
                {items.map((item) => (
                  <Menu.Item
                    key={item.value}
                    className="jp-split-button__item"
                    disabled={item.disabled ?? false}
                    onClick={() => item.onSelect?.()}
                  >
                    {item.label}
                  </Menu.Item>
                ))}
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </ButtonGroup>
    );
  },
);
