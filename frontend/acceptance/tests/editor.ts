import type { Locator, Page } from '@playwright/test';
import { createContent } from './content';
import { login } from './login';
import { expect } from './test';

// Steps in the Volto edit form: opening it, the block chooser, the sidebar
// widgets and saving.

/**
 * Logs in, creates a Document and opens its edit form, waiting until the
 * title block shows the page title.
 */
export async function openDocumentEditor(
  page: Page,
  { contentId = 'my-page', contentTitle = 'My Page' } = {},
) {
  await login(page);
  await createContent(page, {
    contentType: 'Document',
    contentId,
    contentTitle,
  });
  await page.goto(`/${contentId}/edit`);
  await expect(page.locator('.block-editor-title [role=textbox]')).toHaveText(
    contentTitle,
  );
}

/**
 * Opens the block chooser from the add button of the last Text block. The
 * chosen block is inserted before that Text block, which stays, and gets the
 * focus. `section` is the chooser group that holds the block (`mostUsed`,
 * `common`, …); any other group than `mostUsed` is unfolded.
 */
export async function blockChooser(page: Page, section = 'mostUsed') {
  await page.locator('.block-editor-slate').last().hover();
  await page.getByRole('button', { name: 'Add block', exact: true }).click();
  const chooser = page.locator('.blocks-chooser');
  await expect(chooser).toBeVisible();
  if (section !== 'mostUsed') {
    const group = `${section[0].toUpperCase()}${section.slice(1)}`;
    await chooser.getByLabel(`Unfold ${group} blocks`, { exact: true }).click();
  }
  return chooser;
}

/** Adds the block called `title` from the chooser group `section`. */
export async function addBlockFromChooser(
  page: Page,
  title: string,
  section = 'mostUsed',
) {
  const chooser = await blockChooser(page, section);
  await chooser
    .locator(`.${section}`)
    .getByRole('button', { name: title, exact: true })
    .click();
  await expect(chooser).toBeHidden();
}

/** Picks an item in the object browser opened from `field`. */
export async function selectInternalLink(
  page: Page,
  field: Locator,
  title: string,
) {
  await field.getByRole('button', { name: 'Open object browser' }).click();
  const item = page
    .locator('aside')
    .getByLabel(`Select ${title}`, { exact: true });
  await expect(item).toBeVisible();
  await item.dblclick();
  await expect(item).toBeHidden();
}

/** Picks an option of a react-select widget in the content edit form. */
export async function pickSelectOption(
  page: Page,
  fieldId: string,
  option: string,
) {
  const field = page.locator(`#field-${fieldId}`);
  await field.click();
  await field
    .locator('.react-select__menu .react-select__option')
    .getByText(option, { exact: true })
    .click();
}

/**
 * Adds a listing block through the slash menu and filters it by a reference
 * criterion (Place, Organisational Unit) with the given value.
 */
export async function addReferenceListing(
  page: Page,
  { criterion, value }: { criterion: string; value: string },
) {
  const editor = page.locator('.block .slate-editor [contenteditable=true]');
  await editor.click();
  await editor.pressSequentially('/listing');
  await expect(
    page.locator('.power-user-menu .item.active.listing'),
  ).toBeVisible();
  await editor.press('Enter');

  await page
    .locator('.sidebar-container .tabs-wrapper .menu .item')
    .getByText('Block', { exact: true })
    .click();
  const query = page.locator('.querystring-widget');
  await query.getByText('Add criteria', { exact: true }).click();
  await query
    .locator('.react-select__option')
    .getByText(criterion, { exact: true })
    .click();
  const row = query
    .locator('.fields')
    .filter({ has: page.locator('.main-fields-wrapper') })
    .first();
  await row.locator(':scope > .field').click();
  await row
    .locator('.react-select__option')
    .getByText(value, { exact: true })
    .click();
}

/**
 * Saves the edit form of existing content: waits for the PATCH and for the
 * view to load. Works for the site root too.
 */
export async function save(page: Page) {
  const contentURL = new URL(page.url());
  contentURL.pathname = contentURL.pathname.replace(/\/edit$/, '');
  contentURL.search = '';
  const contentPath = contentURL.pathname.replace(/\/$/, '');
  const saved = page.waitForResponse(
    (response) =>
      response.request().method() === 'PATCH' &&
      new URL(response.url()).pathname.replace(/\/$/, '').endsWith(contentPath),
  );
  await page.locator('#toolbar-save').click();
  expect((await saved).ok()).toBeTruthy();
  await expect(page).toHaveURL(contentURL.toString());
}

/** Saves an add form, which POSTs, and waits for the new item's view. */
export async function saveNewContent(page: Page, path: RegExp | string) {
  await page.locator('#toolbar-save').click();
  await expect(page).toHaveURL(path);
}

/** Expects the image to be visible and actually loaded. */
export async function expectLoadedImage(image: Locator) {
  await expect(image).toBeVisible();
  await expect(image).toHaveAttribute('src', /.+/);
  await expect
    .poll(() =>
      image.evaluate(
        (element: HTMLImageElement) =>
          element.naturalWidth > 0 && element.naturalHeight > 0,
      ),
    )
    .toBe(true);
}
