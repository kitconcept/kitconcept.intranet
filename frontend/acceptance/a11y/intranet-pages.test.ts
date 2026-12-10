import { expect, test } from '@playwright/test';
import { expectNoAccessibilityViolations } from '../tests/accessibility';

// Accessibility checks of the intranet's own example content (the pages the
// distribution creates under /qa and /features). They run against a backend
// with that content: `kitconcept.intranet.testing.A11Y_TESTING` locally, the
// `a11y` compose profile in CI. Nothing here changes content, so there is no
// reset between tests.
//
// VLT's accessibility suite (the `vlt` project) already checks the blocks and
// content types the intranet shares with VLT, on VLT's demo pages. This file
// covers what that suite does not: the intranet's own blocks and content
// types, and the shared blocks whose intranet example pages differ the most.

type Check = {
  name: string;
  path: string;
  disabledRules?: string[];
  skipIframeContent?: boolean;
};

const checks: Check[] = [
  // Blocks VLT's suite does not check.
  { name: 'Carousel block', path: '/qa/block/carousel-block' },
  {
    name: 'IFrame block',
    path: '/qa/block/iframe-block',
    // The embedded page is not ours.
    skipIframeContent: true,
  },
  { name: 'Logos block', path: '/qa/block/logos-block' },
  { name: 'RSS block', path: '/qa/block/rss-block' },
  // Content types of the intranet.
  { name: 'Location content type', path: '/features/content-types/location-1' },
  {
    name: 'Organisational unit content type',
    path: '/features/content-types/institute-of-robotics-and-mechatronics-organisational-unit',
  },
  { name: 'Person content type', path: '/personen/dr-ayla-demir' },
  // Shared blocks: VLT turns off a rule on its demo page that stays on here
  // (accordion, maps, table), or the intranet page is set up differently.
  { name: 'Accordion block', path: '/qa/block/block-accordion' },
  {
    name: 'Listing block',
    path: '/qa/block/listing-block',
    // The image gallery's thumbnails render without alt text (VLT's check of
    // its own listing page turns this rule off for the same reason).
    disabledRules: ['image-alt'],
  },
  {
    name: 'Maps block',
    path: '/qa/block/maps-block',
    // The embedded map is Google's.
    skipIframeContent: true,
  },
  { name: 'Table block', path: '/qa/block/table-block' },
];

test.describe('Accessibility of the intranet pages', () => {
  for (const { name, path, disabledRules = [], skipIframeContent } of checks) {
    test(name, async ({ page }) => {
      const response = await page.goto(path, { waitUntil: 'networkidle' });

      expect(response?.ok()).toBeTruthy();
      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.locator('#main')).toBeVisible();
      await expectNoAccessibilityViolations(page, {
        disabledRules,
        skipIframeContent,
      });
    });
  }
});
