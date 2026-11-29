import { Tab, Tabs, TabsList, TabsPanel } from "@jplimack/styles";
import { CodeBlock, ErrorBoundary, PageHeader, Section } from "../ui.tsx";
import { EXAMPLES } from "./examples.ts";

export function ExamplesPage() {
  return (
    <article>
      <PageHeader
        eyebrow="Docs"
        title="Examples"
        lead="Realistic compositions built only from library components. Each one is a real file in this repository that is type-checked and tested for accessibility, so you can copy it as written."
      />
      {EXAMPLES.map((example) => {
        const id = example.file.replace(".tsx", "");
        return (
          <Section key={example.file} title={example.title} id={id}>
            <p>{example.description}</p>
            <Tabs defaultValue="preview">
              <TabsList aria-label={`${example.title} view`}>
                <Tab value="preview">Preview</Tab>
                <Tab value="code">Code</Tab>
              </TabsList>
              <TabsPanel value="preview">
                <div className="g-example-live">
                  <ErrorBoundary>
                    <example.Component />
                  </ErrorBoundary>
                </div>
              </TabsPanel>
              <TabsPanel value="code">
                <CodeBlock code={example.source} label={example.file} />
              </TabsPanel>
            </Tabs>
          </Section>
        );
      })}
    </article>
  );
}
