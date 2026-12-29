/**
 * The table demo pages in two notations, and the sites and pages to test
 * them on.
 *
 * What a wiki table calculates, writes and sorts follows the content
 * language: the language of the page, or the default language of the site
 * for a page without one. The demo pages are German ("1.455.000 €", "0,5",
 * "31.07.2026"). `ENGLISH` gives every number and date of them, and every
 * number and date the tests type or expect, as an English writer types it.
 * The demo content itself is not changed.
 */
import type { Page } from '@playwright/test';

import {
  setPageLanguage,
  setSiteLanguage,
  useInterfaceLanguage,
} from './language';
import { createTablePage, type TablePageId } from './wiki-pages';

/** German text of the table tests → the same in English notation. */
const ENGLISH: Record<string, string> = {
  // Budget table
  '180.000 €': '180,000 €',
  '420.000 €': '420,000 €',
  '650.000 €': '650,000 €',
  '95.000 €': '95,000 €',
  '110.000 €': '110,000 €',
  '92.400 €': '92,400 €',
  '268.900 €': '268,900 €',
  '471.300 €': '471,300 €',
  '31.200 €': '31,200 €',
  '58.700 €': '58,700 €',
  '87.600 €': '87,600 €',
  '151.100 €': '151,100 €',
  '178.700 €': '178,700 €',
  '63.800 €': '63,800 €',
  '51.300 €': '51,300 €',
  '1.455.000 €': '1,455,000 €',
  '922.500 €': '922,500 €',
  '532.500 €': '532,500 €',
  '200.000 €': '200,000 €',
  '1.475.000 €': '1,475,000 €',
  // Parts of amounts, as the history diff marks them
  '1.455.000': '1,455,000',
  '1.475.000': '1,475,000',
  '180.000': '180,000',
  '200.000': '200,000',
  // Hours
  '0,5': '0.5',
  '3,5': '3.5',
  '2,5': '2.5',
  '33,0': '33.0',
  '4,71': '4.71',
  '6,71': '6.71',
  '7,13': '7.13',
  '32,5 (1 übersprungen)': '32.5 (1 skipped)',
  // Dates: the day-first form is German; English pages take the ISO form
  '31.07.2026': '2026-07-31',
  '02.10.2026': '2026-10-02',
  '09.10.2026': '2026-10-09',
  '15.10.2026': '2026-10-15',
  '20.10.2026': '2026-10-20',
  '31.10.2026': '2026-10-31',
  '16.11.2026': '2026-11-16',
  '30.11.2026': '2026-11-30',
  '10.12.2026': '2026-12-10',
  '31.12.2026': '2026-12-31',
};

/**
 * A number or a date in German notation, alone in a cell: with a decimal
 * comma, with points between groups of three digits, or a date with points.
 * A sign may stand in front, and a unit (€, %) or a currency behind or in
 * front. A German number inside a longer text is not found.
 */
const SIGN = '[-+−]?';
const UNIT = '( ?(€|%|EUR|CHF|USD))?';
const CURRENCY = '((€|\\$|EUR|CHF|USD) ?)?';
const GERMAN_ONLY = new RegExp(
  [
    `^${SIGN}${CURRENCY}${SIGN}\\d[\\d.]*,\\d+${UNIT}$`,
    `^${SIGN}${CURRENCY}${SIGN}\\d{1,3}(\\.\\d{3})+${UNIT}$`,
    '^\\d{1,2}\\.\\d{1,2}\\.(\\d{2}|\\d{4})$',
  ].join('|'),
);

type Node = { text?: string; children?: Node[]; [key: string]: unknown };

const mapTexts = (value: unknown, text: (text: string) => string): unknown => {
  if (Array.isArray(value)) return value.map((item) => mapTexts(item, text));
  if (typeof value !== 'object' || value === null) return value;
  const node = value as Node;
  return Object.fromEntries(
    Object.entries(node).map(([key, item]) => [
      key,
      key === 'text' && typeof item === 'string'
        ? text(item)
        : mapTexts(item, text),
    ]),
  );
};

export type TableLanguage = {
  /** For the name of the tests. */
  name: string;
  /** Whether every test runs in it, or only those of the calculations. */
  full: boolean;
  /**
   * A text of the tests in the notation of the content: German texts are
   * given, and come back as they are or as their English counterpart.
   */
  text: (german: string) => string;
  /** The site and the interface, before a page is made. */
  prepare: (page: Page) => Promise<void>;
  /** A table demo page in this notation, with the language of the case. */
  createPage: (
    page: Page,
    id: TablePageId,
  ) => Promise<{ contentPath: string; title: string }>;
};

const german = (text: string) => text;

const english = (text: string) => {
  if (text in ENGLISH) return ENGLISH[text];
  if (GERMAN_ONLY.test(text)) {
    throw new Error(`No English notation for "${text}" in table-language.ts`);
  }
  return text;
};

const tableLanguage = ({
  name,
  full,
  notation,
  site,
  pageLanguage,
}: {
  name: string;
  full: boolean;
  notation: 'de' | 'en';
  /** The default language of the site, and the other one it offers. */
  site: 'de' | 'en';
  pageLanguage?: 'de' | 'en';
}): TableLanguage => {
  const text = notation === 'de' ? german : english;
  return {
    name,
    full,
    text,
    prepare: async (page) => {
      await setSiteLanguage(page, site, [site === 'de' ? 'en' : 'de']);
      // The tests find the controls by their English names.
      await useInterfaceLanguage(page, 'en');
    },
    createPage: async (page, id) => {
      const created = await createTablePage(page, id, (blocks) =>
        notation === 'de' ? blocks : (mapTexts(blocks, text) as typeof blocks),
      );
      if (pageLanguage) {
        await setPageLanguage(page, created.contentPath, pageLanguage);
      }
      return created;
    },
  };
};

/**
 * The cases: a page without a language takes the default language of the
 * site, both ways, and the language of a page counts before the site's.
 *
 * A German page on an English site is not among them: Volto shows a page in
 * the page's language when the interface has it, whatever the cookie says,
 * so the English names of the controls are not there. It has a test of its
 * own in `wiki-table-calc.test.ts`.
 */
export const TABLE_LANGUAGES: TableLanguage[] = [
  tableLanguage({
    name: 'German site',
    full: true,
    notation: 'de',
    site: 'de',
  }),
  tableLanguage({
    name: 'English site',
    full: true,
    notation: 'en',
    site: 'en',
  }),
  tableLanguage({
    name: 'English page on a German site',
    full: false,
    notation: 'en',
    site: 'de',
    pageLanguage: 'en',
  }),
];

/** The two sites with pages that have no language of their own. */
export const SITE_LANGUAGES = TABLE_LANGUAGES.filter(({ full }) => full);
