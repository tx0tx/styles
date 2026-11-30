import * as Library from "@jplimack/styles";
import {
  Badge,
  type ComponentDoc,
  DirectionProvider,
  DoDont,
  Input,
  type PartDoc,
  type PropDoc,
  Select,
  Tab,
  Tabs,
  TabsList,
  TabsPanel,
  type TextDirection,
} from "@jplimack/styles";
import type { EntryPoint } from "@styles-src/internal/define.ts";
import {
  type ComponentType,
  createElement,
  type LazyExoticComponent,
  type ReactNode,
  Suspense,
  useState,
} from "react";
import { lazyExport } from "../lazy-export.ts";
import { href } from "../router.ts";
import { CodeBlock, ErrorBoundary, PageHeader, Section } from "../ui.tsx";
import { composeSnippet, formatJsx } from "./playground-code.ts";

const exampleLoaders = import.meta.glob<Record<string, unknown>>(
  "../../../../packages/styles/src/components/*/*.examples.tsx",
);

function ExampleMissing() {
  return <p>Example not found.</p>;
}

function findExample(
  slug: string,
  name: string,
): ComponentType | LazyExoticComponent<ComponentType> {
  const entry = Object.entries(exampleLoaders).find(([path]) =>
    path.endsWith(`/${slug}/${slug}.examples.tsx`),
  );
  return entry ? lazyExport(entry[0], entry[1], name, ExampleMissing) : ExampleMissing;
}

const playgroundLoaders = import.meta.glob<Record<string, unknown>>(
  "../../../../packages/styles/src/components/*/*.playground.tsx",
);

function PlaygroundMissing() {
  return <p>Playground not found.</p>;
}

function composedPlayground(
  slug: string,
):
  | ComponentType<Record<string, unknown>>
  | LazyExoticComponent<ComponentType<Record<string, unknown>>> {
  const entry = Object.entries(playgroundLoaders).find(([path]) =>
    path.endsWith(`/${slug}/${slug}.playground.tsx`),
  );
  return entry
    ? lazyExport<Record<string, unknown>>(entry[0], entry[1], "Playground", PlaygroundMissing)
    : PlaygroundMissing;
}

/** Each entry point loads on demand, so chart libraries stay out of the gallery's first load. */
const ENTRY_LOADERS: Record<"main" | EntryPoint, () => Promise<Record<string, unknown>>> = {
  // The main entry is already loaded through the static `Library` import.
  main: () => Promise.resolve({ ...Library }),
  charts: () => import("@jplimack/styles/charts").then((module) => ({ ...module })),
  "charts/financial": () =>
    import("@jplimack/styles/charts/financial").then((module) => ({ ...module })),
};

function NoRoot() {
  return null;
}

type Control =
  | { kind: "select"; options: string[] }
  | { kind: "boolean" }
  | { kind: "string" }
  | { kind: "number" };

/** A control exists for prop types that have an obvious editor. */
function controlFor(prop: PropDoc): Control | undefined {
  const type = prop.type.trim();
  if (type === "boolean") return { kind: "boolean" };
  if (type === "string") return { kind: "string" };
  if (type === "number") return { kind: "number" };
  const members = type.split("|").map((member) => member.trim());
  if (members.every((member) => /^"[^"]*"$/.test(member))) {
    return { kind: "select", options: members.map((member) => member.slice(1, -1)) };
  }
  return undefined;
}

function parseDefault(prop: PropDoc): unknown {
  if (prop.default === undefined) return undefined;
  if (prop.default === "true") return true;
  if (prop.default === "false") return false;
  const quoted = /^"(.*)"$/.exec(prop.default);
  if (quoted) return quoted[1];
  const numeric = Number(prop.default);
  return Number.isNaN(numeric) ? undefined : numeric;
}

function Playground({
  component,
  direction,
}: {
  component: ComponentDoc;
  direction: TextDirection;
}) {
  const root = component.partDocs[0];
  const controls = (root?.props ?? []).flatMap((prop) => {
    const control = controlFor(prop);
    return control ? [{ prop, control }] : [];
  });
  const [values, setValues] = useState<Record<string, unknown>>({});
  const set = (name: string, value: unknown) =>
    setValues((current) => ({ ...current, [name]: value }));

  if (!component.playground) return null;
  const initial = component.playground.props ?? {};
  const changed = Object.fromEntries(
    controls.flatMap(({ prop }) => {
      const value = values[prop.name];
      return value === undefined || value === parseDefault(prop) ? [] : [[prop.name, value]];
    }),
  );
  const children = component.playground.children;
  let preview: ReactNode;
  let code: string;
  if (component.playgroundJsx) {
    const Composed = composedPlayground(component.slug);
    preview = (
      <Suspense fallback={<p className="g-meta">Loading playground…</p>}>
        <Composed {...initial} {...changed} />
      </Suspense>
    );
    code = composeSnippet(component.playgroundJsx, { ...initial, ...changed });
  } else {
    const entry = component.entry ?? "main";
    const Root = lazyExport<Record<string, unknown>>(
      entry,
      ENTRY_LOADERS[entry],
      component.name,
      NoRoot,
    );
    preview = (
      <Suspense fallback={<p className="g-meta">Loading playground…</p>}>
        {createElement(Root, { ...initial, ...changed }, children)}
      </Suspense>
    );
    code = formatJsx(component.name, changed, children);
  }

  return (
    <div className="g-playground">
      <DirectionProvider direction={direction}>
        <div className="g-preview" dir={direction}>
          <ErrorBoundary key={JSON.stringify(changed)}>{preview}</ErrorBoundary>
        </div>
      </DirectionProvider>
      <form className="g-controls" onSubmit={(event) => event.preventDefault()}>
        {controls.map(({ prop, control }) => {
          const id = `playground-${component.slug}-${prop.name}`;
          const value = values[prop.name] ?? parseDefault(prop);
          return (
            <div key={prop.name} className="g-control">
              <label htmlFor={id}>{prop.name}</label>
              {control.kind === "select" ? (
                <Select
                  id={id}
                  size="sm"
                  items={control.options.map((option) => ({ value: option, label: option }))}
                  value={typeof value === "string" ? value : null}
                  onValueChange={(next) => set(prop.name, next ?? undefined)}
                  placeholder="default"
                />
              ) : control.kind === "boolean" ? (
                <input
                  id={id}
                  type="checkbox"
                  checked={value === true}
                  onChange={(event) => set(prop.name, event.target.checked)}
                />
              ) : (
                <Input
                  id={id}
                  size="sm"
                  type={control.kind === "number" ? "number" : "text"}
                  value={value === undefined ? "" : String(value)}
                  onChange={(event) =>
                    set(
                      prop.name,
                      event.target.value === ""
                        ? undefined
                        : control.kind === "number"
                          ? Number(event.target.value)
                          : event.target.value,
                    )
                  }
                />
              )}
            </div>
          );
        })}
      </form>
      <CodeBlock code={code} label="JSX" />
    </div>
  );
}

function PropsTable({ part }: { part: PartDoc }) {
  return (
    <div className="g-table-wrap">
      <table className="g-table">
        <caption>
          <code>{part.name}</code>
          {part.element ? (
            <span>
              {" "}
              also accepts every <code>&lt;{part.element}&gt;</code> attribute
            </span>
          ) : null}
        </caption>
        {part.props.length > 0 ? (
          <>
            <thead>
              <tr>
                <th scope="col">Prop</th>
                <th scope="col">Type</th>
                <th scope="col">Default</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              {part.props.map((prop) => (
                <tr key={prop.name}>
                  <th scope="row">
                    <code>{prop.name}</code>
                    {prop.required ? (
                      <Badge size="sm" tone="accent">
                        required
                      </Badge>
                    ) : null}
                  </th>
                  <td>
                    <code>{prop.type}</code>
                  </td>
                  <td>{prop.default ? <code>{prop.default}</code> : "–"}</td>
                  <td>{prop.description}</td>
                </tr>
              ))}
            </tbody>
          </>
        ) : null}
      </table>
    </div>
  );
}

export function ComponentPage({
  component,
  previewWidth,
  direction = "ltr",
}: {
  component: ComponentDoc;
  previewWidth: string;
  direction?: TextDirection;
}) {
  return (
    <article>
      <PageHeader
        eyebrow={component.category.replace("-", " ")}
        title={component.name}
        lead={component.description}
      />
      <CodeBlock code={component.import} label="Import" />

      {component.playground ? (
        <Section title="Playground" id="playground">
          <Playground key={component.slug} component={component} direction={direction} />
        </Section>
      ) : null}

      <Section title="Examples" id="examples">
        {component.examples.map((example) => {
          const Example = findExample(component.slug, example.name);
          return (
            <div key={example.name} className="g-example">
              <h3>{example.title}</h3>
              <Tabs defaultValue="preview" variant="pills">
                <TabsList aria-label={`${example.title} example`}>
                  <Tab value="preview">Preview</Tab>
                  <Tab value="code">Code</Tab>
                </TabsList>
                <TabsPanel value="preview" keepMounted>
                  <DirectionProvider direction={direction}>
                    <div className="g-preview" dir={direction} style={{ maxWidth: previewWidth }}>
                      <ErrorBoundary>
                        <Suspense fallback={<p className="g-meta">Loading example…</p>}>
                          <Example />
                        </Suspense>
                      </ErrorBoundary>
                    </div>
                  </DirectionProvider>
                </TabsPanel>
                <TabsPanel value="code">
                  <CodeBlock code={example.code} label="TSX" />
                </TabsPanel>
              </Tabs>
            </div>
          );
        })}
      </Section>

      <Section title="Props" id="props">
        {component.partDocs.map((part) => (
          <PropsTable key={part.name} part={part} />
        ))}
      </Section>

      <Section title="Accessibility" id="accessibility">
        <ul className="g-list">
          {component.a11y.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </Section>

      {component.usage ? (
        <Section title="Usage" id="usage">
          <div className="g-grid-2">
            {component.usage.do?.map((item) => (
              <DoDont key={item} kind="do">
                {item}
              </DoDont>
            ))}
            {component.usage.dont?.map((item) => (
              <DoDont key={item} kind="dont">
                {item}
              </DoDont>
            ))}
          </div>
        </Section>
      ) : null}

      {component.cssVars ? (
        <Section title="CSS variables" id="css-variables">
          <div className="g-table-wrap">
            <table className="g-table">
              <thead>
                <tr>
                  <th scope="col">Variable</th>
                  <th scope="col">Purpose</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(component.cssVars).map(([name, purpose]) => (
                  <tr key={name}>
                    <th scope="row">
                      <code>{name}</code>
                    </th>
                    <td>{purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      ) : null}

      {component.related?.length ? (
        <Section title="Related" id="related">
          <p className="g-inline-links">
            {component.related.map((name) => (
              <a
                key={name}
                href={href(`/components/${name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase()}`)}
              >
                {name}
              </a>
            ))}
          </p>
        </Section>
      ) : null}
    </article>
  );
}
