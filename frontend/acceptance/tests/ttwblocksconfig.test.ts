import type { Page } from '@playwright/test';
import { setRootBlocks } from './backend';
import {
  addBlockFromChooser,
  blockChooser,
  save,
  selectInternalLink,
} from './editor';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

const TEASER_THEMES = {
  teaser: {
    themes: [
      {
        style: {
          '--theme-color': '#fff',
          '--theme-high-contrast-color': '#ecebeb',
          '--theme-foreground-color': '#000',
          '--theme-low-contrast-foreground-color': '#555555',
        },
        name: 'default',
        label: 'Default',
      },
      {
        style: {
          '--theme-color': 'red',
          '--theme-high-contrast-color': '#fff',
          '--theme-foreground-color': '#000',
          '--theme-low-contrast-foreground-color': '#555555',
        },
        name: 'red',
        label: 'Red',
      },
    ],
  },
};

/** Sets the site's blocks configuration in its JSON editor and saves. */
async function configureBlocks(page: Page, config: unknown) {
  await page.goto('/edit');
  await page.getByRole('button', { name: 'Open configuration' }).click();
  const dialog = page.locator('.block-config-json-editor-dialog');
  await dialog.locator('textarea').fill(JSON.stringify(config));
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
  await save(page);
}

test.describe('Blocks configuration TTW - Acceptance Tests', () => {
  test.beforeEach(async ({ page }) => {
    test.slow();
    await login(page);
    await setRootBlocks(page);
  });

  test('I can restrict a block TTW', async ({ page }) => {
    await configureBlocks(page, { teaser: { disable: true } });

    await page.goto('/edit');
    const chooser = await blockChooser(page);
    await expect(
      chooser.locator('.mostUsed').getByRole('button', { name: 'Image' }),
    ).toBeVisible();
    await expect(chooser.locator('.mostUsed .button.teaser')).toHaveCount(0);
  });

  test('I can define themes for a block TTW', async ({ page }) => {
    await configureBlocks(page, TEASER_THEMES);

    await page.goto('/edit');
    await addBlockFromChooser(page, 'Teaser');
    await expect(page.locator('.field-wrapper-theme .red')).toBeVisible();
  });

  test('I can define enabled variations for a block TTW', async ({ page }) => {
    await configureBlocks(page, {
      listing: { variations: ['default', 'summary'] },
    });

    await page.goto('/edit');
    await addBlockFromChooser(page, 'Listing');
    await page.locator('#field-variation').click();
    const options = page.locator('.react-select__menu .react-select__option');
    await expect(options.getByText('List', { exact: true })).toBeVisible();
    await expect(
      options.getByText('List with images', { exact: true }),
    ).toBeVisible();
    for (const hidden of ['Grid', 'Event Calendar', 'Image Gallery']) {
      await expect(options.getByText(hidden, { exact: true })).toHaveCount(0);
    }
  });

  test('I can define themes for a block TTW and a non-logged user can access', async ({
    page,
  }) => {
    await createContent(page, {
      contentType: 'Document',
      contentId: 'document',
      contentTitle: 'Document',
    });
    await configureBlocks(page, TEASER_THEMES);

    await page.goto('/edit');
    await addBlockFromChooser(page, 'Teaser');
    await selectInternalLink(
      page,
      page.locator(
        '.objectbrowser-field[aria-labelledby="fieldset-default-field-label-href"]',
      ),
      'Document',
    );
    await page.locator('.field-wrapper-theme .red').click();
    await save(page);
    await expect(page.locator('.blocks-group-wrapper.red')).toHaveAttribute(
      'style',
      /--theme-color: ?red/,
    );

    // Log out and check the theme as an anonymous visitor.
    await page.locator('#toolbar-personal').click();
    const loggedOut = page.waitForResponse((response) =>
      response.url().endsWith('/@logout'),
    );
    await page.locator('#toolbar-logout').click();
    await loggedOut;

    await page.goto('/');
    await expect(page.locator('.blocks-group-wrapper.red')).toHaveAttribute(
      'style',
      /--theme-color: ?red/,
    );
  });
});
