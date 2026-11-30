import type { Manifest } from "@tx0tx/styles";
import { describe, expect, it } from "vitest";
import { toManifestIndex } from "./manifest-index.ts";

const fixture: Manifest = {
  package: "@tx0tx/styles",
  components: [
    {
      slug: "button",
      name: "Button",
      category: "actions",
      description: "Triggers an action.",
      a11y: ["Is a native button."],
      import: 'import { Button } from "@tx0tx/styles";',
      css: "@tx0tx/styles/components/button.css",
      stylesheet: "@tx0tx/styles/styles.css",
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
      import: 'import { Dialog } from "@tx0tx/styles";',
      css: "@tx0tx/styles/components/dialog.css",
      stylesheet: "@tx0tx/styles/styles.css",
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
      package: "@tx0tx/styles",
      components: [
        { slug: "button", name: "Button", category: "actions", description: "Triggers an action." },
        { slug: "dialog", name: "Dialog", category: "overlays", description: "A modal window." },
      ],
      recipes: [{ slug: "settings", title: "Settings", description: "A settings page." }],
    });
  });

  it("returns an empty index for an empty manifest", () => {
    expect(toManifestIndex({ package: "@tx0tx/styles", components: [], recipes: [] })).toEqual({
      package: "@tx0tx/styles",
      components: [],
      recipes: [],
    });
  });
});
