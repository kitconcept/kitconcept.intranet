import { createContent } from './content';
import { setMailSender } from './backend';
import { save } from './editor';
import { login } from './login';
import { expect, test } from './test';

test.describe('Feedback form', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await createContent(page, {
      contentType: 'Document',
      contentId: 'my-page',
      contentTitle: 'My Page',
    });
  });

  test('Add feedback form', async ({ page }) => {
    test.slow();
    // Sending the feedback needs a sender address.
    await setMailSender(page, 'test@cypress.com');

    // Add the feedback person.
    await page.goto('/my-page');
    await page.locator('#toolbar-add').click();
    await page.locator('#toolbar-add-person').click();
    await page.locator('input#field-first_name').fill('Dr. Ayla');
    await page.locator('input#field-last_name').fill('Demir');
    await page
      .locator('.formtabs.menu')
      .getByText('Contact Information', { exact: true })
      .click();
    await page.locator('#field-contact_email').fill('aylademir@test.com');
    const created = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        new URL(response.url()).pathname.endsWith('/my-page'),
    );
    await page.locator('#toolbar-save').click();
    expect((await created).ok()).toBeTruthy();
    await expect(page).toHaveURL(/\/my-page\/[^/]+$/);

    // Set it as the page's feedback person.
    await page.goto('/my-page/edit');
    const field = page.locator('.field-wrapper-feedback_person');
    await field.click();
    await field.locator('.react-select__input input').fill('Dr.');
    await field
      .locator('.react-select__menu .react-select__option')
      .getByText('Dr. Ayla Demir')
      .click();
    await save(page);

    // Send feedback from the page's feedback form.
    await page.goto('/my-page/feedback-form');
    const form = page.locator('.feedback-form');
    await form.locator('textarea[name="feedback"]').fill('Test feedback');
    await form.locator('input[name="name"]').fill('Test Name');
    await form.locator('input[name="email"]').fill('test@test.com');
    const sent = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        response.url().endsWith('/@contact-form-feedback'),
    );
    await page.locator('.feedback-form-buttons .send-button').click();
    expect((await sent).ok()).toBeTruthy();
    // After sending, the form returns to the page.
    await expect(page).toHaveURL(/\/my-page$/);
    await expect(page.locator('h1.documentFirstHeading')).toContainText(
      'My Page',
    );
  });
});
