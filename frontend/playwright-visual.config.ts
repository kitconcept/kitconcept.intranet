import { defineConfig, devices } from '@playwright/test';

/**
 * Visual regression tests, in two projects:
 *
 * - `pages`: the intranet's example content (`acceptance/visual/pages`), on a
 *   backend with that content (`kitconcept.intranet.testing.A11Y_TESTING`).
 *   The baselines live in the kitconcept/kitconcept-intranet-visual-regression
 *   repository, checked out into `playwright/__screenshots__`. They are only
 *   ever made in CI (the "Update VRT Screenshots" workflow), so local runs
 *   allow for small rendering differences. CI compares them nightly (the
 *   "Visual Regression Tests" workflow).
 *
 * - `wiki`: the wiki's native blocks and tables (`acceptance/visual/*.visual.ts`),
 *   for checking that an upgrade (e.g. of Plone Aurora / @plone/plate) doesn't
 *   change how content looks. Not run in CI: take the baseline before the
 *   upgrade, then compare after it, on the same machine. Its baseline is kept
 *   local (gitignored).
 *
 *     make visual-baseline   # before the upgrade
 *     make visual-compare    # after the upgrade
 */
const isCI = !!process.env.CI || !!process.env.GITHUB_ACTIONS;
const frontendURL = process.env.FRONTEND_URL || 'http://localhost:3000';

export default defineConfig({
  testDir: 'acceptance/visual',
  outputDir: 'playwright/visual-results',
  // Disable parallel tests to avoid conflicts creating/deleting content
  workers: 1,
  forbidOnly: isCI,
  timeout: 30_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright/visual-report', open: 'never' }],
  ],
  use: {
    baseURL: frontendURL,
    browserName: 'chromium',
    viewport: { width: 1440, height: 1000 },
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'pages',
      testDir: 'acceptance/visual/pages',
      testMatch: ['**/*.test.ts'],
      timeout: 60_000,
      retries: isCI ? 1 : 0,
      expect: {
        timeout: 10_000,
        toHaveScreenshot: {
          animations: 'disabled',
          caret: 'hide',
          // Never commit screenshots made outside CI; locally, allow for font
          // rendering differences between platforms. In CI, allow a few
          // pixels for anti-aliasing noise, which can differ between runs of
          // the same page; any real visual change differs by far more.
          ...(isCI ? { maxDiffPixels: 10 } : { maxDiffPixelRatio: 0.05 }),
        },
      },
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 1000 },
      },
      // The layout of the baseline repository.
      snapshotPathTemplate:
        'playwright/__screenshots__/{testFilePath}/{arg}{ext}',
    },
    {
      name: 'wiki',
      testMatch: ['*.visual.ts'],
      retries: 0,
      expect: {
        timeout: 10_000,
        toHaveScreenshot: {
          animations: 'disabled',
          caret: 'hide',
          scale: 'css',
          // Per-pixel colour tolerance (default 0.2). Light lines such as the
          // table cell borders (#dfe1e6 on white) are below the default, so a
          // missing border would pass unnoticed.
          threshold: 0.05,
        },
      },
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 1000 },
      },
      snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
    },
  ],
});
