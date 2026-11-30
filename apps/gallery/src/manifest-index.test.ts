import type { Manifest } from "@jplimack/styles";
import { describe, expect, it } from "vitest";
import { toManifestIndex } from "./manifest-index.ts";

const fixture: Manifest = {
  package: "@jplimack/styles",
  components: [
    {
      slug: "button",
      name: "Button",
      category: "actions",
      description: "Triggers an action.",
      a11y: ["Is a native button."],
      import: 'import { Button } from "@jplimack/styles";',
      css: "@jplimack/styles/components/button.css",
      stylesheet: "@jplimack/styles/styles.css",
      partDocs: [{ name: "Button", props: [] }],
      examples: [{ name: "Solid", title: "Solid", code: "<Button />" }],
      playground: { children: "Save" },
    },
    {
      slug: "dialog",
      name: "Dialog",
      category: "overlays",
      description: "A modal window.",
      a11y: ["Traps focus."],
      import: 'import { Dialog } from "@jplimack/styles";',
      css: "@jplimack/styles/components/dialog.css",
      stylesheet: "@jplimack/styles/styles.css",
      partDocs: [{ name: "Dialog", props: [] }],
      examples: [{ name: "Confirm", title: "Confirm", code: "<Dialog />" }],
      playground: {},
    },
  ],
  recipes: [
    {
      slug: "settings",
      title: "Settings",
      description: "A settings page.",
      components: ["Button"],
      code: "export function Settings() {}",
    },
  ],
};

describe("toManifestIndex", () => {
  it("keeps only the fields the shell needs", () => {
    expect(toManifestIndex(fixture)).toEqual({
      package: "@jplimack/styles",
      components: [
        { slug: "button", name: "Button", category: "actions", description: "Triggers an action." },
        { slug: "dialog", name: "Dialog", category: "overlays", description: "A modal window." },
      ],
      recipes: [{ slug: "settings", title: "Settings", description: "A settings page." }],
    });
  });

  it("returns an empty index for an empty manifest", () => {
    expect(toManifestIndex({ package: "@jplimack/styles", components: [], recipes: [] })).toEqual({
      package: "@jplimack/styles",
      components: [],
      recipes: [],
    });
  });
});
