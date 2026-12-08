import { createContent } from './content';
import {
  addReferenceListing,
  pickSelectOption,
  save,
  saveNewContent,
} from './editor';
import { login } from './login';
import { expect, test } from './test';

test.describe('Location content type', () => {
  test.describe.configure({ timeout: 30_000 });

  test.beforeEach(async ({ page }) => {
    // a logged in editor and the site root
    await login(page);
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-page',
      contentTitle: 'My Page',
    });
  });

  test('As editor I can add a location content type', async ({ page }) => {
    await page.goto('/');
    await page.locator('#toolbar-add').click();
    await page.locator('#toolbar-add-location').click();
    const title = page.locator('.block.title [contenteditable="true"]');
    await title.fill('Headquarters (Bonn)');
    await expect(title).toHaveText('Headquarters (Bonn)');
    await saveNewContent(page, /\/headquarters-bonn$/);
    await expect(
      page.getByRole('heading', { name: 'Headquarters (Bonn)' }),
    ).toBeVisible();
  });

  test('As editor I can add a location to Document content type and find it in listing block', async ({
    page,
  }) => {
    await createContent(page, {
      contentType: 'Location',
      contentId: 'headquarters-bonn-page',
      contentTitle: 'Headquarters (Bonn)',
    });
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-second-page',
      contentTitle: 'My Second Page',
    });

    await page.goto('/my-page/edit');
    await pickSelectOption(page, 'location_reference', 'Headquarters (Bonn)');
    await save(page);

    await page.goto('/my-second-page/edit');
    await addReferenceListing(page, {
      criterion: 'Place',
      value: 'Headquarters (Bonn)',
    });
    // verify before save
    await expect(
      page.locator('.block.listing .listing-item').first(),
    ).toContainText('My Page');

    await save(page);
    await expect(
      page.locator('#page-document .listing-item').first(),
    ).toContainText('My Page');
  });
});
