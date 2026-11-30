import {
  cssVariablesSection,
  type GuideBlock,
  type GuideSection,
  iconsSection,
  installSection,
  nextLayoutSection,
  rulesSection,
  shadcnSection,
  stylesheetSections,
  type TailwindSetup,
} from "./guide.ts";

function renderBlock(block: GuideBlock): string {
  if (block.kind === "prose") return block.text;
  if (block.kind === "list") return block.items.map((item) => `- ${item}`).join("\n");
  const fence = `\`\`\`${block.language}\n${block.code}\n\`\`\``;
  return block.filename ? `**${block.filename}**\n\n${fence}` : fence;
}

/** Renders a section as markdown. A step number is added to the heading when given. */
export function renderSection(section: GuideSection, step?: number): string {
  const heading = `## ${step === undefined ? "" : `${step}. `}${section.title}`;
  return [heading, ...section.blocks.map(renderBlock)].join("\n\n");
}

export function setupGuide(tailwind: TailwindSetup, shadcn: boolean): string {
  const steps = [
    installSection,
    stylesheetSections[tailwind],
    ...(shadcn ? [shadcnSection] : []),
    nextLayoutSection,
    cssVariablesSection,
  ];
  // The shadcn bridge is an aside to the stylesheet step, so it carries no number.
  let step = 0;
  const rendered = steps.map((section) =>
    section === shadcnSection ? renderSection(section) : renderSection(section, ++step),
  );
  return [
    "# Set up @jplimack/styles",
    ...rendered,
    renderSection(iconsSection),
    renderSection(rulesSection),
  ].join("\n\n");
}
