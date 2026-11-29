import type { GuideBlock, GuideSection, GuideSource } from "@mcp-src/guide.ts";
import { Fragment, type ReactNode } from "react";
import { CodeBlock } from "../ui.tsx";

/** Renders `code` spans written with backticks. */
export function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, index) =>
        // Odd-numbered parts sit between backticks.
        index % 2 === 1 ? <code key={index}>{part}</code> : <Fragment key={index}>{part}</Fragment>,
      )}
    </>
  );
}

export function Prose({ children }: { children: string }) {
  return (
    <p>
      <Inline text={children} />
    </p>
  );
}

export function Blocks({ blocks }: { blocks: GuideBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        const key = index;
        if (block.kind === "prose") return <Prose key={key}>{block.text}</Prose>;
        if (block.kind === "list") {
          return (
            <ul key={key} className="g-list">
              {block.items.map((item) => (
                <li key={item}>
                  <Inline text={item} />
                </li>
              ))}
            </ul>
          );
        }
        return <CodeBlock key={key} code={block.code} label={block.filename ?? block.language} />;
      })}
    </>
  );
}

export function Sources({ sources }: { sources?: GuideSource[] | undefined }) {
  if (!sources || sources.length === 0) return null;
  return (
    <p className="g-meta">
      Checked against:{" "}
      {sources.map((source, index) => (
        <Fragment key={source.url}>
          {index > 0 ? ", " : null}
          <a href={source.url} rel="noreferrer" target="_blank">
            {source.label}
          </a>
        </Fragment>
      ))}
    </p>
  );
}

/** A guide section as a headed region. `level` 3 nests it under another section. */
export function GuideSectionView({ section, level = 2 }: { section: GuideSection; level?: 2 | 3 }) {
  const Heading = `h${level}` as const;
  const id = `guide-${section.id}`;
  return (
    <section className={level === 2 ? "g-section" : "g-subsection"} aria-labelledby={id}>
      <Heading id={id}>{section.title}</Heading>
      <Blocks blocks={section.blocks} />
      <Sources sources={section.sources} />
    </section>
  );
}

export function Aside({ children }: { children: ReactNode }) {
  return <p className="g-notice">{children}</p>;
}
