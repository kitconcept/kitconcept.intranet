import type { Page } from '@playwright/test';
import {
  activateSolr,
  clearSolr,
  createContentUID,
  createPerson,
} from './backend';
import { login } from './login';
import { expect, test } from './test';

// Tests for the Persons search tab and its condition facets.
//
// Functionally, these tests belong to kitconcept.solr. However,
// kitconcept.solr does not contain a Person content type and does not
// configure a search tab with condition facets by default, so it cannot
// self-contain these tests. kitconcept.intranet provides the Person type
// and configures the Persons search tab with condition facets
// (see profiles/solr/registry/kitconcept.solr.interfaces.IKitconceptSolrSettings.xml),
// so the tests live here for now.
//
// The Solr connection parameters come from the COLLECTIVE_SOLR_* environment
// variables (docker compose setup) or the registry defaults (local setup,
// Solr listening on localhost:8983). Only the activation is needed here.

const PERSONS_TAB = 5;

const results = (page: Page) => page.locator('.tileItem.personResultItem');
const headlines = (page: Page) => page.locator('.tileItem .tileHeadline');
const facet = (page: Page, name: string) =>
  page.locator('.searchConditionsField').filter({
    has: page.locator('.searchConditionsFieldHeader', { hasText: name }),
  });
const facetValues = (page: Page, name: string) =>
  facet(page, name).locator('.searchConditionsValue');
const facetValue = (page: Page, name: string, value: string) =>
  facetValues(page, name).filter({ hasText: value });
const toggleFacetValue = (page: Page, name: string, value: string) =>
  facetValue(page, name, value)
    .locator('.searchConditionsCheckbox .checkbox')
    .click();

async function expectHeadlines(page: Page, names: string[]) {
  for (const name of names) {
    await expect(headlines(page).filter({ hasText: name })).toHaveCount(1);
  }
}

test.describe('Search Acceptance Tests (Persons tab with condition facets)', () => {
  test.describe.configure({ timeout: 60_000 });

  test.beforeEach(async ({ page }) => {
    await activateSolr(page);

    // referenced content
    const bonn = await createContentUID(page, 'Location', 'bonn', 'Bonn');
    const berlin = await createContentUID(page, 'Location', 'berlin', 'Berlin');
    const robotics = await createContentUID(
      page,
      'Organisational Unit',
      'robotics-institute',
      'Robotics Institute',
    );
    const administration = await createContentUID(
      page,
      'Organisational Unit',
      'administration-office',
      'Administration Office',
    );

    // persons
    await createPerson(page, {
      id: 'ayla-demir',
      firstName: 'Ayla',
      lastName: 'Demir',
      building: 'Building A',
      room: '101',
      responsibilities: ['Project Management'],
      locationUID: bonn,
      organisationalUnitUID: robotics,
    });
    await createPerson(page, {
      id: 'bob-miller',
      firstName: 'Bob',
      lastName: 'Miller',
      building: 'Building A',
      room: '102',
      responsibilities: ['Onboarding'],
      locationUID: berlin,
      organisationalUnitUID: administration,
    });
    await createPerson(page, {
      id: 'carla-schmidt',
      firstName: 'Carla',
      lastName: 'Schmidt',
      building: 'Building B',
      room: '101',
      responsibilities: ['Project Management', 'Onboarding'],
      locationUID: bonn,
      organisationalUnitUID: robotics,
    });

    await login(page);
  });

  test.afterEach(async ({ page }) => {
    await clearSolr(page.request);
  });

  test('Persons tab shows person results', async ({ page }) => {
    await page.goto('/search');

    // The Persons tab is shown with the number of persons found
    const tabs = page.locator('.searchTab');
    await expect(tabs).toHaveCount(6);
    const personsTab = tabs.nth(PERSONS_TAB);
    await expect(personsTab).toContainText('Persons');
    await expect(personsTab.locator('.searchCounter')).toHaveText('3');

    // Select the Persons tab
    await personsTab.click();
    await expect(personsTab).toHaveClass(/\bactive\b/);

    // Persons are rendered with the person result view
    await expect(results(page)).toHaveCount(3);
    await expectHeadlines(page, ['Ayla Demir', 'Bob Miller', 'Carla Schmidt']);

    // Persons can be found by their name
    await page.goto(`/search?SearchableText=Demir&group_select=${PERSONS_TAB}`);
    await expect(page.locator('.total-bar .results')).toContainText('1');
    await expectHeadlines(page, ['Ayla Demir']);
  });

  test('Persons tab shows condition facets', async ({ page }) => {
    await page.goto(`/search?group_select=${PERSONS_TAB}`);

    // All configured facet fields are shown, in the configured order
    const headers = page.locator(
      '.searchConditionsField .searchConditionsFieldHeader',
    );
    await expect(headers).toHaveCount(5);
    const expectedHeaders = [
      'Building',
      'Room',
      'Responsibilities',
      'Location',
      'Organisational Unit',
    ];
    for (const [index, header] of expectedHeaders.entries()) {
      await expect(headers.nth(index)).toContainText(header);
    }

    // Values are sorted by count, then alphabetically, with counters
    const building = facetValues(page, 'Building');
    await expect(building).toHaveCount(2);
    await expect(building.nth(0)).toContainText('Building A');
    await expect(
      building.nth(0).locator('.searchConditionsCounter'),
    ).toHaveText('2');
    await expect(building.nth(1)).toContainText('Building B');
    await expect(
      building.nth(1).locator('.searchConditionsCounter'),
    ).toHaveText('1');

    // Vocabulary based facets show the title of the referenced object,
    // not its UID
    const location = facetValues(page, 'Location');
    await expect(location).toHaveCount(2);
    await expect(location.nth(0)).toContainText('Bonn');
    await expect(
      location.nth(0).locator('.searchConditionsCounter'),
    ).toHaveText('2');
    await expect(location.nth(1)).toContainText('Berlin');
    const unit = facetValues(page, 'Organisational Unit');
    await expect(unit.nth(0)).toContainText('Robotics Institute');
    await expect(unit.nth(1)).toContainText('Administration Office');

    // The facets are only shown on the Persons tab
    const firstTab = page.locator('.searchTab').nth(0);
    await firstTab.click();
    await expect(firstTab).toHaveClass(/\bactive\b/);
    await expect(page.locator('.searchConditionsField')).toHaveCount(0);
  });

  test('Filter with condition facets', async ({ page }) => {
    await page.goto(`/search?group_select=${PERSONS_TAB}`);
    await expect(results(page)).toHaveCount(3);

    // Filter by a condition
    await toggleFacetValue(page, 'Building', 'Building A');
    await expect(results(page)).toHaveCount(2);
    await expectHeadlines(page, ['Ayla Demir', 'Bob Miller']);

    // Conditions on different fields are combined with AND
    await toggleFacetValue(page, 'Room', '102');
    await expect(results(page)).toHaveCount(1);
    await expectHeadlines(page, ['Bob Miller']);

    // Unchecking a condition restores the previous results
    await toggleFacetValue(page, 'Room', '102');
    await expect(results(page)).toHaveCount(2);

    // Conditions on the same field are combined with OR
    await toggleFacetValue(page, 'Building', 'Building B');
    await expect(results(page)).toHaveCount(3);
  });

  test('Filter with a vocabulary based condition facet', async ({ page }) => {
    await page.goto(`/search?group_select=${PERSONS_TAB}`);
    await expect(results(page)).toHaveCount(3);

    await toggleFacetValue(page, 'Location', 'Bonn');
    await expect(results(page)).toHaveCount(2);
    await expectHeadlines(page, ['Ayla Demir', 'Carla Schmidt']);
  });

  test('Facet conditions are preserved in the URL', async ({ page }) => {
    await page.goto(`/search?group_select=${PERSONS_TAB}`);
    await expect(results(page)).toHaveCount(3);

    await toggleFacetValue(page, 'Building', 'Building A');
    await expect(results(page)).toHaveCount(2);
    await expect(page).toHaveURL(/facet_conditions=/);

    // Reloading the page restores the tab and the conditions
    await page.reload();
    await expect(page.locator('.searchTab').nth(PERSONS_TAB)).toHaveClass(
      /\bactive\b/,
    );
    await expect(results(page)).toHaveCount(2);
    await expect(
      facetValue(page, 'Building', 'Building A').locator(
        'input[type="checkbox"]',
      ),
    ).toBeChecked();
  });

  test('Show more facet values', async ({ page }) => {
    // Create persons so that the Room facet has more than 5 values
    for (const [id, firstName, lastName, room] of [
      ['dora-ellis', 'Dora', 'Ellis', '201'],
      ['emil-fischer', 'Emil', 'Fischer', '202'],
      ['greta-huber', 'Greta', 'Huber', '301'],
      ['ivan-jonas', 'Ivan', 'Jonas', '302'],
    ]) {
      await createPerson(page, {
        id,
        firstName,
        lastName,
        building: 'Building C',
        room,
      });
    }

    await page.goto(`/search?group_select=${PERSONS_TAB}`);
    await expect(results(page)).toHaveCount(7);

    // Only the first 5 values are shown
    const room = facetValues(page, 'Room');
    const showMore = facet(page, 'Room').locator('.showMoreIndicator');
    await expect(room).toHaveCount(5);
    await expect(showMore).toContainText('Show more');

    // Show all values
    await showMore.click();
    await expect(room).toHaveCount(6);
    await expect(room.filter({ hasText: '302' })).toHaveCount(1);

    // Show less values again
    await expect(showMore).toContainText('Show less');
    await showMore.click();
    await expect(room).toHaveCount(5);
  });

  test('Search in the facet values', async ({ page }) => {
    await page.goto(`/search?group_select=${PERSONS_TAB}`);
    await expect(results(page)).toHaveCount(3);

    // Non-vocabulary fields offer a text filter for their values
    await facet(page, 'Building')
      .locator('.searchConditionsFieldSearch input')
      .fill('a');
    const building = facetValues(page, 'Building');
    await expect(building).toHaveCount(1);
    await expect(building).toContainText('Building A');

    // Vocabulary based fields do not offer the text filter
    await expect(
      facet(page, 'Location').locator('.searchConditionsFieldSearch'),
    ).toHaveCount(0);
  });
});
