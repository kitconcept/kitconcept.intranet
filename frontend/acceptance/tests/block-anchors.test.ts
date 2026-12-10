import type { Locator, Page } from '@playwright/test';
import { addBlockFromChooser, openDocumentEditor, save } from './editor';
import { expect, test } from './test';

async function setTitle(page: Page, title: string) {
  const editor = page.locator('.block-editor-title [contenteditable=true]');
  await editor.selectText();
  await editor.pressSequentially(title);
  await expect(editor).toHaveText(title);
}

async function typeHeading(page: Page, block: Locator, text: string) {
  // Volto renders only the selected Text block as editable, so select it first.
  await block.click();
  const editor = block.locator('[contenteditable=true]');
  await expect(editor).toBeFocused();
  await editor.pressSequentially(text);
  await expect(editor).toHaveText(text);
  await editor.press('Shift+Home');
  await page
    .locator('.slate-inline-toolbar')
    .getByTitle('Title', { exact: true })
    .click();
  await expect(editor.locator('h2')).toHaveText(text);
  await expect(editor).toBeFocused();
}

async function addTocWithHeadings(
  page: Page,
  title: string,
  headings: string[],
) {
  await setTitle(page, title);
  await addBlockFromChooser(page, 'Table of Contents', 'common');

  const textBlocks = page.locator('.block-editor-slate');
  for (const [index, heading] of headings.entries()) {
    await typeHeading(page, textBlocks.nth(index), heading);
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await expect(textBlocks).toHaveCount(index + 2);
  }

  await save(page);
  await expect(page.locator('.documentFirstHeading')).toHaveText(title);
}

async function expectTocEntry(page: Page, id: string, text: string) {
  const heading = page.locator(`h2[id="${id}"]`);
  await expect(heading).toHaveText(text);
  await page.locator(`.table-of-contents a[href="/my-page#${id}"]`).click();
  await expect(page).toHaveURL(`/my-page#${id}`);
  await expect(heading).toBeInViewport();
}

test.describe('Block anchors', () => {
  test.beforeEach(async ({ page }) => {
    await openDocumentEditor(page);
  });

  test('Add Block: add content to TOC', async ({ page }) => {
    await addTocWithHeadings(page, 'Slate Heading Anchors', [
      'Title 1',
      'Title 2',
    ]);
    await expectTocEntry(page, 'title-1', 'Title 1');
    await expectTocEntry(page, 'title-2', 'Title 2');
  });

  test('Add Block: add content to TOC with special characters', async ({
    page,
  }) => {
    await addTocWithHeadings(
      page,
      'Slate Heading Anchors with special characters',
      ['Title 1', 'Title 2 ü à'],
    );
    await expectTocEntry(page, 'title-1', 'Title 1');
    await expectTocEntry(page, 'title-2-u-a', 'Title 2 ü à');
  });
});
