import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import type { RunOptions, SerialFrameSelector } from 'axe-core';

type AccessibilityCheckOptions = {
  include?: SerialFrameSelector[];
  exclude?: SerialFrameSelector[];
  axeOptions?: RunOptions;
  disabledRules?: string[];
  // Leave the content of iframes out of the scan. Embedded third-party pages
  // (maps, other sites) are not ours to fix. The iframe element itself is
  // still checked (for example, that it has a title).
  skipIframeContent?: boolean;
};

export async function expectNoAccessibilityViolations(
  page: Page,
  options: AccessibilityCheckOptions = {},
) {
  const builder = new AxeBuilder({ page });

  for (const selector of options.include ?? []) {
    builder.include(selector);
  }

  for (const selector of options.exclude ?? []) {
    builder.exclude(selector);
  }

  if (options.axeOptions) {
    builder.options(options.axeOptions);
  }

  if (options.skipIframeContent) {
    // Set before `disableRules`: `options()` replaces the rules.
    // axe's `iframes: false` is only honoured by a single `axe.run` in the
    // page, which is what legacy mode does.
    builder.options({ ...options.axeOptions, iframes: false });
    builder.setLegacyMode(true);
  }

  if (options.disabledRules?.length) {
    builder.disableRules(options.disabledRules);
  }

  const { violations } = await builder.analyze();

  const violationSummary = violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    description: violation.description,
    help: violation.help,
    nodes: violation.nodes.map((node) => ({
      target: node.target,
      failureSummary: node.failureSummary,
    })),
  }));

  expect(violationSummary).toEqual([]);
}
