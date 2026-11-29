import axe from "axe-core";

/**
 * Runs axe on a rendered container and returns readable violations.
 * Colour contrast is checked against the tokens instead (jsdom has no layout),
 * and `region` does not apply to isolated fragments.
 */
export async function axeViolations(container: Element): Promise<string[]> {
  const results = await axe.run(container, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return results.violations.map(
    (violation) =>
      `${violation.id}: ${violation.help} (${violation.nodes.map((node) => node.html).join(" | ")})`,
  );
}
