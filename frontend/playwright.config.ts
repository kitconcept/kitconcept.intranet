import { defineConfig, devices } from '@playwright/test';

// VLT's Playwright suite, checked out by mrs-developer at the tag pinned in
// mrs.developer.json.
const VLT_TESTS = 'packages/volto-light-theme/frontend/acceptance/tests';

// VLT tests that fail on intranet because the test is VLT-specific, not because
// intranet is broken. Each one is to be fixed in VLT (or moved out of its shared
// tests); remove the entry once the fixed VLT version is pinned. Until then, the
// intranet Cypress copy of each test keeps covering it.
const VLT_SKIPPED = [
  // Uses News Item's `image` field; intranet's News Item has `preview_image_link`.
  'As editor I am able to see the preview of uploading image',
  // The login form helper uses `#login`/`#password`; intranet's form has no ids.
  'Login Tests as a registered user I can log in',
  'Logout Tests as a registered user I can log out',
  // Asserts VLT's active navigation item in the mobile menu.
  'Navigation menu menu hamburger',
  // VLT's width rule for floating images; the intranet keeps them at the
  // default width on purpose (acceptance/tests/image-block-floating.test.ts).
  // Moved to VLT's main/ tests in kitconcept/volto-light-theme#986.
  'A small floating image gets the narrow container width',
  // Opens the header search through a toggle; intranet's search is always open.
  'Block Indexing Tests Index Text Block',
  // Its selector also matches intranet's byline.
  'Blocks Tests Handles unknown blocks',
  // The query criterion is "Location" in VLT and "Path" in kitconcept.core.
  'Summary listing should render default preview images',
  'Should render Image gallery listing view',
  'Listing block - Test Criteria: Location',
  // On the production build, clicking the month select only focuses it; the
  // test needs to open the menu with the keyboard (kitconcept/volto-light-theme#986).
  'Recurrence widget Test Yearly recurrence',
  // Flaky on slow CI runs: Volto renders the new Text block read-only while it
  // is out of view, and the test does not scroll to it
  // (kitconcept/volto-light-theme#986).
  'Pressing Enter on a focused Text block opens Slate editor or block chooser',
];

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default defineConfig({
  testDir: 'acceptance/tests',
  testMatch: ['**/*.{spec,test}.{ts,tsx}'],
  outputDir: 'playwright/results',
  // Disable parallel tests to avoid conflicts creating/deleting content
  workers: 1,
  // Fail the build on CI if you accidentally left test.only in the source code.
  forbidOnly: !!process.env.CI,
  // Retry on CI only.
  retries: process.env.CI ? 3 : 0,
  timeout: 10_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    // FRONTEND_URL is also what the shared login helpers read.
    baseURL: process.env.FRONTEND_URL || 'http://localhost:3000',
    browserName: 'chromium',
    viewport: { width: 1440, height: 1000 },
    trace: 'retain-on-failure',
    // Use video only while debugging CI
    // video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: [
        '**/node_modules/**',
        '**/core/**',
        '**/seven/**',
        '**/aurora/**',
        '**/packages/**',
        '**/playwright/**',
      ],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 1000 },
      },
    },
    {
      // Accessibility of the intranet's own example content. Needs a backend
      // with that content (A11Y_TESTING locally, the `a11y` profile in CI).
      name: 'a11y',
      testDir: 'acceptance/a11y',
      outputDir: 'playwright/results/a11y',
      timeout: 30_000,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 1000 },
      },
    },
    {
      name: 'vlt',
      testDir: VLT_TESTS,
      outputDir: 'playwright/results/vlt',
      grepInvert: new RegExp(VLT_SKIPPED.map(escapeRegExp).join('|')),
      // Match VLT's own acceptance project settings.
      timeout: 30_000,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 1000 },
      },
    },
  ],
  snapshotPathTemplate:
    '{testDir}/__screenshots__/{testFilePath}/{arg}{-projectName}{ext}',
});
