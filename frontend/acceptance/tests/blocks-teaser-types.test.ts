import { createContent } from './content';
import { createImage } from './backend';
import {
  addBlockFromChooser,
  expectLoadedImage,
  save,
  selectInternalLink,
} from './editor';
import { login } from './login';
import { expect, test } from './test';

// VLT's `main/blocks-teaser-types.test.ts` (run by the `vlt` project) covers
// adding a Teaser block for a Document, Event, News Item and File. It checks
// the preview image only for the Document: in the intranet, News Item and File
// also have a preview image (`preview_image_link`), and their teasers show it.
// These tests cover that intranet-specific part.

test.describe('Teaser block for intranet content types', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await createContent(page, {
      contentType: 'Document',
      contentId: 'document',
      contentTitle: 'Document',
    });
    await createImage(page);
  });

  for (const contentType of ['News Item', 'File']) {
    test(`As editor I can add a (standalone) Teaser block for a ${contentType}`, async ({
      page,
    }) => {
      test.slow();
      await createContent(page, {
        contentType,
        contentId: 'blue-orchids',
        contentTitle: 'Blue Orchids',
        contentDescription: 'are growing on the mountain tops',
        path: '/document',
        transition: contentType === 'News Item' ? 'publish' : '',
        bodyModifier: (body) => ({
          ...body,
          // content.ts drops the description of non-Document types.
          description: 'are growing on the mountain tops',
          preview_image_link: { '@id': '/my-image' },
          ...(contentType === 'File' && {
            file: {
              data: Buffer.from('Blue Orchids').toString('base64'),
              encoding: 'base64',
              filename: 'blue-orchids.txt',
              'content-type': 'text/plain',
            },
          }),
        }),
      });

      await page.goto('/document/edit');
      await addBlockFromChooser(page, 'Teaser');
      await selectInternalLink(
        page,
        page.locator(
          '.objectbrowser-field[aria-labelledby="fieldset-default-field-label-href"]',
        ),
        'Blue Orchids',
      );
      const center = page.getByRole('radio', { name: 'Center', exact: true });
      await page.locator('label').filter({ has: center }).click();
      await expect(center).toBeChecked();
      await save(page);
      await page.reload();

      const teaser = page.locator('.block.teaser');
      await expect(teaser).toHaveClass(/\bhas--align--center\b/);
      await expectLoadedImage(teaser.locator('.image-wrapper img'));
      await expect(teaser.locator('.card-summary .title')).toContainText(
        'Blue Orchids',
      );
      if (contentType === 'News Item') {
        await expect(teaser.locator('.headline .day')).toBeAttached();
      } else {
        await expect(teaser.locator('.headline')).toBeAttached();
      }
      await expect(teaser.locator('.card-summary p')).toContainText(
        'are growing on the mountain tops',
      );
    });
  }
});
