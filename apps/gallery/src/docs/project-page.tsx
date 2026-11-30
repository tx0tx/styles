import { Tab, Tabs, TabsList, TabsPanel } from "@jplimack/styles";
import {
  iconsSection,
  nextLayoutSection,
  perComponentCssSection,
  serverClientSection,
  shadcnSection,
  stylesheetSections,
  viteSection,
} from "@mcp-src/guide.ts";
import { PageHeader, Section } from "../ui.tsx";
import { Blocks, GuideSectionView } from "./guide-view.tsx";

const SETUPS = [
  { value: "tw4", label: "Tailwind 4", section: stylesheetSections["4"] },
  { value: "tw3", label: "Tailwind 3", section: stylesheetSections["3"] },
  { value: "none", label: "No Tailwind", section: stylesheetSections.none },
] as const;

export function ProjectPage() {
  return (
    <article>
      <PageHeader
        eyebrow="Docs"
        title="Using it in a project"
        lead="Pick your setup to see the exact files to create or edit. These snippets match the fixture apps that CI builds."
      />
      <Section title="Choose your setup" id="chooser">
        <Tabs defaultValue="tw4">
          <TabsList aria-label="Project setup">
            {SETUPS.map((setup) => (
              <Tab key={setup.value} value={setup.value}>
                {setup.label}
              </Tab>
            ))}
            <Tab value="shadcn">Existing shadcn app</Tab>
          </TabsList>
          {SETUPS.map((setup) => (
            <TabsPanel key={setup.value} value={setup.value}>
              <GuideSectionView section={setup.section} level={3} />
            </TabsPanel>
          ))}
          <TabsPanel value="shadcn">
            <GuideSectionView section={shadcnSection} level={3} />
          </TabsPanel>
        </Tabs>
      </Section>
      <Section title="Next.js App Router" id="next">
        <Blocks blocks={nextLayoutSection.blocks} />
      </Section>
      <GuideSectionView section={viteSection} />
      <GuideSectionView section={perComponentCssSection} />
      <GuideSectionView section={serverClientSection} />
      <GuideSectionView section={iconsSection} />
    </article>
  );
}
