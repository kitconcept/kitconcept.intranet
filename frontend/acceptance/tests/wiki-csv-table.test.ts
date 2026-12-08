/**
 * The CSV table block: a CSV file inside the intranet shown as a read-only
 * wiki table, with sorting and filtering, read again whenever the page is
 * shown.
 *
 * Ticket: https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/751
 * A visitor who cannot edit the file, and a download address:
 * https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/887
 */
import type { Page } from '@playwright/test';

import { CSV_FILE_TEXT, createCsvFile } from '../fixtures/csv-file';
import { insertWithSlashMenu } from '../fixtures/editor';
import { openInEditor, openInView } from '../fixtures/pages';
import {
  columnTexts,
  editorTable,
  filterFieldOf,
  savePage,
  sortButton,
  tableTexts,
  viewTable,
} from '../fixtures/table';
import {
  MAIN_REGION,
  PLATE_TYPE,
  apiConfig,
  createWikiPageWithValue,
  getContent,
  patchContent,
  plateRegion,
} from '../fixtures/wiki-pages';
import { login } from './login';
import { expect, test } from './test';

test.describe.configure({ timeout: 30_000 });

/** `PLONE_BLOCK_TYPE` of `@plone/helpers`: a Volto block inside Plate. */
const PLONE_BLOCK_TYPE = 'ploneBlock';

const paragraph = (text: string) => ({ type: 'p', children: [{ text }] });

/**
 * A Wiki Page with a CSV table block pointing at `data.csv` next to it in
 * the page's workspace, and that file.
 */
async function createPageWithCsvBlock(page: Page, id: string) {
  const fileUrl = `/wiki-${id}/data.csv`;
  const { contentPath } = await createWikiPageWithValue(page, {
    contentId: id,
    title: `CSV ${id}`,
    value: [
      paragraph('Vor der Tabelle.'),
      {
        type: PLONE_BLOCK_TYPE,
        '@type': 'csvtable',
        url: fileUrl,
        children: [{ text: '' }],
      },
      paragraph('Nach der Tabelle.'),
    ],
  });
  await createCsvFile(page, {
    path: `/wiki-${id}`,
    fileId: 'data.csv',
    text: CSV_FILE_TEXT,
  });
  return { contentPath, fileUrl };
}

/**
 * A Wiki Page with a CSV table block whose address is stored after the file
 * `data.csv` next to it exists, as when the page is saved in the editor: the
 * backend keeps the address as a `resolveuid` link and resolves it again
 * for every visitor. `blockUrl` turns the file's path into the address the
 * block holds.
 */
async function createPageWithStoredCsvBlock(
  page: Page,
  id: string,
  blockUrl: (fileUrl: string) => string = (fileUrl) => fileUrl,
) {
  const title = `CSV ${id}`;
  const { contentPath } = await createWikiPageWithValue(page, {
    contentId: id,
    title,
    value: [paragraph('Vor der Tabelle.')],
  });
  const fileUrl = await createCsvFile(page, {
    path: `/wiki-${id}`,
    fileId: 'data.csv',
    text: CSV_FILE_TEXT,
  });
  const { blocks } = await getContent(page, contentPath);
  await patchContent(page, contentPath, {
    blocks: {
      ...blocks,
      [MAIN_REGION]: {
        '@type': PLATE_TYPE,
        value: [
          { type: 'title', children: [{ text: title }] },
          paragraph('Vor der Tabelle.'),
          {
            type: PLONE_BLOCK_TYPE,
            '@type': 'csvtable',
            url: blockUrl(fileUrl),
            children: [{ text: '' }],
          },
        ],
      },
    },
  });
  return { contentPath, fileUrl };
}

const READER = { username: 'csv-reader', password: 'csv-reader-secret' };

/** A Member who may see the published workspace but edit nothing in it. */
async function createReader(page: Page) {
  const { apiURL, authorization } = apiConfig();
  const response = await page.request.post(`${apiURL}/@users`, {
    headers: { Accept: 'application/json', Authorization: authorization },
    data: {
      ...READER,
      email: `${READER.username}@example.com`,
      roles: ['Member'],
    },
  });
  expect(response.ok()).toBeTruthy();
}

/**
 * The address of the first CSV table block as `user` (admin) gets the
 * page, made relative to the site.
 */
async function csvBlockUrlFor(
  page: Page,
  contentPath: string,
  user?: typeof READER,
) {
  const { apiURL, authorization } = apiConfig(user);
  const response = await page.request.get(`${apiURL}${contentPath}`, {
    headers: { Accept: 'application/json', Authorization: authorization },
  });
  expect(response.ok()).toBeTruthy();
  const content = await response.json();
  const block = plateRegion(content.blocks)!.value.find(
    (node: { '@type'?: string }) => node['@type'] === 'csvtable',
  );
  const url: string = block.url;
  return url.startsWith(apiURL) ? url.slice(apiURL.length) : url;
}

/** The view shows the CSV file as a table, not a message about it. */
async function expectCsvTable(page: Page) {
  const block = page.locator('main').locator('.csv-table, .csv-table-message');
  await expect(block).toBeVisible();
  // Retries while the file loads; a failure shows the block's message,
  // such as "The CSV file could not be loaded. (404)".
  await expect(block).not.toContainText(
    /Loading the CSV file|could not be loaded/,
  );
  const table = viewTable(page, 0);
  await expect(table.locator('tr')).toHaveCount(8);
  expect((await tableTexts(table))[1]).toEqual([
    'WP1 Koordination',
    '120000',
    'Beck, Clara',
  ]);
}

test.describe('Wiki tables: CSV table block', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('shows the file as a table that can be sorted and filtered', async ({
    page,
  }) => {
    const { contentPath } = await createPageWithCsvBlock(page, 'view');
    await openInView(page, contentPath);

    const table = viewTable(page, 0);
    await expect(table.locator('tr')).toHaveCount(8);
    const texts = await tableTexts(table);
    expect(texts[0]).toEqual(['Arbeitspaket', 'Budget', 'Verantwortlich']);
    expect(texts[1]).toEqual(['WP1 Koordination', '120000', 'Beck, Clara']);
    expect(texts[7]).toEqual(['WP7 Abschluss', '15000', 'Beck, Clara']);

    // Sort by budget: numbers, not strings.
    await sortButton(table, 1).click();
    expect(await columnTexts(table, 1)).toEqual([
      '15000',
      '30000',
      '45000',
      '80000',
      '95000',
      '120000',
      '250000',
    ]);

    // Filter: seven rows get the filter field.
    await filterFieldOf(table).fill('Miriam');
    await expect(table.locator('tr')).toHaveCount(3);
    expect(await columnTexts(table, 0)).toEqual([
      'WP5 Bericht',
      'WP2 Synthese',
    ]);
  });

  test('reads the file again when the page is shown', async ({ page }) => {
    const { contentPath, fileUrl } = await createPageWithCsvBlock(
      page,
      'reread',
    );
    await openInView(page, contentPath);
    await expect(viewTable(page, 0).locator('tr')).toHaveCount(8);

    await patchContent(page, fileUrl, {
      file: {
        data: Buffer.from('Name;Ort\nMiriam;Bonn\n', 'utf8').toString('base64'),
        encoding: 'base64',
        filename: 'data.csv',
        'content-type': 'text/csv',
      },
    });
    await openInView(page, contentPath);
    const table = viewTable(page, 0);
    await expect(table.locator('tr')).toHaveCount(2);
    expect(await tableTexts(table)).toEqual([
      ['Name', 'Ort'],
      ['Miriam', 'Bonn'],
    ]);
  });

  test('the slash menu inserts the block and the sidebar takes the file', async ({
    page,
  }) => {
    const { contentPath } = await createWikiPageWithValue(page, {
      contentId: 'insert',
      title: 'CSV insert',
      value: [paragraph('')],
    });
    await createCsvFile(page, {
      path: '/wiki-insert',
      fileId: 'data.csv',
      text: CSV_FILE_TEXT,
    });
    const editor = await openInEditor(page, contentPath);
    await insertWithSlashMenu(page, editor, 1, 'CSV table');
    await expect(
      page.getByText('Choose a CSV file in the sidebar.'),
    ).toBeVisible();

    await page.locator('#field-url').fill('/wiki-insert/data.csv');
    await expect(editorTable(page, 0).locator('tr')).toHaveCount(8);

    await savePage(page, contentPath);
    const table = viewTable(page, 0);
    await expect(table.locator('tr')).toHaveCount(8);
    expect((await tableTexts(table))[0]).toEqual([
      'Arbeitspaket',
      'Budget',
      'Verantwortlich',
    ]);
  });

  test('a visitor who cannot edit the file sees the table', async ({
    page,
  }) => {
    const { contentPath, fileUrl } = await createPageWithStoredCsvBlock(
      page,
      'reader',
    );
    await createReader(page);
    // The backend gives a visitor who cannot edit the file its download
    // address instead of the file's address.
    expect(await csvBlockUrlFor(page, contentPath, READER)).toBe(
      `${fileUrl}/@@download/file`,
    );

    await login(page, READER);
    await openInView(page, contentPath);
    await expectCsvTable(page);
  });

  test('a block holding the download address of the file shows the table', async ({
    page,
  }) => {
    const { contentPath, fileUrl } = await createPageWithStoredCsvBlock(
      page,
      'download',
      (path) => `${path}/@@download/file`,
    );
    expect(await csvBlockUrlFor(page, contentPath)).toBe(
      `${fileUrl}/@@download/file`,
    );

    await openInView(page, contentPath);
    await expectCsvTable(page);
  });

  test('an address outside the intranet is refused', async ({ page }) => {
    const { contentPath } = await createWikiPageWithValue(page, {
      contentId: 'external',
      title: 'CSV external',
      value: [
        {
          type: PLONE_BLOCK_TYPE,
          '@type': 'csvtable',
          url: 'https://example.org/data.csv',
          children: [{ text: '' }],
        },
      ],
    });
    await openInView(page, contentPath);
    await expect(
      page.getByText('Only CSV files inside the intranet can be shown.'),
    ).toBeVisible();
    await expect(page.locator('main table')).toHaveCount(0);
  });
});
