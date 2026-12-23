import type { Page } from '@playwright/test';
import { activateSolr, clearSolr } from './backend';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

// Tests for the workspace search dialog scope switch (tickets #426 and
// #570): inside a workspace the Workspace chip scopes the livesearch
// and the Enter results page to the workspace subtree by default; the
// chip's dropdown offers "Everywhere" plus every workspace the user
// can access. Result rows carry a location label, and an empty scoped
// search offers a one-click "Search everywhere" escape.
//
// The AI parts ("Ask AI") are not covered here: the acceptance backend
// has no LLM configured, so rag_available is false and the button is
// hidden by design (graceful degradation).
//
// The Solr setup follows the style of search-persons.test.ts.

const searchInput = (page: Page) =>
  page.locator('.header-search-input-row input');
const resultTitles = (page: Page) =>
  page.locator('.header-search-result-title');
const chip = (page: Page, label: string) =>
  page.locator('.header-search-chip').filter({ hasText: label });
const activeChip = (page: Page, label: string) =>
  page.locator('.header-search-chip.is-active').filter({ hasText: label });
const scopeMenu = (page: Page) => page.locator('.workspace-selector-menu');

async function openSearch(page: Page, term: string) {
  await page.goto('/greencat');
  await page.locator('.header-search-button').click();
  await searchInput(page).fill(term);
}

async function pickScope(page: Page, scope: string) {
  await chip(page, 'Workspace:').click();
  await scopeMenu(page)
    .locator('.nav-tree-switcher-item')
    .filter({ hasText: scope })
    .click();
}

test.describe('Workspace search dialog (scope dropdown)', () => {
  test.describe.configure({ timeout: 60_000 });

  test.beforeEach(async ({ page }) => {
    await activateSolr(page);

    await createContent(page, {
      contentType: 'Workspace',
      contentId: 'greencat',
      contentTitle: 'GreenCat Workspace',
    });
    await createContent(page, {
      contentType: 'WikiPage',
      contentId: 'vacation-team-rules',
      contentTitle: 'Vacation rules of the GreenCat team',
      path: '/greencat',
    });
    // a second workspace, to pick from the scope dropdown
    await createContent(page, {
      contentType: 'Workspace',
      contentId: 'quantum',
      contentTitle: 'Quantum Workspace',
    });
    await createContent(page, {
      contentType: 'WikiPage',
      contentId: 'vacation-quantum',
      contentTitle: 'Vacation policy of the Quantum group',
      path: '/quantum',
    });
    // content outside the workspaces, matching the same search term
    await createContent(page, {
      contentType: 'Document',
      contentId: 'vacation-form',
      contentTitle: 'Vacation request form',
    });

    await login(page);
  });

  test.afterEach(async ({ page }) => {
    await clearSolr(page.request);
  });

  test('scopes the livesearch to the workspace and can widen to everywhere', async ({
    page,
  }) => {
    await openSearch(page, 'vacation');

    // workspace scope (default, chip active): only the workspace page
    await expect(resultTitles(page)).toHaveCount(1);
    await expect(resultTitles(page)).toContainText(
      'Vacation rules of the GreenCat team',
    );
    await expect(
      activeChip(page, 'Workspace: GreenCat Workspace'),
    ).toBeVisible();

    // the dropdown lists Everywhere plus all workspaces
    await chip(page, 'Workspace:').click();
    await expect(scopeMenu(page)).toContainText('Search in all areas');
    await expect(scopeMenu(page)).toContainText('GreenCat Workspace');
    await expect(scopeMenu(page)).toContainText('Quantum Workspace');

    // switch to Everywhere -> global results with location labels
    await scopeMenu(page)
      .locator('.nav-tree-switcher-item')
      .filter({ hasText: 'Everywhere' })
      .click();
    await expect
      .poll(() => resultTitles(page).count())
      .toBeGreaterThanOrEqual(3);
    await expect(chip(page, 'Workspace: Everywhere')).toBeVisible();
    const result = (title: string) =>
      page.locator('.header-search-result').filter({ hasText: title });
    await expect(
      result('Vacation request form').locator('.header-search-result-location'),
    ).toContainText('Intranet Portal');
    await expect(
      result('Vacation rules of the GreenCat team').locator(
        '.header-search-result-location',
      ),
    ).toContainText('GreenCat Workspace');
  });

  test('scopes the livesearch to another workspace picked from the dropdown', async ({
    page,
  }) => {
    await openSearch(page, 'vacation');
    await expect(resultTitles(page)).toHaveCount(1);

    await pickScope(page, 'Quantum Workspace');

    await expect(resultTitles(page)).toHaveCount(1);
    await expect(resultTitles(page)).toContainText(
      'Vacation policy of the Quantum group',
    );
    await expect(
      activeChip(page, 'Workspace: Quantum Workspace'),
    ).toBeVisible();

    // Enter goes to the picked workspace's scoped results page
    await searchInput(page).press('Enter');
    await expect(page).toHaveURL(/\/quantum\/@@search/);
    await expect(page).toHaveURL(/local=true/);
    await expect(
      page.getByText('Vacation policy of the Quantum group').first(),
    ).toBeVisible();
    await expect(
      page.getByText('Vacation rules of the GreenCat team'),
    ).toHaveCount(0);
  });

  test('offers "Search everywhere" when the scoped search is empty', async ({
    page,
  }) => {
    // "request" only matches the portal document, not the workspace
    await openSearch(page, 'request');

    await expect(page.locator('.header-search-no-results')).toContainText(
      'No results in “GreenCat Workspace”.',
    );
    await page
      .locator('.header-search-widen')
      .filter({ hasText: 'Search everywhere' })
      .click();

    await expect(resultTitles(page)).toContainText('Vacation request form');
    await expect(chip(page, 'Workspace: Everywhere')).toBeVisible();
  });

  test('Enter opens the workspace-scoped results page without a local toggle', async ({
    page,
  }) => {
    await openSearch(page, 'vacation');
    await searchInput(page).press('Enter');

    await expect(page).toHaveURL(/\/greencat\/@@search/);
    await expect(page).toHaveURL(/local=true/);

    // only the workspace page in the classic results
    await expect(
      page.getByText('Vacation rules of the GreenCat team').first(),
    ).toBeVisible();
    await expect(page.getByText('Vacation request form')).toHaveCount(0);
    // the legacy local/global radio stays hidden (allow_local unset)
    await expect(page.locator('.search-localized')).toHaveCount(0);
  });

  test('Enter searches globally when Everywhere is selected', async ({
    page,
  }) => {
    await openSearch(page, 'vacation');
    await pickScope(page, 'Everywhere');
    await searchInput(page).press('Enter');

    await expect(page).toHaveURL(/\/search\?SearchableText=vacation/);
    // Look in the results only: the site navigation links to the page too.
    await expect(
      page
        .locator('.search-items')
        .getByRole('link', { name: 'Vacation request form' }),
    ).toBeVisible();
  });

  test('"Show all results" opens the workspace-scoped results page', async ({
    page,
  }) => {
    await page.goto('/greencat');
    await page.locator('.header-search-button').click();
    // no link before there is something to search for
    await expect(page.locator('.header-search-show-all')).toHaveCount(0);
    await searchInput(page).fill('vacation');

    await page
      .locator('.header-search-show-all')
      .filter({ hasText: 'Show all results' })
      .click();

    await expect(page).toHaveURL(/\/greencat\/@@search/);
    await expect(page).toHaveURL(/local=true/);
    await expect(
      page.getByText('Vacation rules of the GreenCat team').first(),
    ).toBeVisible();
  });
});

// Filter chips (ticket 585): the Type / Created by / Updated / Status
// chips filter the livesearch, and on Enter the active filters travel
// as the extra_conditions URL parameter to the results page, where a
// reload reproduces them.
test.describe('Search dialog filter chips', () => {
  test.describe.configure({ timeout: 60_000 });

  async function openDialogEverywhere(page: Page, term: string) {
    await openSearch(page, term);
    await pickScope(page, 'Everywhere');
  }

  async function pickFilter(page: Page, chipLabel: string, option: string) {
    await chip(page, `${chipLabel}:`).click();
    await page
      .locator('.header-search-chip-menu')
      .getByRole('menuitem', { name: option, exact: true })
      .click();
  }

  test.beforeEach(async ({ page }) => {
    await activateSolr(page);

    await createContent(page, {
      contentType: 'Workspace',
      contentId: 'greencat',
      contentTitle: 'GreenCat Workspace',
    });
    // two matching items of different type and review state
    await createContent(page, {
      contentType: 'Document',
      contentId: 'vacation-guide',
      contentTitle: 'Vacation guide',
      transition: 'publish',
    });
    await createContent(page, {
      contentType: 'News Item',
      contentId: 'vacation-news',
      contentTitle: 'Vacation news',
    });

    await login(page);
  });

  test.afterEach(async ({ page }) => {
    await clearSolr(page.request);
  });

  test('filters the livesearch by type', async ({ page }) => {
    await openDialogEverywhere(page, 'vacation');
    await expect(resultTitles(page)).toHaveCount(2);

    await pickFilter(page, 'Type', 'News Item');
    await expect(resultTitles(page)).toHaveCount(1);
    await expect(resultTitles(page)).toContainText('Vacation news');
    await expect(activeChip(page, 'Type: News Item')).toBeVisible();

    await pickFilter(page, 'Type', 'Page');
    await expect(resultTitles(page)).toHaveCount(1);
    await expect(resultTitles(page)).toContainText('Vacation guide');
  });

  test('filters the livesearch by status', async ({ page }) => {
    await openDialogEverywhere(page, 'vacation');
    await expect(resultTitles(page)).toHaveCount(2);

    await pickFilter(page, 'Status', 'Published');
    await expect(resultTitles(page)).toHaveCount(1);
    await expect(resultTitles(page)).toContainText('Vacation guide');

    await pickFilter(page, 'Status', 'Private');
    await expect(resultTitles(page)).toHaveCount(1);
    await expect(resultTitles(page)).toContainText('Vacation news');
  });

  test('keeps fresh content with the Today filter', async ({ page }) => {
    await openDialogEverywhere(page, 'vacation');
    await expect(resultTitles(page)).toHaveCount(2);

    await pickFilter(page, 'Updated', 'Today');
    // everything was just created, so nothing is filtered out
    await expect(activeChip(page, 'Updated: Today')).toBeVisible();
    await expect(resultTitles(page)).toHaveCount(2);
  });

  test('filters by creator with the multi-select checkbox rows', async ({
    page,
  }) => {
    await openDialogEverywhere(page, 'vacation');
    await expect(resultTitles(page)).toHaveCount(2);

    // the test content is created by admin; checking admin keeps it
    await chip(page, 'Created by:').click();
    const creatorSearch = page.locator('.header-search-creator-search');
    const rows = page.locator('.header-search-creator-row');
    const checkedRows = page.locator(
      '.header-search-creator-row input:checked',
    );
    // the popover's livesearch prefix-filters the user list
    await creatorSearch.fill('adm');
    await expect(rows).toHaveCount(1);
    await creatorSearch.clear();
    await rows.filter({ hasText: 'admin' }).click();
    // a selected entry stays visible even when the query hides it
    await creatorSearch.fill('zzz');
    await expect(rows).toHaveCount(1);
    await expect(checkedRows).toHaveCount(1);
    await creatorSearch.clear();
    // multi-select: the popover stays open after toggling
    await expect(page.locator('.header-search-creator-popover')).toBeVisible();
    await expect(checkedRows).toHaveCount(1);
    await page.keyboard.press('Escape');

    await expect(resultTitles(page)).toHaveCount(2);
    await expect(activeChip(page, 'Created by: admin')).toBeVisible();
  });

  test('Enter carries the filters to the results page and reload keeps them', async ({
    page,
  }) => {
    await openDialogEverywhere(page, 'vacation');
    await pickFilter(page, 'Type', 'News Item');
    await expect(resultTitles(page)).toHaveCount(1);
    await searchInput(page).press('Enter');

    await expect(page).toHaveURL(/\/search\?SearchableText=vacation/);
    await expect(page).toHaveURL(/extra_conditions=/);
    // scope to the result list: the logged-in toolbar's navigation
    // tree also lists all content titles
    const items = page.locator('.search-items');
    await expect(items).toContainText('Vacation news');
    await expect(items).not.toContainText('Vacation guide');

    // reloading the URL reproduces the filtered results
    await page.reload();
    await expect(items).toContainText('Vacation news');
    await expect(items).not.toContainText('Vacation guide');
  });
});
