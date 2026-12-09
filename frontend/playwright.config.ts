import { defineConfig, devices } from '@playwright/test';

// VLT's Playwright suite, checked out by mrs-developer at the tag pinned in
// mrs.developer.json.
const VLT_TESTS = 'packages/volto-light-theme/frontend/acceptance/tests';

// VLT's own checks of its design choices, which the intranet makes differently
// on purpose. Everything else in VLT's suite, `common/` above all, must pass
// on the intranet unchanged; fix a failure there in VLT, don't skip it here.
const VLT_ONLY = [
  // VLT gives small and medium floating images the narrow width; the intranet
  // keeps the default width (acceptance/tests/image-block-floating.test.ts).
  'main/blocks-image-floating.test.ts',
  // VLT's active item in the mobile menu.
  'main/mobile-navigation.test.ts',
];
// FRONTEND_URL is also what the shared login helpers read.
const baseURL = process.env.FRONTEND_URL || 'http://localhost:3000';
const frontendURL = new URL(baseURL);

export default defineConfig({
  testDir: 'acceptance/tests',
  testMatch: ['**/*.{spec,test}.{ts,tsx}'],
  outputDir: 'playwright/results',
  // Disable parallel tests to avoid conflicts creating/deleting content
  workers: 1,
  // Tests still run one at a time (one worker), but CI's `--shard` then splits
  // by test instead of by file, so the shards get the same number of tests.
  fullyParallel: true,
  // Fail the build on CI if you accidentally left test.only in the source code.
  forbidOnly: !!process.env.CI,
  // Retry on CI only.
  retries: process.env.CI ? 3 : 0,
  timeout: 10_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL,
    // Page tests start after the visitor has made their consent choices.
    storageState: {
      cookies: [
        'confirm_cookies',
        'confirm_google',
        'confirm_vimeo',
        'confirm_youtube',
      ].map((name) => ({
        name,
        value: '1',
        domain: frontendURL.hostname,
        path: '/',
        expires: -1,
        httpOnly: false,
        secure: frontendURL.protocol === 'https:',
        sameSite: 'Lax',
      })),
      origins: [],
    },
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
      testIgnore: VLT_ONLY.map((file) => `**/${file}`),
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
