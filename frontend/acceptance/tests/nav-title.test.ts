import type { Page } from '@playwright/test';
import { save } from './editor';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

const CONTENT = [
  {
    type: 'Document',
    id: 'document',
    title: 'Test document',
    headTitle: false,
  },
  { type: 'Event', id: 'event', title: 'Test Event', headTitle: true },
  {
    type: 'News Item',
    id: 'news-item',
    title: 'Test News Item',
    headTitle: true,
  },
];

async function openEditForm(page: Page, id: string) {
  await page.goto(`/${id}/edit`);
  await expect(page.locator('#field-nav_title')).toBeVisible();
}

async function setTitles(page: Page, id: string) {
  await openEditForm(page, id);
  await page.locator('#field-head_title').fill('Custom Head Title');
  await page.locator('#field-nav_title').fill('Custom Navigation Title');
  await save(page);
}

async function expectBreadcrumb(page: Page, text: string) {
  const breadcrumb = page.locator('.breadcrumb');
  await expect(breadcrumb.locator('.section')).toHaveText(text);
  await expect(breadcrumb.locator('.home svg')).toBeVisible();
}

// The main menu buttons are all labelled "Open menu"; find them by their text.
function menuItemButton(page: Page, text: string) {
  return page.getByRole('button').filter({ hasText: new RegExp(`^${text}$`) });
}

function menuItem(page: Page, text: string) {
  return page
    .locator('#navigation ul.desktop-menu > li')
    .filter({ has: menuItemButton(page, text) });
}

function menuButton(page: Page, text: string) {
  return menuItem(page, text).locator(menuItemButton(page, text));
}

test.describe('Head title and navigation title', () => {
  test.beforeEach(async ({ page }) => {
    for (const { type, id, title } of CONTENT) {
      await createContent(page, {
        contentType: type,
        contentId: id,
        contentTitle: title,
      });
    }
    await login(page);
  });

  for (const { type, id, headTitle } of CONTENT) {
    test(`As editor I can add head title and nav_title in breadcrumbs for ${type}`, async ({
      page,
    }) => {
      await setTitles(page, id);
      await expectBreadcrumb(page, 'Custom Navigation Title');
      if (headTitle) {
        await expect(page.locator('span.head-title')).toContainText(
          'Custom Head Title',
        );
      }
    });

    test(`As editor I can add head title and nav_title in main menu and fat menu for ${type}`, async ({
      page,
    }) => {
      await setTitles(page, id);
      if (headTitle) {
        await expect(page.locator('span.head-title')).toContainText(
          'Custom Head Title',
        );
      }
      const button = menuButton(page, 'Custom Navigation Title');
      await expect(button).toBeVisible();
      await button.click();
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      const submenuHeader = menuItem(page, 'Custom Navigation Title').locator(
        '.submenu-inner h2',
      );
      await expect(submenuHeader).toBeVisible();
      await expect(submenuHeader).toHaveText('Custom Navigation Title');
    });
  }

  for (const { type, id, title } of CONTENT) {
    test(`As editor I can add nav_title fallback to title when empty for ${type}`, async ({
      page,
    }) => {
      await openEditForm(page, id);
      await page.locator('#field-nav_title').clear();
      await save(page);
      await expectBreadcrumb(page, title);
      await expect(menuButton(page, title)).toBeVisible();
    });
  }

  test('As editor I can add person content type', async ({ page }) => {
    await page.goto('/');
    await page.locator('#toolbar-add').click();
    await page.locator('#toolbar-add-person').click();
    await expect(page).toHaveURL('/add?type=Person');

    await page.locator('#field-head_title').fill('Custom Head Title');
    await page.locator('#field-first_name').fill('Person');
    await page.locator('#field-last_name').fill('content');
    // The Person form has its fieldsets in tabs.
    await page.getByRole('button', { name: 'Contact Information' }).click();
    await page.locator('#field-contact_email').fill('123@example.com');
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.locator('#field-nav_title').fill('Person Content Type');

    const created = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        new URL(response.url()).pathname.endsWith('/++api++/'),
    );
    await page.locator('#toolbar-save').click();
    expect((await created).ok()).toBeTruthy();

    await expect(page).toHaveURL('/person-content');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Person content' }),
    ).toBeVisible();
    await expectBreadcrumb(page, 'Person Content Type');
  });
});
