import { createContent } from './content';
import { pickSelectOption } from './editor';
import { login } from './login';
import { expect, test } from './test';

const OU_TITLE = 'Institute of Robotics and Mechatronics(Organisational unit)';

test.describe('Person content type', () => {
  test.describe.configure({ timeout: 30_000 });

  test.beforeEach(async ({ page }) => {
    // a logged in editor and the site root
    await login(page);
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-page',
      contentTitle: 'My Page',
    });
  });

  test('As editor I can add a location and organisational unit to person content type.', async ({
    page,
  }) => {
    await createContent(page, {
      contentType: 'Location',
      contentId: 'headquarters-bonn-page',
      contentTitle: 'Headquarters (Bonn)',
    });
    await createContent(page, {
      contentType: 'Organisational Unit',
      contentId: 'institute-of-robotics-and-mechatronics-organisational-unit',
      contentTitle: OU_TITLE,
    });

    await page.goto('/');
    await page.locator('#toolbar-add').click();
    await page.locator('#toolbar-add-person').click();
    await page.locator('input#field-first_name').fill('Dr. Ayla');
    await page.locator('input#field-last_name').fill('Demir');

    const tabs = page.locator('.formtabs.menu');
    await tabs.getByText('Categorization', { exact: true }).click();
    await pickSelectOption(page, 'location_reference', 'Headquarters (Bonn)');
    await pickSelectOption(page, 'organisational_unit_reference', OU_TITLE);

    // add a responsibility tag
    await tabs
      .getByText('Responsibilities & Expertise', { exact: true })
      .click();
    const responsibilities = page.locator('#field-responsibilities');
    await responsibilities.click();
    await responsibilities
      .locator('input')
      .pressSequentially('Project Management');
    await responsibilities.locator('input').press('Enter');
    await expect(responsibilities).toContainText('Project Management');

    const created = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        (response.request().postData() ?? '').includes('"@type":"Person"'),
    );
    await page.locator('#toolbar-save').click();
    const response = await created;
    expect(response.ok()).toBeTruthy();
    const person = (await response.json()) as {
      '@id': string;
      responsibilities: string[];
      location_reference: { title: string }[];
      organisational_unit_reference: { title: string }[];
    };
    expect(person.responsibilities).toEqual(['Project Management']);
    expect(person.location_reference.map((ref) => ref.title)).toEqual([
      'Headquarters (Bonn)',
    ]);
    expect(
      person.organisational_unit_reference.map((ref) => ref.title),
    ).toEqual([OU_TITLE]);

    // the form leaves for the view of the new person
    await expect(page).toHaveURL(new URL(person['@id']).pathname);
  });
});
