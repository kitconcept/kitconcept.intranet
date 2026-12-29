/**
 * The languages of a test: of the site, of a page and of the interface.
 *
 * What a wiki table calculates, writes and sorts follows the content
 * language: the language of the page, or the default language of the site
 * for a page without one. The interface has its own language. The test site
 * is English; the example pages of the wiki are German.
 */
import { expect, type Page } from '@playwright/test';

import { apiConfig, patchContent } from './wiki-pages';

/**
 * Makes `language` the default language of the site, which also offers the
 * `others`. The backend reset after the test undoes it.
 */
export async function setSiteLanguage(
  page: Page,
  language: string,
  others: string[] = ['en'],
) {
  const { apiURL, authorization } = apiConfig();
  const response = await page.request.patch(
    `${apiURL}/@controlpanels/language`,
    {
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: authorization,
      },
      data: {
        available_languages: [...new Set([language, ...others])],
        default_language: language,
      },
    },
  );
  expect(response.ok()).toBe(true);
}

/** Sets the language of a page. The site must offer it. */
export const setPageLanguage = (page: Page, path: string, language: string) =>
  patchContent(page, path, { language });

/** The language of the interface, whatever the site and the page have. */
export const useInterfaceLanguage = (page: Page, language: string) =>
  page.context().addCookies([
    {
      name: 'I18N_LANGUAGE',
      value: language,
      url: process.env.FRONTEND_URL || 'http://localhost:3000',
    },
  ]);

/**
 * A German site read with an English interface: the example pages of the
 * wiki, which have no language of their own, calculate and sort the German
 * way, and the tests find the controls by their English names.
 */
export async function useGermanSite(page: Page) {
  await setSiteLanguage(page, 'de');
  await useInterfaceLanguage(page, 'en');
}
