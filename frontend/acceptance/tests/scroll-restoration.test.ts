/**
 * Back and Forward return to the scroll position the page had, also when the
 * page has a listing that loads its items after the page renders. A new
 * navigation still opens the page at the top.
 */
import type { Page } from '@playwright/test';

import { createContent } from './content';
import { expect, test } from './test';

const PAGE_ID = 'scroll-listing';
const ITEMS = 20;

const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

// After the server render, the listing fetches its results again while the
// page hydrates, and empties meanwhile. Scrolling before that ends would lose
// the position: wait for the fetch and for the network to go quiet.
async function visitListing(page: Page) {
  let fetched = 0;
  page.on('response', (response) => {
    if (response.url().includes(`/${PAGE_ID}/@querystring-search`)) fetched++;
  });
  await page.goto(`/${PAGE_ID}`);
  await expect.poll(() => fetched).toBeGreaterThanOrEqual(1);
  await page.waitForLoadState('networkidle');
  await expect(page.locator('.block.listing .listing-item')).toHaveCount(ITEMS);
}

test.describe('Scroll restoration', () => {
  test.beforeEach(async ({ page }) => {
    // Creating the page and its items takes most of the default timeout.
    test.slow();
    await createContent(page, {
      contentType: 'Document',
      contentId: PAGE_ID,
      contentTitle: 'Scroll listing',
      transition: 'publish',
      bodyModifier: (body) => ({
        ...body,
        blocks: {
          title: { '@type': 'title' },
          listing: {
            '@type': 'listing',
            variation: 'summary',
            querystring: {
              query: [
                {
                  i: 'path',
                  o: 'plone.app.querystring.operation.string.relativePath',
                  v: '.::1',
                },
              ],
              sort_on: 'sortable_title',
              sort_order: 'ascending',
              b_size: ITEMS,
            },
          },
        },
        blocks_layout: { items: ['title', 'listing'] },
      }),
    });
    for (let i = 1; i <= ITEMS; i++) {
      const number = String(i).padStart(2, '0');
      await createContent(page, {
        contentType: 'Document',
        contentId: `item-${number}`,
        contentTitle: `Item ${number}`,
        contentDescription: `The description of item ${number}.`,
        path: PAGE_ID,
        transition: 'publish',
      });
    }
  });

  test('Back and Forward restore the position, links open at the top', async ({
    page,
  }) => {
    await visitListing(page);
    const listing = page.locator('.block.listing');

    const link = listing.getByRole('link', { name: 'Item 18' }).first();
    await link.scrollIntoViewIfNeeded();
    const listingPosition = await scrollY(page);
    expect(listingPosition).toBeGreaterThan(500);

    await link.click();
    await expect(page).toHaveURL(new RegExp(`/${PAGE_ID}/item-18$`));
    await expect.poll(() => scrollY(page)).toBe(0);

    // Back renders the page before its listing has loaded its items again.
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`/${PAGE_ID}$`));
    await expect(listing.locator('.listing-item')).toHaveCount(ITEMS);
    await expect
      .poll(async () => Math.abs((await scrollY(page)) - listingPosition))
      .toBeLessThanOrEqual(1);

    await page.goForward();
    await expect(page).toHaveURL(new RegExp(`/${PAGE_ID}/item-18$`));
    await expect.poll(() => scrollY(page)).toBe(0);
  });

  test('a reload keeps the position', async ({ page }) => {
    await visitListing(page);
    const listing = page.locator('.block.listing');
    await listing
      .getByRole('link', { name: 'Item 15' })
      .first()
      .scrollIntoViewIfNeeded();
    const position = await scrollY(page);
    expect(position).toBeGreaterThan(500);

    await page.reload();
    await expect(listing.locator('.listing-item')).toHaveCount(ITEMS);
    await expect
      .poll(async () => Math.abs((await scrollY(page)) - position))
      .toBeLessThanOrEqual(1);
  });
});
