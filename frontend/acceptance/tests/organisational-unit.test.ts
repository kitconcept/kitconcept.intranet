import { createContent } from './content';
import { createUser } from './backend';
import {
  addReferenceListing,
  pickSelectOption,
  save,
  saveNewContent,
} from './editor';
import { login } from './login';
import { expect, test } from './test';

const OU_ID = 'institute-of-robotics-and-mechatronics-organisational-unit';
const OU_TITLE = 'Institute of Robotics and Mechatronics(Organisational unit)';

test.describe('Organisational Unit content type', () => {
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

  test('As editor I can add a organisational unit content type', async ({
    page,
  }) => {
    await page.goto('/');
    await page.locator('#toolbar-add').click();
    await page.locator('#toolbar-add-organisational-unit').click();
    const title = page.locator('.block.title [contenteditable="true"]');
    await title.fill(OU_TITLE);
    await expect(title).toHaveText(OU_TITLE);
    await saveNewContent(page, new RegExp(`/${OU_ID}$`));
    await expect(page.getByRole('heading', { name: OU_TITLE })).toBeVisible();
  });

  test('As editor I can add a organisational unit to Document content type and find it in listing block', async ({
    page,
  }) => {
    await createContent(page, {
      contentType: 'Organisational Unit',
      contentId: OU_ID,
      contentTitle: OU_TITLE,
    });
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-second-page',
      contentTitle: 'My Second Page',
    });

    await page.goto('/my-page/edit');
    await pickSelectOption(page, 'organisational_unit_reference', OU_TITLE);
    await save(page);

    await page.goto('/my-second-page/edit');
    await addReferenceListing(page, {
      criterion: 'Organisational Unit',
      value: OU_TITLE,
    });
    // verify before save
    await expect(
      page.locator('.block.listing .listing-item').first(),
    ).toContainText('My Page');

    await save(page);
    await expect(
      page.locator('#page-document .listing-item').first(),
    ).toContainText('My Page');
  });

  test('As normal user I should not be able to add organisational unit and location content type', async ({
    page,
  }) => {
    // The Cypress spec created this user through the Users control panel;
    // the control panel is not what is tested here, so it is created
    // through the API with the same global roles.
    await createUser(page, {
      username: 'test',
      password: 'password',
      fullname: 'Test User',
      email: 'test@test.com',
      roles: ['Contributor', 'Editor', 'Reader', 'Reviewer'],
    });
    await page.context().clearCookies({ name: 'auth_token' });
    await login(page, { username: 'test', password: 'password' });

    await page.goto('/');
    await page.locator('#toolbar-add').click();
    const menu = page.locator('.toolbar-content.show .pastanaga-menu-list');
    await expect(menu.getByText('Page', { exact: true })).toBeVisible();
    await expect(menu.getByText('Location', { exact: true })).toHaveCount(0);
    await expect(
      menu.getByText('Organisational Unit', { exact: true }),
    ).toHaveCount(0);
  });
});
