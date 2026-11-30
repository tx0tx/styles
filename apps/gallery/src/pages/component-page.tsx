import * as Library from "@jplimack/styles";
import {
  Badge,
  type ComponentDoc,
  DoDont,
  Input,
  type PartDoc,
  type PropDoc,
  Select,
  Tab,
  Tabs,
  TabsList,
  TabsPanel,
} from "@jplimack/styles";
import {
  type ComponentType,
  createElement,
  type LazyExoticComponent,
  Suspense,
  useState,
} from "react";
import { lazyExport } from "../lazy-export.ts";
import { href } from "../router.ts";
import { CodeBlock, ErrorBoundary, PageHeader, Section } from "../ui.tsx";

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

function formatJsx(
  name: string,
  values: Record<string, unknown>,
  children: string | undefined,
): string {
  const attributes = Object.entries(values)
    .filter(([, value]) => value !== undefined && value !== "" && value !== false)
    .map(([key, value]) => {
      if (value === true) return key;
      if (typeof value !== "string") return `${key}={${String(value)}}`;
      // A quote or newline cannot sit inside a JSX string attribute.
      return /["\n]/.test(value) ? `${key}={${JSON.stringify(value)}}` : `${key}="${value}"`;
    });
  const open = [name, ...attributes].join(" ");
  return children ? `<${open}>${children}</${name}>` : `<${open} />`;
}

function Playground({ component }: { component: ComponentDoc }) {
  const root = component.partDocs[0];
  const controls = (root?.props ?? []).flatMap((prop) => {
    const control = controlFor(prop);
    return control ? [{ prop, control }] : [];
  });
  const [values, setValues] = useState<Record<string, unknown>>({});
  const set = (name: string, value: unknown) =>
    setValues((current) => ({ ...current, [name]: value }));

  const Root = (Library as unknown as Record<string, ComponentType<Record<string, unknown>>>)[
    component.name
  ];
  if (!Root || !component.playground) return null;
  const changed = Object.fromEntries(
    controls.flatMap(({ prop }) => {
      const value = values[prop.name];
      return value === undefined || value === parseDefault(prop) ? [] : [[prop.name, value]];
    }),
  );
  const children = component.playground.children;

  return (
    <div className="g-playground">
      <div className="g-preview">
        <ErrorBoundary key={JSON.stringify(changed)}>
          {createElement(Root, { ...component.playground.props, ...changed }, children)}
        </ErrorBoundary>
      </div>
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
      <CodeBlock code={formatJsx(component.name, changed, children)} label="JSX" />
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
}: {
  component: ComponentDoc;
  previewWidth: string;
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
          <Playground key={component.slug} component={component} />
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
                  <div className="g-preview" style={{ maxWidth: previewWidth }}>
                    <ErrorBoundary>
                      <Suspense fallback={<p className="g-meta">Loading example…</p>}>
                        <Example />
                      </Suspense>
                    </ErrorBoundary>
                  </div>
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
