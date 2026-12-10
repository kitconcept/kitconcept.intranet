import type { Locator, Page } from '@playwright/test';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

// The intranet counterpart of VLT's `main/blocks-image-floating.test.ts`. VLT
// gives a small or medium floating image the narrow container width; the
// intranet keeps it at the default container width. The rule lives in the
// shadowed image block adapter
// (`customizations/@kitconcept/volto-light-theme/components/Blocks/Image/adapter.js`).

const IMAGE_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

async function openBlockEditor(page: Page) {
  await login(page);
  await createContent(page, {
    contentType: 'Document',
    contentId: 'my-page',
    contentTitle: 'My Page',
  });
  await page.goto('/my-page/edit');
  await expect(page.locator('.block-editor-title [role=textbox]')).toHaveText(
    'My Page',
  );
}

async function addImageBlock(page: Page) {
  const editor = page.locator('.block .slate-editor [contenteditable=true]');
  await editor.click();
  await editor.hover();
  await page.getByRole('button', { name: 'Add block', exact: true }).click();
  await page
    .locator('.blocks-chooser .mostUsed')
    .getByRole('button', { name: 'Image', exact: true })
    .click();
}

async function uploadImage(page: Page) {
  await addImageBlock(page);
  await page.locator('.block-editor-image input[type=file]').setInputFiles({
    name: 'image.png',
    mimeType: 'image/png',
    buffer: IMAGE_PNG,
  });
  await expect(page.locator('.block.image img')).toHaveAttribute(
    'src',
    /\/image\.png\/@@images\/image-/,
  );
}

async function pickSidebarButton(page: Page, name: string) {
  const input = page
    .locator('#sidebar .buttons-widget-option')
    .getByLabel(name, { exact: true });
  await expect(input).toBeEnabled();
  await input.click({ force: true });
  await expect(input).toBeChecked();
}

async function save(page: Page) {
  const saved = page.waitForResponse(
    (response) =>
      response.request().method() === 'PATCH' &&
      new URL(response.url()).pathname.endsWith('/my-page'),
  );
  await page.locator('#toolbar-save').click();
  expect((await saved).ok()).toBeTruthy();
  await expect(page).toHaveURL(/\/my-page$/);
}

async function expectBlockStyle(
  block: Locator,
  alignment: string,
  width: string,
) {
  await expect
    .poll(() =>
      block.evaluate((element: HTMLElement) => ({
        alignment: element.style.getPropertyValue('--block-alignment').trim(),
        width: element.style.getPropertyValue('--block-width').trim(),
      })),
    )
    .toEqual({ alignment, width });
}

test.describe('Image blocks', () => {
  test.beforeEach(async ({ page }) => {
    await openBlockEditor(page);
  });

  test('A small floating image keeps the default container width', async ({
    page,
  }) => {
    await uploadImage(page);
    await pickSidebarButton(page, 'Left');
    const small = page.getByRole('button', { name: 'Small', exact: true });
    await expect(small).toBeEnabled();
    await small.click();
    await save(page);

    await expectBlockStyle(
      page.locator('.block.image'),
      'var(--align-left)',
      'var(--default-container-width)',
    );
  });
});
