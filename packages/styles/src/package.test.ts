import { describe, expect, it } from "vitest";
import pkg from "../package.json" with { type: "json" };

describe("package.json", () => {
  it("declares lucide-react as an optional peer with a pinned dev copy", () => {
    expect(pkg.peerDependencies["lucide-react"]).toBe(">=0.400.0");
    expect(pkg.peerDependenciesMeta["lucide-react"].optional).toBe(true);
    expect(pkg.devDependencies["lucide-react"]).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
