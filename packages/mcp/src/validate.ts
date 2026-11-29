import type { Manifest, PartDoc } from "@jplimack/styles";

interface UsageIssue {
  component: string;
  message: string;
}

interface Attribute {
  name: string;
  /** The value when it is a plain string literal; `undefined` for expressions and bare attributes. */
  literal: string | undefined;
}

interface OpeningTag {
  attributes: Attribute[];
  hasSpread: boolean;
}

const TAG_START = /<([A-Z][A-Za-z0-9]*)(?=[\s/>])/g;
const ATTRIBUTE_NAME = /[a-zA-Z_:][\w:.-]*/y;
const QUOTES = new Set(['"', "'", "`"]);
const UNIVERSAL_ATTRIBUTES =
  /^(key|ref|className|style|id|children|role|tabIndex|title|hidden|slot|lang|dir)$|^(aria-|data-|on[A-Z])/;

/** Index just past the string that opens at `start`, or -1 when it never closes. */
function skipString(code: string, start: number): number {
  const quote = code[start];
  for (let index = start + 1; index < code.length; index++) {
    if (code[index] === "\\") index++;
    else if (code[index] === quote) return index + 1;
  }
  return -1;
}

/** Index just past the `}` matching the `{` at `start`, or -1 when it never closes. */
function skipBraces(code: string, start: number): number {
  let depth = 0;
  for (let index = start; index < code.length; index++) {
    const char = code[index] ?? "";
    if (QUOTES.has(char)) {
      index = skipString(code, index) - 1;
      if (index < 0) return -1;
    } else if (char === "{") depth++;
    else if (char === "}" && --depth === 0) return index + 1;
  }
  return -1;
}

/** Reads the attributes of an opening tag from just after its name. `undefined` when it cannot be read. */
function readOpeningTag(code: string, start: number): OpeningTag | undefined {
  const tag: OpeningTag = { attributes: [], hasSpread: false };
  let index = start;
  while (index < code.length) {
    const char = code[index] ?? "";
    if (/\s/.test(char)) {
      index++;
    } else if (char === ">" || (char === "/" && code[index + 1] === ">")) {
      return tag;
    } else if (char === "{") {
      tag.hasSpread = true;
      index = skipBraces(code, index);
      if (index < 0) return undefined;
    } else {
      ATTRIBUTE_NAME.lastIndex = index;
      const name = ATTRIBUTE_NAME.exec(code)?.[0];
      if (!name) return undefined;
      index += name.length;
      let literal: string | undefined;
      if (code[index] === "=") {
        const valueStart = index + 1;
        const opener = code[valueStart];
        if (opener === '"' || opener === "'") index = skipString(code, valueStart);
        else if (opener === "{") index = skipBraces(code, valueStart);
        else return undefined;
        if (index < 0) return undefined;
        if (opener !== "{") literal = code.slice(valueStart + 1, index - 1);
      }
      tag.attributes.push({ name, literal });
    }
  }
  return undefined;
}

function literalOptions(type: string): string[] | undefined {
  const members = type.split("|").map((member) => member.trim());
  return members.every((member) => /^"[^"]*"$/.test(member))
    ? members.map((member) => member.slice(1, -1))
    : undefined;
}

function checkTag(part: PartDoc, tag: OpeningTag): string[] {
  const messages: string[] = [];
  const seen = new Set<string>();
  for (const { name, literal } of tag.attributes) {
    seen.add(name);
    const prop = part.props.find((candidate) => candidate.name === name);
    if (!prop) {
      // A part that wraps a native element accepts that element's attributes, which are not listed here.
      if (!part.element && !UNIVERSAL_ATTRIBUTES.test(name)) {
        messages.push(
          `unknown prop \`${name}\`. Known props: ${part.props.map((p) => p.name).join(", ") || "none"}.`,
        );
      }
      continue;
    }
    const options = literalOptions(prop.type);
    if (options && literal !== undefined && !options.includes(literal)) {
      messages.push(
        `\`${name}="${literal}"\` is not valid. Use one of: ${options.map((o) => `"${o}"`).join(", ")}.`,
      );
    }
  }
  if (!tag.hasSpread) {
    for (const prop of part.props) {
      if (prop.required && prop.name !== "children" && !seen.has(prop.name)) {
        messages.push(`missing required prop \`${prop.name}\` (${prop.type}).`);
      }
    }
  }
  return messages;
}

/**
 * Checks JSX that uses library components: unknown props, invalid values for
 * enumerated props and missing required props. It scans opening tags rather
 * than parsing the file, so it reports what it can prove, stays silent about
 * dynamic values, and names any tag it could not read in `unparsed`.
 */
export function validateUsage(
  manifest: Manifest,
  code: string,
): { checked: string[]; unparsed: string[]; issues: UsageIssue[] } {
  const parts = new Map<string, PartDoc>();
  for (const component of manifest.components) {
    for (const part of component.partDocs) parts.set(part.name, part);
  }
  const checked = new Set<string>();
  const unparsed = new Set<string>();
  const issues: UsageIssue[] = [];
  for (const match of code.matchAll(TAG_START)) {
    const name = match[1] ?? "";
    const part = parts.get(name);
    if (!part) continue;
    const tag = readOpeningTag(code, match.index + match[0].length);
    if (!tag) {
      unparsed.add(name);
      continue;
    }
    checked.add(name);
    for (const message of checkTag(part, tag)) issues.push({ component: name, message });
  }
  return { checked: [...checked], unparsed: [...unparsed], issues };
}
