import { expect, test as base } from '@playwright/test';

import { setup, teardown } from './reset-fixture';

const consentCookies = [
  'confirm_cookies',
  'confirm_google',
  'confirm_vimeo',
  'confirm_youtube',
];

type TestFixtures = {
  resetBackend: void;
};

export const test = base.extend<TestFixtures>({
  resetBackend: [
    async ({ baseURL, context, page, request }, use) => {
      if (!baseURL) throw new Error('Playwright baseURL is required');
      await context.addCookies(
        consentCookies.map((name) => ({ name, value: '1', url: baseURL })),
      );

      await teardown(request);
      await setup(request);

      try {
        await use();
      } finally {
        // Close the live page before resetting the backend so teardown does
        // not trigger refresh noise that obscures the real test failure.
        await page.close().catch(() => {});
        await teardown(request);
      }
    },
    { auto: true },
  ],
});

export { expect };
