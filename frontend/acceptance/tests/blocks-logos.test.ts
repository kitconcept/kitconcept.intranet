import type { Page } from '@playwright/test';
import { createImage } from './backend';
import { addBlockFromChooser, save, selectInternalLink } from './editor';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

function sidebarOption(page: Page, name: string) {
  const option = page
    .locator('#sidebar-properties .buttons-widget-option')
    .filter({ has: page.getByLabel(name, { exact: true }) });
  return { option, input: option.getByLabel(name, { exact: true }) };
}

async function pickOption(page: Page, selected: string, other: string) {
  const { input, option } = sidebarOption(page, selected);
  await option.click();
  await expect(input).toBeChecked();
  await expect(option).toHaveAttribute('data-selected', 'true');
  await expect(sidebarOption(page, other).option).not.toHaveAttribute(
    'data-selected',
    'true',
  );
}

test.describe('Logos block', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-page',
      contentTitle: 'My Page',
    });
    await createImage(page, { path: '/my-page' });
    await page.goto('/my-page/edit');
  });

  test('As editor I can add a Logos block', async ({ page }) => {
    test.slow();
    await addBlockFromChooser(page, 'Logos');

    const sidebar = page.locator('#sidebar-properties');
    await sidebar.getByRole('button', { name: 'Add logo' }).click();
    await selectInternalLink(
      page,
      sidebar.locator(
        '.objectbrowser-field[aria-labelledby^="fieldset-default-field-label-logo-0-"]',
      ),
      'My Image',
    );
    await sidebar.locator('[id^="field-alt-1-"]').fill('my image');
    const href = sidebar.locator(
      '.objectbrowser-field[aria-labelledby^="fieldset-default-field-label-href-2-"] .selected-values input',
    );
    await href.fill('https://www.google.com/');
    await href.press('Enter');

    const newTab = sidebar.locator('[id^="field-openLinkInNewTab-3-"]');
    // The checkbox input is visually hidden behind its styled toggle.
    await newTab.check({ force: true });
    await expect(newTab).toBeChecked();
    await newTab.uncheck({ force: true });
    await expect(newTab).not.toBeChecked();

    // Logos size
    await pickOption(page, 'Large', 'Small');
    await pickOption(page, 'Small', 'Large');
    // Logos container width
    await pickOption(page, 'Layout', 'Default');
    await pickOption(page, 'Default', 'Layout');

    await save(page);

    await expect(page.locator('.documentFirstHeading')).toHaveText('My Page');
    const image = page.locator('.logos-container img');
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute('src', /\/my-page\/my-image\/@@images/);
    await expect(image).toHaveAttribute('alt', 'my image');
    const link = page.locator('.logos-container a');
    await expect(link).toHaveAttribute('href', 'https://www.google.com/');
    await expect(link).toHaveAttribute('target', '_blank');
  });
});
