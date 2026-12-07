import type { Page } from '@playwright/test';
import { createPerson, setRegistry } from './backend';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

// Person profiles must stay reachable from listings.
//
// The card itself is a plain div: the link only exists when the Summary
// renders the LinkToItem render prop of the Card primitive. The hover link
// icon is the opposite affordance, shown only when clickable profiles are
// switched off.

const variations = ['grid', 'summary', 'default'];

async function createListingPage(page: Page, variation: string) {
  await createContent(page, {
    contentType: 'Document',
    contentId: `people-${variation}`,
    contentTitle: `People ${variation}`,
    bodyModifier: (body) => ({
      ...body,
      blocks: {
        ...(body.blocks as Record<string, unknown>),
        listing: {
          '@type': 'listing',
          variation,
          querystring: {
            query: [
              {
                i: 'portal_type',
                o: 'plone.app.querystring.operation.selection.any',
                v: ['Person'],
              },
            ],
          },
        },
      },
      blocks_layout: {
        items: [
          ...(body.blocks_layout as { items: string[] }).items,
          'listing',
        ],
      },
    }),
  });
}

function aylaCard(page: Page) {
  return page
    .locator('.listing-item.person-listing .card')
    .filter({ hasText: 'Ayla Demir' });
}

test.describe('Person profile links in listings', () => {
  test.describe.configure({ timeout: 30_000 });

  test.beforeEach(async ({ page }) => {
    await login(page);
    await createPerson(page, {
      id: 'ayla-demir',
      firstName: 'Ayla',
      lastName: 'Demir',
      email: 'ayla.demir@example.com',
    });
    await createPerson(page, {
      id: 'bob-mayer',
      firstName: 'Bob',
      lastName: 'Mayer',
    });
    for (const variation of variations) {
      await createListingPage(page, variation);
    }
  });

  for (const variation of variations) {
    test(`links the whole card to the profile when profiles are clickable (${variation})`, async ({
      page,
    }) => {
      await page.goto(`/people-${variation}`);
      const card = aylaCard(page);
      const primaryLink = card.locator('a.card-primary-link');

      await expect(primaryLink).toHaveAttribute('href', '/ayla-demir');
      // the hover icon is the affordance for the other setting
      await expect(card.locator('.card-link-icon')).toHaveCount(0);
      // the contact address keeps its own link
      await expect(card.locator('a[href^="mailto:"]')).toHaveAttribute(
        'href',
        'mailto:ayla.demir@example.com',
      );

      await primaryLink.click();
      await expect(page).toHaveURL(/\/ayla-demir$/);
    });

    test(`offers the link icon instead when profiles are not clickable (${variation})`, async ({
      page,
    }) => {
      await setRegistry(
        page,
        'kitconcept.core.settings.clickable_profile_links',
        false,
      );
      await page.goto(`/people-${variation}`);
      const card = aylaCard(page);

      await expect(card.locator('a.card-primary-link')).toHaveCount(0);
      // the icon only shows while the card is hovered
      await card.hover();
      await card.locator('.card-link-icon button').click();
      // the icon link carries a return_to query parameter
      await expect(page).toHaveURL(/\/ayla-demir(\?|$)/);
    });
  }
});
