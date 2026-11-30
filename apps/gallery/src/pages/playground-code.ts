/** JSX attribute text for each set value, in the order given. */
export function formatAttributes(values: Record<string, unknown>): string[] {
  return Object.entries(values).flatMap(([key, value]) => {
    if (value === undefined || value === "") return [];
    if (value === true) return [key];
    if (typeof value === "string")
      // A quote or newline cannot sit inside a JSX string attribute.
      return [/["\n]/.test(value) ? `${key}={${JSON.stringify(value)}}` : `${key}="${value}"`];
    return [`${key}={${JSON.stringify(value)}}`];
  });
}

/** The bare root with its changed props; `false` is dropped, as the root's default. */
export function formatJsx(
  name: string,
  values: Record<string, unknown>,
  children: string | undefined,
): string {
  const kept = Object.fromEntries(Object.entries(values).filter(([, value]) => value !== false));
  const open = [name, ...formatAttributes(kept)].join(" ");
  return children ? `<${open}>${children}</${name}>` : `<${open} />`;
}

/** A playground file's JSX with its `{...props}` spread replaced by the current attributes. */
export function composeSnippet(template: string, values: Record<string, unknown>): string {
  const attributes = formatAttributes(values);
  return template.replace(" {...props}", attributes.length > 0 ? ` ${attributes.join(" ")}` : "");
}
