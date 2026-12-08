import { expect, test } from './test';
import { addBlockFromChooser, openDocumentEditor } from './editor';

// VLT's `core/blocks/enter-key-focused-blocks.test.ts` (run in the `vlt`
// project) covers the other blocks of the Cypress spec. These are the blocks
// only the intranet's chooser has.
test.describe('Enter key behavior on focused blocks', () => {
  test.beforeEach(async ({ page }) => {
    await openDocumentEditor(page);
  });

  for (const [name, type, label] of [
    ['RSS', 'rssBlock', 'Rss'],
    ['Iframe', 'iframe', 'Iframe'],
  ]) {
    test(`Pressing Enter on a focused ${name} block opens Slate editor or block chooser`, async ({
      page,
    }) => {
      await addBlockFromChooser(page, label, 'common');
      await expect(page.locator(`.block.${type}.selected`)).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.locator('.block-editor-slate')).toHaveCount(2);
    });
  }
});
