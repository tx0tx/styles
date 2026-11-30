import { type ComponentType, type LazyExoticComponent, lazy } from "react";

const cache = new Map<string, unknown>();

/** A lazy component for one named export, created once per module key and export name. */
export function lazyExport<P extends object>(
  key: string,
  load: () => Promise<Record<string, unknown>>,
  name: string,
  missing: ComponentType<P>,
): LazyExoticComponent<ComponentType<P>> {
  const id = `${key}#${name}`;
  const cached = cache.get(id);
  if (cached) return cached as LazyExoticComponent<ComponentType<P>>;
  const component = lazy(() =>
    load().then((module) => {
      const value = module[name];
      // forwardRef and memo components are objects that carry `$$typeof`, not functions.
      const isComponent =
        typeof value === "function" ||
        (typeof value === "object" && value !== null && "$$typeof" in value);
      return { default: isComponent ? (value as ComponentType<P>) : missing };
    }),
  );
  cache.set(id, component);
  return component;
}
