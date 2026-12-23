import type { Page } from '@playwright/test';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

// The workspace menus load 50 workspaces at a time. Workspaces further down
// the list must still be reachable: by searching, and with "Load more".

const menu = (page: Page) => page.locator('.nav-tree-switcher-menu');
const search = (page: Page) => page.locator('.nav-tree-switcher-search input');
const workspace = (page: Page, name: string) =>
  menu(page).getByRole('menuitem', { name, exact: true });

// So many entries in the site navigation would cover the page.
const hideFromNavigation = (body: Record<string, unknown>) => ({
  ...body,
  exclude_from_nav: true,
});

test.describe('More workspaces than one batch', () => {
  test.describe.configure({ timeout: 60_000 });
  test.use({ actionTimeout: 10_000 });

  test.beforeEach(async ({ page }) => {
    for (let i = 1; i <= 101; i++) {
      const number = String(i).padStart(3, '0');
      await createContent(page, {
        contentType: 'Workspace',
        contentId: `team-${number}`,
        contentTitle: `Team ${number}`,
        bodyModifier: hideFromNavigation,
      });
    }
    await createContent(page, {
      contentType: 'Workspace',
      contentId: 'zebra',
      contentTitle: 'Zebra Workspace',
      bodyModifier: hideFromNavigation,
    });
    await login(page);
  });

  test('the sidebar switcher finds the last workspace', async ({ page }) => {
    await page.goto('/team-001', { waitUntil: 'networkidle' });
    await page.locator('.navigation-tree-header').click();
    await expect(workspace(page, 'Team 001')).toBeVisible();
    await search(page).fill('zebra');
    await expect(workspace(page, 'Team 001')).toHaveCount(0);
    await workspace(page, 'Zebra Workspace').click();
    await expect(page).toHaveURL(/\/zebra$/);
  });

  test('"Load more" reaches the last workspace batch by batch', async ({
    page,
  }) => {
    await page.goto('/team-001', { waitUntil: 'networkidle' });
    await page.locator('.navigation-tree-header').click();
    const loadMore = menu(page).getByRole('menuitem', { name: /^Load more/ });

    await expect(workspace(page, 'Team 050')).toHaveCount(1);
    await expect(workspace(page, 'Team 051')).toHaveCount(0);
    await loadMore.click();
    await expect(workspace(page, 'Team 100')).toHaveCount(1);
    await expect(workspace(page, 'Team 101')).toHaveCount(0);
    await loadMore.click();
    await expect(workspace(page, 'Zebra Workspace')).toHaveCount(1);
    await expect(loadMore).toHaveCount(0);
  });

  test('the search dialog can be scoped to the last workspace', async ({
    page,
  }) => {
    await page.goto('/team-001', { waitUntil: 'networkidle' });
    await page.locator('.header-search-button').click();
    const chip = page
      .locator('.header-search-chip')
      .filter({ hasText: 'Workspace:' });
    await chip.click();
    await search(page).fill('zebra');
    await workspace(page, 'Zebra Workspace').click();
    await expect(chip).toContainText('Workspace: Zebra Workspace');
  });

  test('the tasks can be filtered by the last workspace', async ({ page }) => {
    const chip = page.getByRole('button', { name: /^Workspace:/ });

    // Preselected in the workspace itself.
    await page.goto('/zebra/tasks');
    await expect(chip).toContainText('Workspace: Zebra Workspace');

    // Picked from the menu.
    await page.goto('/tasks');
    await expect(chip).toContainText('Workspace: All workspaces');
    await chip.click();
    await search(page).fill('zebra');
    await workspace(page, 'Zebra Workspace').click();
    await expect(chip).toContainText('Workspace: Zebra Workspace');
  });
});
