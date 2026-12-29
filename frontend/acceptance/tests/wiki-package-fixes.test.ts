/**
 * Faults of the wiki that went away when its tables, the CSV table block and
 * the history diff moved to @plone/plate and volto-plate: each test shows the
 * right behaviour in the intranet. On the code before the move each of them
 * fails, except the sum with the currency sign after the number, which is
 * there for comparison.
 *
 * Ticket: https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/668
 */
import type { Page } from '@playwright/test';

import { CSV_FILE_TEXT, createCsvFile } from '../fixtures/csv-file';
import {
  editable,
  getBlock,
  nodeText,
  type EditorNode,
} from '../fixtures/editor';
import { useGermanSite, useInterfaceLanguage } from '../fixtures/language';
import { openInEditor, openInView } from '../fixtures/pages';
import {
  cellOf,
  cellToolbar,
  chooseCalculation,
  clickCell,
  clickToolbar,
  editorTable,
  savePage,
  tableTexts,
  viewTable,
} from '../fixtures/table';
import {
  MAIN_REGION,
  createWikiPageWithValue,
  getContent,
  patchContent,
  plateRegion,
} from '../fixtures/wiki-pages';
import { login } from './login';
import { expect, test } from './test';

test.describe.configure({ timeout: 45_000 });

test.beforeEach(async ({ page }) => {
  await login(page);
});

const paragraph = (text: string): EditorNode => ({
  type: 'p',
  children: [{ text }],
});

const csvBlock = (url?: string): EditorNode => ({
  type: 'ploneBlock',
  '@type': 'csvtable',
  ...(url && { url }),
  children: [{ text: '' }],
});

/** Replaces what the page holds after its title, which makes a version. */
async function storeValue(
  page: Page,
  contentPath: string,
  value: EditorNode[],
  changeNote = '',
) {
  const { blocks } = await getContent(page, contentPath);
  const region = plateRegion(blocks)!;
  await patchContent(page, contentPath, {
    blocks: {
      ...blocks,
      [MAIN_REGION]: { ...region, value: [region.value![0], ...value] },
    },
    changeNote,
  });
}

/** A page with a CSV table block for the file `fileId` in its workspace. */
async function createCsvPage(
  page: Page,
  id: string,
  file: { fileId: string; text: string | Buffer; contentType?: string },
) {
  const { contentPath } = await createWikiPageWithValue(page, {
    contentId: id,
    title: `CSV ${id}`,
    value: [paragraph('Vor der Tabelle.')],
  });
  const fileUrl = await createCsvFile(page, { path: `/wiki-${id}`, ...file });
  await storeValue(page, contentPath, [
    paragraph('Vor der Tabelle.'),
    csvBlock(fileUrl),
  ]);
  return { contentPath, fileUrl };
}

test.describe('CSV table block', () => {
  test('shows the umlauts of a file in Windows encoding', async ({ page }) => {
    // As Excel on Windows saves "CSV (Trennzeichen-getrennt)".
    const { contentPath } = await createCsvPage(page, 'windows', {
      fileId: 'data.csv',
      text: Buffer.from('Name;Ort\r\nJürgen Weiß;Köln\r\n', 'latin1'),
    });
    await openInView(page, contentPath);
    await expect(viewTable(page, 0).locator('tr')).toHaveCount(2);
    expect(await tableTexts(viewTable(page, 0))).toEqual([
      ['Name', 'Ort'],
      ['Jürgen Weiß', 'Köln'],
    ]);
  });

  test('says that a PDF is not a CSV file', async ({ page }) => {
    const { contentPath } = await createCsvPage(page, 'pdf', {
      fileId: 'report.pdf',
      text: Buffer.from(
        '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n1 0 obj\n<< >>\nendobj\ntrailer\n<< >>\n%%EOF\n',
        'latin1',
      ),
      contentType: 'application/pdf',
    });
    await openInView(page, contentPath);
    await expect(page.getByText('The file is not a CSV file.')).toBeVisible();
    await expect(page.locator('main table')).toHaveCount(0);
  });

  test('a block without a file shows its hint in the editor only', async ({
    page,
  }) => {
    const { contentPath } = await createWikiPageWithValue(page, {
      contentId: 'csv-no-file',
      title: 'CSV no file',
      value: [paragraph('Davor.'), csvBlock(), paragraph('Danach.')],
    });
    const hint = page.getByText('Choose a CSV file in the sidebar.');
    const content = await openInView(page, contentPath);
    await expect(content.getByText('Danach.')).toBeVisible();
    await expect(hint).toHaveCount(0);

    await openInEditor(page, contentPath);
    await expect(hint).toBeVisible();
  });

  test('downloads the file once for a view', async ({ page }) => {
    const { contentPath, fileUrl } = await createCsvPage(page, 'once', {
      fileId: 'data.csv',
      text: CSV_FILE_TEXT,
    });
    const downloads: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/@@download/')) downloads.push(request.url());
    });
    await openInView(page, contentPath);
    await expect(viewTable(page, 0).locator('tr')).toHaveCount(8);
    await page.waitForLoadState('networkidle');
    expect(downloads.map((url) => new URL(url).pathname)).toEqual([
      `${fileUrl}/@@download/file`,
    ]);
  });
});

test.describe('Wiki editor', () => {
  test.beforeEach(async ({ context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  });

  /** Right-clicks the block with `text` and waits for its menu. */
  async function rightClickBlock(page: Page, text: string) {
    await editable(page)
      .getByText(text, { exact: true })
      .click({ button: 'right' });
    await expect(page.getByRole('menu')).toBeVisible();
  }

  test('a heading copied and pasted from the block menu stays a heading', async ({
    page,
  }) => {
    const { contentPath } = await createWikiPageWithValue(page, {
      contentId: 'copy-heading',
      title: 'Copy heading',
      value: [
        { type: 'h2', children: [{ text: 'Die Überschrift' }] },
        paragraph('Der letzte Absatz'),
      ],
    });
    const editorHandle = await openInEditor(page, contentPath);

    await rightClickBlock(page, 'Die Überschrift');
    await page.getByRole('menuitem', { name: 'Copy', exact: true }).click();
    await rightClickBlock(page, 'Der letzte Absatz');
    await page.getByRole('menuitem', { name: 'Paste', exact: true }).click();

    // After the title, the heading and the paragraph.
    await expect
      .poll(async () => {
        const block = await getBlock(page, editorHandle, 3);
        return block && `${block.type} ${nodeText(block)}`;
      })
      .toBe('h2 Die Überschrift');
  });
});

test.describe('Wiki tables', () => {
  const cell = (text: string, header = false): EditorNode => ({
    type: header ? 'th' : 'td',
    children: [paragraph(text)],
  });

  const amounts = (values: string[]): EditorNode => ({
    type: 'table',
    children: [
      { type: 'tr', children: [cell('Posten', true), cell('Betrag', true)] },
      ...values.map((value, index) => ({
        type: 'tr',
        children: [cell(`Posten ${index + 1}`), cell(value)],
      })),
    ],
  });

  /**
   * What the footer of the amounts shows for a calculation: in the editor,
   * and in the view of the saved page, which must be the same.
   */
  async function footerOf(
    page: Page,
    id: string,
    values: string[],
    calculation: 'Sum' | 'Average',
  ) {
    await useGermanSite(page);
    const { contentPath } = await createWikiPageWithValue(page, {
      contentId: id,
      title: `Amounts ${id}`,
      value: [amounts(values)],
    });
    await openInEditor(page, contentPath);
    const table = editorTable(page, 0);
    await clickCell(page, table, 1, 1);
    await clickToolbar(page, 'footerRow');
    await clickCell(page, table, values.length + 1, 1);
    await chooseCalculation(page, calculation);
    const footer = cellOf(table, values.length + 1, 1);
    await expect(footer).not.toHaveText('');
    const edited = await footer.innerText();

    await savePage(page, contentPath);
    await expect(cellOf(viewTable(page, 0), values.length + 1, 1)).toHaveText(
      edited,
    );
    // A no-break space reads as a space here.
    return edited.replace(/\u00a0/g, ' ');
  }

  // The sign in front of the number: "$1.200" was read with three decimals,
  // and the result had no sign.
  for (const [id, values, sum] of [
    ['dollar', ['$1.200', '$300'], '$1.500'],
    ['euro-space', ['€ 1.200', '€ 300'], '€ 1.500'],
    ['dollar-decimals', ['$1.200,50', '$300,25'], '$1.500,75'],
    ['euro-after', ['1.200 €', '300 €'], '1.500 €'],
  ] as const) {
    test(`a sum keeps the currency sign: ${values.join(' + ')}`, async ({
      page,
    }) => {
      expect(await footerOf(page, id, [...values], 'Sum')).toBe(sum);
    });
  }

  test('a sum of zero has no minus sign', async ({ page }) => {
    expect(
      await footerOf(page, 'negative-zero', ['-0,1', '-0,2', '0,3'], 'Sum'),
    ).toBe('0,0');
  });

  test('a sum keeps a unit that the cells write with different spaces', async ({
    page,
  }) => {
    // A no-break space in one cell, as pasted text often has, a space in the
    // other.
    expect(
      await footerOf(page, 'unit-spaces', ['12,50\u00a0€', '7,50 €'], 'Sum'),
    ).toBe('20,00 €');
  });

  test('an average is rounded from its exact value', async ({ page }) => {
    // Exactly 877.774,3525.
    expect(
      await footerOf(
        page,
        'average',
        ['705.669,73', '463,77', '1.977.545,72', '827.418,19'],
        'Average',
      ),
    ).toBe('877.774,353');
  });

  test('the cell toolbar is German in the German interface', async ({
    page,
  }) => {
    await useInterfaceLanguage(page, 'de');
    const { contentPath } = await createWikiPageWithValue(page, {
      contentId: 'toolbar-german',
      title: 'Toolbar German',
      value: [amounts(['1', '2', '3'])],
    });
    await openInEditor(page, contentPath);
    const table = editorTable(page, 0);
    await clickCell(page, table, 1, 1);
    const toolbar = cellToolbar(page);
    for (const label of [
      'Zeile oberhalb einfügen',
      'Zeile löschen',
      'Spalte löschen',
      'Tabelle löschen',
    ]) {
      await expect(toolbar.getByLabel(label, { exact: true })).toBeVisible();
    }
    // With several cells selected.
    await page.keyboard.press('Shift+ArrowDown');
    await expect(
      cellToolbar(page).getByLabel('Zellen verbinden', { exact: true }),
    ).toBeVisible();
    await cellToolbar(page).getByLabel('Zellrahmen', { exact: true }).click();
    await expect(
      page.getByRole('menuitemcheckbox', { name: 'Rahmen oben' }),
    ).toBeVisible();
  });
});

test.describe('Wiki Page history diff', () => {
  const words = (...children: EditorNode[]): EditorNode => ({
    id: 'p-words',
    type: 'p',
    blockWidth: 'default',
    children,
  });

  async function openDiff(
    page: Page,
    contentPath: string,
    view: 'split' | 'unified',
  ) {
    await page.goto(`${contentPath}/diff?one=0&two=1&view=${view}`, {
      waitUntil: 'networkidle',
    });
    await expect(page.locator(`.plate-diff-${view}`)).toBeVisible();
    return page.locator(`.plate-diff-${view}`);
  }

  test('a version made by a comment shows no change', async ({ page }) => {
    const { contentPath } = await createWikiPageWithValue(page, {
      contentId: 'commented',
      title: 'Commented',
      value: [words({ text: 'Some words here' })],
    });
    // The marks an inline comment leaves on the text.
    await storeValue(
      page,
      contentPath,
      [
        words(
          { text: 'Some', comment: true, comment_one: true },
          { text: ' words here' },
        ),
      ],
      'Kommentar',
    );

    for (const view of ['split', 'unified'] as const) {
      const diff = await openDiff(page, contentPath, view);
      await expect(diff.getByText('words here')).not.toHaveCount(0);
      await expect(
        diff.locator(
          'ins, del, .plate-diff-leaf, .plate-diff-block, .plate-diff-empty',
        ),
      ).toHaveCount(0);
    }
  });

  test('a change of the formatting says what changed', async ({ page }) => {
    const formatted = (bold: boolean) =>
      words(
        { text: 'Some ' },
        { text: 'words', ...(bold && { bold: true }) },
        { text: ' here' },
      );
    const { contentPath } = await createWikiPageWithValue(page, {
      contentId: 'formatted',
      title: 'Formatted',
      value: [formatted(false)],
    });
    await storeValue(page, contentPath, [formatted(true)], 'Fett');

    const diff = await openDiff(page, contentPath, 'unified');
    const changed = diff.locator('.plate-diff-update');
    await expect(changed).toHaveText('words');
    // As a tooltip and for screen readers.
    await expect(changed).toHaveAttribute('title', /^Changed · bold: /);
    await expect(changed).toHaveAttribute(
      'aria-description',
      /^Changed · bold: /,
    );
  });
});
