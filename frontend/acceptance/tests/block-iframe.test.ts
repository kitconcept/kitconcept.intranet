import { expect, test } from './test';
import { addBlockFromChooser, openDocumentEditor, save } from './editor';

test.describe('IFrame block', () => {
  test.beforeEach(async ({ page }) => {
    // Only the configured iframe source is under test, not the external page.
    await page.route('https://plone.org/**', (route) =>
      route.fulfill({ contentType: 'text/html', body: '' }),
    );
    await openDocumentEditor(page, {
      contentId: 'document',
      contentTitle: 'Document',
    });
  });

  test('As editor I can add an IFrame block', async ({ page }) => {
    await addBlockFromChooser(page, 'Iframe', 'common');

    const block = page.locator('.block-editor-iframe');
    await block.locator('.toolbar-inner input').fill('https://plone.org');
    await block.locator('.toolbar-inner button:not(.cancel)').click();

    const sidebar = page.locator('#blockform-fieldset-default');
    await sidebar
      .locator('#field-description')
      .fill('Plone is an open-source content management system (CMS).');
    await sidebar.locator('#field-height').fill('400');

    await save(page);
    await page.reload();

    const iframe = page.locator(
      '#page-document .block.iframe iframe[src="https://plone.org"]',
    );
    await expect(iframe).toBeVisible();
    await expect(iframe).toHaveAttribute('height', '400');
  });
});
