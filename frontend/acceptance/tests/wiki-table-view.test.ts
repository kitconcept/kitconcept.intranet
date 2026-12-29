/**
 * Wiki tables in the view: look, sorting, filtering (manual test plan of
 * https://github.com/kitconcept/kitconcept.intranet/pull/518, sections A, K,
 * L, M).
 *
 * Ticket: https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/667
 */
import { setPageLanguage, setSiteLanguage } from '../fixtures/language';
import { openInEditor, openInView } from '../fixtures/pages';
import {
  clearFilterButtonOf,
  columnTexts,
  filterCountOf,
  filterFieldOf,
  hasFilterField,
  sortButton,
  viewTable,
  editorTable,
} from '../fixtures/table';
import { SITE_LANGUAGES } from '../fixtures/table-language';
import {
  createTablePage,
  createWikiPageWithValue,
  TABLES,
} from '../fixtures/wiki-pages';
import { login } from './login';
import { expect, test } from './test';

test.describe.configure({ timeout: 30_000 });

const BUDGET = TABLES['projektbudget-2026'];
const PARTICIPANTS = TABLES['teilnehmende-konsortialtreffen'];

const OPEN_ITEMS_STORED = [
  'Lieferverzug Reaktormodul klären',
  'Protokoll KW 38 freigeben',
  'Datenmanagementplan aktualisieren',
  'Termin für die Beiratssitzung finden',
  'Katalysator-Proben nach Mailand senden',
  'Einladungen zum Workshop versenden',
  'Kostenabweichung WP3 begründen',
  'Vereinbarung mit dem Industriepartner prüfen',
];

test.describe('Wiki tables: look (A)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('tables span the content width and have a grey bold header row', async ({
    page,
  }) => {
    const { contentPath } = await createTablePage(page, 'projektbudget-2026');
    await openInView(page, contentPath);

    const table = viewTable(page, BUDGET.budget);
    await expect(table).toBeVisible();
    const widths = await table.evaluate((el) => ({
      table: el.getBoundingClientRect().width,
      block: (
        el.closest('.block-inner-container') ?? el.parentElement!
      ).getBoundingClientRect().width,
    }));
    expect(widths.table).toBeGreaterThan(widths.block * 0.95);

    const header = table.locator('tr').first().locator('th');
    await expect(header).toHaveCount(6);
    const style = await header.first().evaluate((el) => {
      const cs = getComputedStyle(el);
      const text = el.querySelector('p, span') ?? el;
      return {
        background: cs.backgroundColor,
        weight: Number(getComputedStyle(text).fontWeight),
      };
    });
    expect(style.background).not.toBe('rgba(0, 0, 0, 0)');
    expect(style.weight).toBeGreaterThanOrEqual(600);

    // Marks and links in cells survive (milestone table).
    const milestones = viewTable(page, BUDGET.milestones);
    await expect(
      milestones.getByRole('link', { name: 'Entwurf' }),
    ).toBeVisible();
    await expect(table.locator('strong').first()).toBeVisible();
  });

  test('a wide table scrolls inside the page, the page does not', async ({
    page,
  }) => {
    const { contentPath } = await createTablePage(
      page,
      'teilnehmende-konsortialtreffen',
    );
    await openInView(page, contentPath);

    const table = viewTable(page, PARTICIPANTS.attendance);
    await expect(table.locator('tr').first().locator('th')).toHaveCount(9);
    const scroll = await table.evaluate((el) => {
      const container = el.closest('.block-table__scroll') as HTMLElement;
      return {
        container: container.scrollWidth > container.clientWidth,
        page:
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      };
    });
    expect(scroll.container).toBe(true);
    expect(scroll.page).toBe(true);
  });
});

// The sorting follows the content language: on a German and on an English
// site, with the numbers written as the language writes them.
for (const language of SITE_LANGUAGES) {
  test.describe(`Wiki tables: sorting in the view (K), ${language.name}`, () => {
    /** A German text of these tests, as the content language writes it. */
    const t = language.text;

    test.beforeEach(async ({ page }) => {
      await login(page);
      await language.prepare(page);
    });

    test('dates sort as dates, empty cells last in both directions', async ({
      page,
    }) => {
      const { contentPath } = await language.createPage(
        page,
        'teilnehmende-konsortialtreffen',
      );
      await openInView(page, contentPath);
      const table = viewTable(page, PARTICIPANTS.openItems);
      const due = sortButton(table, 2);

      await due.click();
      await expect
        .poll(() => columnTexts(table, 2))
        .toEqual([
          t('02.10.2026'),
          t('09.10.2026'),
          t('15.10.2026'),
          t('20.10.2026'),
          t('31.10.2026'),
          t('16.11.2026'),
          t('30.11.2026'),
          '',
        ]);
      await expect(table.locator('th').nth(2)).toHaveAttribute(
        'aria-sort',
        'ascending',
      );

      await due.click();
      await expect
        .poll(() => columnTexts(table, 2))
        .toEqual([
          t('30.11.2026'),
          t('16.11.2026'),
          t('31.10.2026'),
          t('20.10.2026'),
          t('15.10.2026'),
          t('09.10.2026'),
          t('02.10.2026'),
          '',
        ]);
      await expect(table.locator('th').nth(2)).toHaveAttribute(
        'aria-sort',
        'descending',
      );
    });

    test('decimals sort as numbers, empty cells last', async ({ page }) => {
      const { contentPath } = await language.createPage(
        page,
        'teilnehmende-konsortialtreffen',
      );
      await openInView(page, contentPath);
      const table = viewTable(page, PARTICIPANTS.openItems);
      const effort = sortButton(table, 3);

      await effort.click();
      await expect
        .poll(() => columnTexts(table, 3))
        .toEqual([t('0,5'), '1', '2', t('3,5'), '6', '8', '12', '']);
      await effort.click();
      await expect
        .poll(() => columnTexts(table, 3))
        .toEqual(['12', '8', '6', t('3,5'), '2', '1', t('0,5'), '']);
    });

    test('amounts sort numerically, not as text', async ({ page }) => {
      const { contentPath } = await language.createPage(
        page,
        'projektbudget-2026',
      );
      await openInView(page, contentPath);
      const table = viewTable(page, BUDGET.budget);

      await sortButton(table, 2).click();
      await expect
        .poll(() => columnTexts(table, 0))
        .toEqual([
          'WP4 Dissemination',
          'WP5 Datenmanagement',
          'WP1 Koordination',
          'WP2 Katalysator-Screening',
          'WP3 Pilotanlage',
          'Gesamt',
        ]);
    });

    test('third click restores the stored order; another column starts ascending', async ({
      page,
    }) => {
      const { contentPath } = await language.createPage(
        page,
        'teilnehmende-konsortialtreffen',
      );
      await openInView(page, contentPath);
      const table = viewTable(page, PARTICIPANTS.openItems);

      for (let i = 0; i < 3; i++) await sortButton(table, 3).click();
      await expect.poll(() => columnTexts(table, 0)).toEqual(OPEN_ITEMS_STORED);
      await expect(table.locator('th').nth(3)).not.toHaveAttribute(
        'aria-sort',
        /ascending|descending/,
      );

      await sortButton(table, 3).click();
      await sortButton(table, 2).click();
      await expect(table.locator('th').nth(2)).toHaveAttribute(
        'aria-sort',
        'ascending',
      );
      await expect
        .poll(async () => (await columnTexts(table, 2))[0])
        .toBe(t('02.10.2026'));
    });

    test('sort buttons are keyboard accessible and named', async ({ page }) => {
      const { contentPath } = await language.createPage(
        page,
        'teilnehmende-konsortialtreffen',
      );
      await openInView(page, contentPath);
      const table = viewTable(page, PARTICIPANTS.openItems);

      const button = table.getByRole('button', { name: 'Sort by Fällig' });
      await button.focus();
      await page.keyboard.press('Enter');
      await expect(table.locator('th').nth(2)).toHaveAttribute(
        'aria-sort',
        'ascending',
      );
    });

    test('small tables sort without a filter; merged cells switch both off', async ({
      page,
    }) => {
      const budget = await language.createPage(page, 'projektbudget-2026');
      await openInView(page, budget.contentPath);
      const milestones = viewTable(page, BUDGET.milestones);
      await expect(milestones.locator('button.block-table__sort')).toHaveCount(
        4,
      );
      expect(await hasFilterField(milestones)).toBe(false);

      const participants = await language.createPage(
        page,
        'teilnehmende-konsortialtreffen',
      );
      await openInView(page, participants.contentPath);
      const agenda = viewTable(page, PARTICIPANTS.agenda);
      await expect(agenda.locator('td[colspan="2"]')).toHaveCount(1);
      await expect(agenda.locator('button.block-table__sort')).toHaveCount(0);
      expect(await hasFilterField(agenda)).toBe(false);
    });
  });
}

/**
 * The order of these amounts depends on the language they are read in:
 * "1.200" is 1200 in German and 1.2 in English, and "40,5" is no number in
 * English. So the tests fail when the view sorts in another language than
 * the content language. (For text there is no such pair: German and English
 * order all Latin letters, umlauts included, the same way.)
 */
const AMOUNTS = {
  de: { cells: ['1.200', '300', '40,5'], sorted: ['40,5', '300', '1.200'] },
  en: { cells: ['1,200', '300', '40.5'], sorted: ['40.5', '300', '1,200'] },
} as const;

const paragraph = (text: string) => ({ type: 'p', children: [{ text }] });

const amountsTable = (cells: readonly string[]) => ({
  type: 'table',
  children: [
    {
      type: 'tr',
      children: ['Posten', 'Betrag'].map((text) => ({
        type: 'th',
        children: [paragraph(text)],
      })),
    },
    ...cells.map((text, index) => ({
      type: 'tr',
      children: [`Posten ${index + 1}`, text].map((cell) => ({
        type: 'td',
        children: [paragraph(cell)],
      })),
    })),
  ],
});

test.describe('Wiki tables: sorting follows the content language', () => {
  for (const { name, site, pageLanguage, notation } of [
    {
      name: 'a page without a language on a German site',
      site: 'de',
      notation: 'de',
    },
    {
      name: 'a page without a language on an English site',
      site: 'en',
      notation: 'en',
    },
    {
      name: 'a German page on an English site',
      site: 'en',
      pageLanguage: 'de',
      notation: 'de',
    },
    {
      name: 'an English page on a German site',
      site: 'de',
      pageLanguage: 'en',
      notation: 'en',
    },
  ] as const) {
    test(`${name} sorts amounts in ${notation === 'de' ? 'German' : 'English'} notation`, async ({
      page,
    }) => {
      await login(page);
      await setSiteLanguage(page, site, [site === 'de' ? 'en' : 'de']);
      const { cells, sorted } = AMOUNTS[notation];
      const { contentPath } = await createWikiPageWithValue(page, {
        contentId: 'amounts',
        title: 'Amounts',
        value: [amountsTable(cells)],
      });
      if (pageLanguage) await setPageLanguage(page, contentPath, pageLanguage);

      await openInView(page, contentPath);
      const table = viewTable(page, 0);
      // By its place: the name of the button follows the interface language.
      await sortButton(table, 1).click();
      await expect.poll(() => columnTexts(table, 1)).toEqual(sorted);
      await sortButton(table, 1).click();
      await expect
        .poll(() => columnTexts(table, 1))
        .toEqual([...sorted].reverse());
    });
  }
});

test.describe('Wiki tables: filtering in the view (L)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('every word must match, case does not matter, with a row count', async ({
    page,
  }) => {
    const { contentPath } = await createTablePage(
      page,
      'teilnehmende-konsortialtreffen',
    );
    await openInView(page, contentPath);
    const table = viewTable(page, PARTICIPANTS.openItems);
    const field = filterFieldOf(table);
    const rows = () => table.locator('tr');

    const cases: [string, number][] = [
      ['offen', 4],
      ['in arbeit', 3],
      ['meier offen', 1],
      ['MEIER', 2],
    ];
    for (const [query, shown] of cases) {
      await field.fill(query);
      await expect(rows()).toHaveCount(shown + 1);
      await expect(filterCountOf(table)).toHaveText(`${shown} of 8 rows`);
    }
  });

  test('no match keeps the header row; clear button and Escape reset', async ({
    page,
  }) => {
    const { contentPath } = await createTablePage(
      page,
      'teilnehmende-konsortialtreffen',
    );
    await openInView(page, contentPath);
    const contacts = viewTable(page, PARTICIPANTS.contacts);
    const field = filterFieldOf(contacts);

    await field.fill('tu aachen');
    await expect(contacts.locator('tr')).toHaveCount(3);
    await field.fill('xyz');
    await expect(contacts.locator('tr')).toHaveCount(1);
    await expect(contacts.locator('th').first()).toHaveText('Name');

    await clearFilterButtonOf(contacts).click();
    await expect(contacts.locator('tr')).toHaveCount(8);

    await field.fill('xyz');
    await field.press('Escape');
    await expect(field).toHaveValue('');
    await expect(contacts.locator('tr')).toHaveCount(8);
  });

  test('filter and sort work together; each table filters on its own', async ({
    page,
  }) => {
    const { contentPath } = await createTablePage(
      page,
      'teilnehmende-konsortialtreffen',
    );
    await openInView(page, contentPath);
    const table = viewTable(page, PARTICIPANTS.openItems);
    const contacts = viewTable(page, PARTICIPANTS.contacts);

    await filterFieldOf(table).fill('offen');
    await sortButton(table, 2).click();
    await expect
      .poll(() => columnTexts(table, 2))
      .toEqual(['15.10.2026', '20.10.2026', '16.11.2026', '']);
    await expect(contacts.locator('tr')).toHaveCount(8);
  });
});

test.describe('Wiki tables: nothing is stored (M)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('reload and the editor show the stored order', async ({ page }) => {
    const { contentPath } = await createTablePage(
      page,
      'teilnehmende-konsortialtreffen',
    );
    await openInView(page, contentPath);
    const table = viewTable(page, PARTICIPANTS.openItems);
    await sortButton(table, 2).click();
    await filterFieldOf(table).fill('offen');
    await expect(table.locator('tr')).toHaveCount(5);

    await page.reload({ waitUntil: 'networkidle' });
    await expect(
      filterFieldOf(viewTable(page, PARTICIPANTS.openItems)),
    ).toHaveValue('');
    await expect
      .poll(() => columnTexts(viewTable(page, PARTICIPANTS.openItems), 0))
      .toEqual(OPEN_ITEMS_STORED);

    await sortButton(viewTable(page, PARTICIPANTS.openItems), 2).click();
    await openInEditor(page, contentPath);
    await expect
      .poll(() => columnTexts(editorTable(page, PARTICIPANTS.openItems), 0))
      .toEqual(OPEN_ITEMS_STORED);
  });
});
