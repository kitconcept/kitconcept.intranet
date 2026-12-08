import type { Page } from '@playwright/test';
import { getContentJSON } from './backend';
import { save } from './editor';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

async function typeInTextBlock(page: Page) {
  const editor = page.locator('.block-editor-slate [contenteditable=true]');
  await editor.click();
  await editor.pressSequentially('Colorless green ideas sleep furiously.');
  await expect(editor).toHaveText('Colorless green ideas sleep furiously.');
}

test.describe('DocumentByLine', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-page-1',
      contentTitle: 'My Page-1',
      allow_discussion: true,
    });
    await page.goto('/my-page-1/edit');
    await expect(page.locator('.block-editor-title [role=textbox]')).toHaveText(
      'My Page-1',
    );
  });

  test('DocumentByLine should have admin as the creator', async ({ page }) => {
    await typeInTextBlock(page);
    await save(page);

    const byline = page.locator('#page-document .documentByLine');
    await expect(byline).toBeVisible();
    await expect(byline).toContainText('admin');
  });

  test('Shows only the modified date in the documentByLine', async ({
    page,
  }) => {
    await page.locator('input#effective-date').click();
    await page.locator('input#effective-date').fill('12/24/2020');
    await page.keyboard.press('Escape');
    await page.locator('input#effective-time').click();
    const time = page.locator('.rc-time-picker-panel-input');
    await time.fill('10:00 AM');
    await time.press('Escape');

    await typeInTextBlock(page);
    await save(page);

    await page.locator('#toolbar-more').click();
    await page
      .locator('.field-wrapper-state-select .react-select-container')
      .click();
    const published = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        response.url().includes('/@workflow/publish'),
    );
    await page
      .locator('.react-select__option')
      .getByText('Publish', { exact: true })
      .click();
    expect((await published).ok()).toBeTruthy();

    // The page has an effective date, the byline just does not show it.
    const content = await getContentJSON(page, '/my-page-1');
    expect(content.effective).toMatch(/^2020-12-24T/);

    const byline = page.locator('#page-document .documentByLine');
    await expect(byline).toContainText('admin');
    await expect(byline.locator('.modified-date')).toContainText('Updated on');
    await expect(byline.locator('.effective-date')).toHaveCount(0);
    await expect(byline).not.toContainText('December 24, 2020');
  });
});
