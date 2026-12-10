import type { Page } from '@playwright/test';
import { setMailSender } from './backend';
import { blockChooser, selectInternalLink } from './editor';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

/** Adds a page in /contacts with a Contact List block listing the person. */
async function addPageWithContactList(page: Page) {
  await page.goto('/contacts');
  await page.getByLabel('Add', { exact: true }).click();
  await page.locator('#toolbar-add-document').click();

  const title = page.locator('.documentFirstHeading');
  await title.click();
  await page.keyboard.type('My Page');
  await expect(title).toHaveText('My Page');

  const chooser = await blockChooser(page);
  await chooser.getByLabel('Unfold Common blocks', { exact: true }).click();
  await chooser.locator('.content.common .button.contactList').click();

  const sidebar = page.locator('#sidebar-properties');
  await sidebar.locator('input[name="headline"]').fill('Contact');
  await selectInternalLink(
    page,
    sidebar.locator(
      '.object-list-widget [aria-labelledby^="fieldset-default-field-label-href-0"]',
    ),
    'Leonardo da Vinci',
  );

  const created = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' &&
      new URL(response.url()).pathname.endsWith('/contacts'),
  );
  await page.locator('#toolbar-save').click();
  expect((await created).ok()).toBeTruthy();
  await expect(page).toHaveURL('/contacts/my-page');
  await expect(page.locator('#page-document')).toContainText(
    'Leonardo da Vinci',
  );
}

test.describe('Contact List Block Acceptance Tests', () => {
  test.beforeEach(async ({ page }) => {
    test.slow();
    await login(page);
    await createContent(page, {
      contentType: 'Document',
      contentId: 'contacts',
      contentTitle: 'Contacts',
    });
    await createContent(page, {
      contentType: 'Person',
      contentId: 'leonardo-da-vinci',
      contentTitle: '',
      path: '/contacts',
      bodyModifier: (body) => ({
        ...body,
        first_name: 'Leonardo',
        last_name: 'da Vinci',
        contact_email: 'test@test.com',
      }),
    });
  });

  test('As editor I can add a Contact List block', async ({ page }) => {
    await addPageWithContactList(page);
  });

  test('As an editor, I can add a Contact List block, and changing the name should be reflected in the block.', async ({
    page,
  }) => {
    await addPageWithContactList(page);

    // Edit the contact's name.
    await page.goto('/contacts/leonardo-da-vinci/edit');
    await page.locator('input[name="first_name"]').fill('Leonardo Edited');
    const saved = page.waitForResponse(
      (response) =>
        response.request().method() === 'PATCH' &&
        new URL(response.url()).pathname.endsWith(
          '/contacts/leonardo-da-vinci',
        ),
    );
    await page.locator('#toolbar-save').click();
    expect((await saved).ok()).toBeTruthy();
    await expect(page).toHaveURL('/contacts/leonardo-da-vinci');

    // The Contact List block shows the new name.
    await page.goto('/contacts/my-page');
    await expect(page.locator('#page-document')).toContainText(
      'Leonardo Edited',
    );
  });

  test('As an editor, I can add a Contact List block and send a message.', async ({
    page,
  }) => {
    // Sending the message needs a sender address.
    await setMailSender(page, 'test@cypress.com');
    await addPageWithContactList(page);

    // Open the contact form.
    await page
      .locator('.block.contact-list .contact-detail')
      .getByRole('button', { name: 'Contact' })
      .click();
    const modal = page.locator('.contact-form-modal');
    await expect(modal).toBeVisible();
    await expect(page.locator('.contact-form-overlay #heading')).toContainText(
      'Contact: Write a Message',
    );

    const form = page.locator('.contact-form-container');
    await form.locator('input[name="subject"]').fill('Test Subject');
    await form
      .locator('textarea[name="message"]')
      .fill('This is a test message.');
    await form.locator('input[name="name"]').fill('John Doe');
    await form.locator('input[name="email"]').fill('johndoe@example.com');

    // Salutation
    await form.locator('.dropdown').click();
    await page
      .locator('.react-aria-Popover .react-aria-ListBoxItem')
      .getByText('Mr', { exact: true })
      .click();

    // Required consents
    await form.locator('#privacy-consent-label').click();
    await form.locator('#age-consent-label').click();

    await form.locator('button[name="submit"]').click();
    await expect(modal.locator('.contact-form legend.sent')).toContainText(
      'Your message has been successfully, delivered to "Leonardo da Vinci"',
    );
  });
});
