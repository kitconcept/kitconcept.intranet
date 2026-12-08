import type { Locator, Page } from '@playwright/test';
import { createImage } from './backend';
import { save } from './editor';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

async function pickInObjectBrowser(page: Page, field: Locator, title: string) {
  await field.locator('.objectbrowser-field button.ui.button.action').click();
  await page.getByLabel('Search SVG').click();
  await page.locator('.ui.input.search input').fill(title);
  await page.getByLabel(`Select ${title}`).dblclick();
  // Wait for the object browser to slide out before opening the next one.
  await expect(page.getByLabel('Search SVG')).toHaveCount(0);
}

test.describe('Sticky menu', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-page',
      contentTitle: 'My Page',
    });
    await createImage(page, {
      contentId: 'my-image',
      contentTitle: 'My Image',
    });
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-page-test',
      contentTitle: 'My Page Test',
    });
  });

  test('is visible on content pages and hidden on settings and control panel pages', async ({
    page,
  }) => {
    // Six page loads.
    test.slow();
    await page.goto('/edit');
    const fieldset = page.locator('#metadataform-fieldset-sticky_menu');
    await expect(fieldset).toBeAttached();

    await page
      .locator('.field-wrapper-sticky_menu .add-item-button-wrapper button')
      .click();
    const item = page.locator('.olw-item-wrapper.active');
    await expect(item).toBeVisible();
    await item.locator('[id^="field-title-"]').fill('My Link');
    await pickInObjectBrowser(
      page,
      item.locator('[class*="field-wrapper-icon-"]'),
      'My Image',
    );
    await item.locator('[id^="field-alt-"]').fill('My Link Test');
    await pickInObjectBrowser(
      page,
      item.locator('[class*="field-wrapper-href-"]'),
      'My Page Test',
    );

    await page
      .locator('.theme-color-picker.field-wrapper-sticky_menu_color input')
      .fill('#000000');
    await page
      .locator(
        '.theme-color-picker.field-wrapper-sticky_menu_foreground_color input',
      )
      .fill('#ffffff');

    await save(page);

    const stickyMenu = page.locator('.sticky-menu');
    await expect(stickyMenu).toBeVisible();
    await expect(
      stickyMenu.getByRole('link', { name: /My Link/ }),
    ).toHaveAttribute('href', '/my-page-test');

    for (const path of [
      '/my-page/historyview',
      '/my-page/aliases',
      '/my-page/sharing',
      '/my-page/links-to-item',
      '/controlpanel/usergroupmembership',
    ]) {
      await page.goto(path);
      // The menu is rendered but hidden on these pages.
      await expect(stickyMenu).toBeAttached();
      await expect(stickyMenu).toBeHidden();
    }
  });
});
