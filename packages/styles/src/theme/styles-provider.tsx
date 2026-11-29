"use client";

import { createContext, type ReactNode, useContext, useMemo } from "react";

/** Default props per component name, e.g. `{ Button: { variant: "outline" } }`. */
export type ComponentDefaults = Record<string, Record<string, unknown>>;

const DefaultsContext = createContext<ComponentDefaults>({});

export interface StylesProviderProps {
  children?: ReactNode;
  /**
   * Default props applied to every instance of the named components. Honoured
   * by Button, Select, Tabs, DialogContent and ThemeToggle; components that
   * render in server components (Badge, Card, Input, Logo) cannot read it.
   * Keep the object stable (module constant or `useMemo`) to avoid re-rendering consumers.
   */
  defaults: ComponentDefaults;
}

/** Changes component defaults for a subtree without wrapping every component. */
export function StylesProvider({ children, defaults }: StylesProviderProps) {
  const inherited = useContext(DefaultsContext);
  const merged = useMemo(() => {
    const result: ComponentDefaults = { ...inherited };
    for (const [name, props] of Object.entries(defaults)) {
      result[name] = { ...inherited[name], ...props };
    }
    return result;
  }, [inherited, defaults]);
  return <DefaultsContext.Provider value={merged}>{children}</DefaultsContext.Provider>;
}

/** Fills in provider defaults for props the caller left undefined. */
export function useDefaults<Props extends object>(name: string, props: Props): Props {
  const defaults = useContext(DefaultsContext)[name];
  if (!defaults) return props;
  const merged: Record<string, unknown> = { ...defaults };
  for (const [key, value] of Object.entries(props)) {
    if (value !== undefined) merged[key] = value;
  }
  return merged as Props;
}
