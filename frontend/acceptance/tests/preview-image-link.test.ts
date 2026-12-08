import type { Page } from '@playwright/test';
import { IMAGE_PNG_BASE64, createImage, getContentJSON } from './backend';
import { openDocumentEditor, save } from './editor';
import { expect, test } from './test';

function previewImageFieldset(page: Page) {
  return page.locator('#metadataform-fieldset-preview_image');
}

async function reopenEditForm(page: Page) {
  await page
    .locator('#toolbar-body')
    .getByRole('link', { name: 'Edit', exact: true })
    .click();
  await expect(page).toHaveURL('/document/edit');
  await expect(page.locator('.block-editor-title [role=textbox]')).toHaveText(
    'Document',
  );
}

test.describe('Preview image link', () => {
  test.beforeEach(async ({ page }) => {
    await createImage(page, { contentId: 'image', contentTitle: 'My Image' });
    await openDocumentEditor(page, {
      contentId: 'document',
      contentTitle: 'Document',
    });
  });

  test('Add preview image via upload', async ({ page }) => {
    const fieldset = previewImageFieldset(page);
    await fieldset.locator('input[type="file"]').setInputFiles({
      name: 'image.png',
      mimeType: 'image/png',
      buffer: Buffer.from(IMAGE_PNG_BASE64, 'base64'),
    });
    const image = fieldset.locator('.image-upload-widget-image img');
    await expect(image).toHaveAttribute(
      'src',
      /\/document\/image\.png\/@@images\/image-/,
    );
    await save(page);

    await reopenEditForm(page);
    await expect(image).toHaveAttribute(
      'src',
      /\/document\/image\.png\/@@images\/image-/,
    );
    await expect(image).toBeVisible();
  });

  test('Add preview image from existing Image Content', async ({ page }) => {
    const fieldset = previewImageFieldset(page);
    await fieldset
      .getByRole('button', { name: 'Pick an existing image' })
      .click();
    await page.getByLabel('Search SVG').click();
    await page.locator('.ui.input.search input').fill('My Image');
    await page.getByLabel('Select My Image').dblclick();
    const image = fieldset.locator('.image-upload-widget-image img');
    await expect(image).toHaveAttribute('src', /\/image\/@@images\/image-/);
    await save(page);

    await reopenEditForm(page);
    await expect(image).toHaveAttribute('src', /\/image\/@@images\/image-/);
    await expect(image).toBeVisible();
  });

  test('Add preview image from url, only internal URLs allowed', async ({
    page,
  }) => {
    const fieldset = previewImageFieldset(page);
    await fieldset
      .getByRole('button', { name: 'Enter a URL to an image' })
      .click();
    const input = fieldset.locator(
      '.ui.input.editor-link.input-anchorlink-theme input',
    );
    await input.fill(
      'https://github.com/plone/volto/raw/main/logos/volto-colorful.png',
    );
    await input.press('Enter');

    await expect(
      fieldset.locator('.image-upload-widget-image img'),
    ).toHaveCount(0);
    await save(page);
    expect(
      (await getContentJSON(page, '/document')).preview_image_link,
    ).toBeFalsy();
  });
});
