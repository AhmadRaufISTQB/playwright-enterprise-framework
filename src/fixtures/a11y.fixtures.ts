import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

export interface A11yFixtures {
  /** Scans the current page against WCAG 2.1 AA and fails on any violation. */
  expectNoA11yViolations: (opts?: { exclude?: string[] }) => Promise<void>;
}

export const a11yTest = base.extend<A11yFixtures>({
  expectNoA11yViolations: async ({ page }, use, testInfo) => {
    await use(async (opts = {}) => {
      let builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']);
      for (const selector of opts.exclude ?? []) builder = builder.exclude(selector);
      const results = await builder.analyze();

      await testInfo.attach('accessibility-scan.json', {
        body: JSON.stringify(results.violations, null, 2),
        contentType: 'application/json',
      });

      const summary = results.violations.map(
        (v) => `${v.impact ?? 'unknown'}: ${v.id} (${v.nodes.length} element(s)) ${v.helpUrl}`,
      );
      expect(summary, `Accessibility violations on ${page.url()}`).toEqual([]);
    });
  },
});
