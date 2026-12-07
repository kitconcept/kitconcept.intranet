import { expect, test } from './test';
import { addBlockFromChooser, openDocumentEditor, save } from './editor';

test.describe('RSS block', () => {
  test.beforeEach(async ({ page }) => {
    await openDocumentEditor(page, {
      contentId: 'document',
      contentTitle: 'Document',
    });
  });

  test('As editor I can add an RSS block', async ({ page }) => {
    await addBlockFromChooser(page, 'Rss', 'common');

    const sidebar = page.locator('#blockform-fieldset-default');
    await sidebar.locator('#field-template').click();
    await sidebar
      .locator('.react-select__option')
      .getByText('List', { exact: true })
      .click();

    await sidebar.getByRole('button', { name: 'Add Feed' }).click();
    const feed = sidebar.locator('.olw-item-wrapper');
    await feed
      .locator('[class*="field-wrapper-url"] input')
      .fill('https://www.mozilla.org/en-US/firefox/nightly/notes/feed/');
    await feed.locator('[class*="field-wrapper-source"] input').fill('Mozilla');

    await save(page);
    await page.reload();

    await expect(
      page.locator('#page-document .listing-item.rss-item').first(),
    ).toContainText('Mozilla');
  });
});
