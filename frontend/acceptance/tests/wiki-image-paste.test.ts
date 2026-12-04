/**
 * A document with images pasted from LibreOffice: its HTML links the images
 * to temporary files, their data comes from the RTF on the clipboard.
 * https://gitlab.kitconcept.io/kitconcept/distribution-kitconcept-intranet/-/work_items/893
 */
import type { Page, Request, Route } from '@playwright/test';
import { getEditorHandle, setSelection } from '@platejs/playwright';

import { createWikiPageWithValue } from '../fixtures/wiki-pages';
import { login } from './login';
import { waitForPlateEditorReady } from './plate';
import { expect, test } from './test';

// A 1x1 PNG.
const PNG_HEX =
  '89504e470d0a1a0a0000000d49484452000000010000000108040000' +
  '00b51c0c020000000b4944415478da63fcff1f0002eb01f569d252cf' +
  '0000000049454e44ae426082';

const IMAGE_COUNT = 5;

/**
 * The clipboard of LibreOffice Writer for a text with `count` images:
 * different pictures (a byte after the end of the PNG tells them apart), or
 * the same picture `count` times.
 */
function libreOfficeClipboard(count: number, { samePicture = false } = {}) {
  const numbers = Array.from({ length: count }, (_, i) => i + 1);
  const html =
    '<html><head><meta name="generator" content="LibreOffice"/></head><body>' +
    numbers
      .map(
        (n) =>
          `<p>Paragraph ${n}</p><p><img src="file:///tmp/lu1234.tmp/lu${n}.tmp" name="Image${n}" alt="Image${n}"/></p>`,
      )
      .join('') +
    '</body></html>';
  const rtf =
    '{\\rtf1\\ansi ' +
    numbers
      .map(
        (n) =>
          `\\pard Paragraph ${n}\\par {\\*\\shppict{\\pict{\\*\\picprop{\\sp{\\sn wzName}{\\sv Image${n}}}}\\pngblip\n${PNG_HEX}${samePicture ? '' : n.toString(16).padStart(2, '0')}}}\\par `,
      )
      .join('') +
    '}';
  const plain = numbers.map((n) => `Paragraph ${n}`).join('\n');
  return { html, rtf, plain };
}

async function pasteClipboard(
  page: Page,
  clipboard: { html: string; rtf: string; plain: string },
) {
  await page
    .locator('.slate-editor[data-slate-editor]')
    .evaluate((element, { html, rtf, plain }) => {
      const dataTransfer = new DataTransfer();
      dataTransfer.setData('text/plain', plain);
      dataTransfer.setData('text/html', html);
      if (rtf) dataTransfer.setData('text/rtf', rtf);
      element.dispatchEvent(
        new InputEvent('beforeinput', {
          inputType: 'insertFromPaste',
          dataTransfer,
          bubbles: true,
          cancelable: true,
        }),
      );
    }, clipboard);
}

/** Holds the image uploads until `release()`. */
async function holdImageUploads(page: Page) {
  const held: Route[] = [];
  let released = false;
  await page.route('**/++api++/**', async (route) => {
    const request = route.request();
    const isImageUpload =
      request.method() === 'POST' &&
      request.postData()?.includes('"@type":"Image"') === true;
    if (!isImageUpload || released) return route.continue();
    held.push(route);
  });
  return {
    held,
    release: async () => {
      released = true;
      await Promise.all(held.splice(0).map((route) => route.continue()));
    },
  };
}

async function imageUrls(page: Page) {
  const editorHandle = await getEditorHandle(
    page,
    page.locator('.slate-editor[data-slate-editor]'),
  );
  return editorHandle.evaluate((editor: any) =>
    editor.children
      .filter((node: Record<string, unknown>) => node['@type'] === 'plateimage')
      .map((node: Record<string, unknown>) => node.url as string),
  );
}

test.setTimeout(60_000);

test('Pasted LibreOffice images upload one at a time, and the page saves only once they are uploaded', async ({
  page,
}) => {
  await login(page);
  const { contentPath } = await createWikiPageWithValue(page, {
    contentId: 'libreoffice-paste',
    title: 'LibreOffice paste',
    value: [{ type: 'p', children: [{ text: '' }] }],
  });
  await page.goto(`${contentPath}/edit`, { waitUntil: 'networkidle' });
  await waitForPlateEditorReady(page);

  const editorHandle = await getEditorHandle(
    page,
    page.locator('.slate-editor[data-slate-editor]'),
  );
  await setSelection(page, editorHandle, {
    anchor: { path: [1, 0], offset: 0 },
    focus: { path: [1, 0], offset: 0 },
  });

  // How many image uploads run at the same time, over the whole test.
  let inFlight = 0;
  let mostInFlight = 0;
  const isImageUpload = (request: Request) =>
    request.method() === 'POST' &&
    request.postData()?.includes('"@type":"Image"') === true;
  page.on('request', (request) => {
    if (!isImageUpload(request)) return;
    inFlight += 1;
    mostInFlight = Math.max(mostInFlight, inFlight);
  });
  for (const event of ['requestfinished', 'requestfailed'] as const) {
    page.on(event, (request) => {
      if (isImageUpload(request)) inFlight -= 1;
    });
  }

  const uploads = await holdImageUploads(page);
  await pasteClipboard(page, libreOfficeClipboard(IMAGE_COUNT));

  // Every image shows its picture from the RTF, as a blob URL (no base64
  // data in the page), and only one upload starts.
  await expect.poll(() => imageUrls(page)).toHaveLength(IMAGE_COUNT);
  for (const url of await imageUrls(page)) expect(url).toMatch(/^blob:/);
  await expect.poll(() => uploads.held.length).toBe(1);
  await expect(
    page.locator('.Toastify__toast', {
      hasText: `0 of ${IMAGE_COUNT} done`,
    }),
  ).toBeVisible();

  // No saving while the images upload.
  await page.locator('#toolbar-save').click();
  await expect(
    page.locator('.Toastify__toast', {
      hasText: 'Images are still uploading',
    }),
  ).toBeVisible();
  expect(new URL(page.url()).pathname).toBe(`${contentPath}/edit`);

  await uploads.release();
  await expect
    .poll(async () =>
      (await imageUrls(page)).filter((url: string) => url.startsWith('/')),
    )
    .toHaveLength(IMAGE_COUNT);
  await expect(
    page.locator('.Toastify__toast', {
      hasText: `${IMAGE_COUNT} images uploaded`,
    }),
  ).toBeVisible();

  await page.locator('#toolbar-save').click();
  await page.waitForURL(contentPath, { waitUntil: 'load', timeout: 30_000 });

  const saved = await (
    await page.request.get(`/++api++${contentPath}`, {
      headers: { Accept: 'application/json' },
    })
  ).json();
  expect(mostInFlight).toBe(1);
  const blocks = JSON.stringify(saved.blocks);
  expect(blocks.match(/"plateimage"/g)).toHaveLength(IMAGE_COUNT);
  expect(blocks).not.toContain('blob:');
  expect(blocks).not.toContain('data:image');
});

test('A pasted image whose upload hits a ZODB ConflictError is uploaded again', async ({
  page,
}) => {
  await login(page);
  const { contentPath } = await createWikiPageWithValue(page, {
    contentId: 'conflict-paste',
    title: 'Conflict paste',
    value: [{ type: 'p', children: [{ text: '' }] }],
  });
  await page.goto(`${contentPath}/edit`, { waitUntil: 'networkidle' });
  await waitForPlateEditorReady(page);

  const editorHandle = await getEditorHandle(
    page,
    page.locator('.slate-editor[data-slate-editor]'),
  );
  await setSelection(page, editorHandle, {
    anchor: { path: [1, 0], offset: 0 },
    focus: { path: [1, 0], offset: 0 },
  });

  // The first upload fails the way Plone answers when Zope's own retries of
  // a ConflictError run out.
  let uploads = 0;
  await page.route('**/++api++/**', async (route) => {
    const request = route.request();
    const isImageUpload =
      request.method() === 'POST' &&
      request.postData()?.includes('"@type":"Image"') === true;
    if (isImageUpload && ++uploads === 1) {
      return route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          type: 'ConflictError',
          message: 'database conflict error',
        }),
      });
    }
    return route.continue();
  });

  await pasteClipboard(page, libreOfficeClipboard(2));

  await expect
    .poll(async () =>
      (await imageUrls(page)).filter((url: string) => url.startsWith('/')),
    )
    .toHaveLength(2);
  expect(uploads).toBe(3);
  await expect(
    page.locator('.Toastify__toast', { hasText: '2 images uploaded' }),
  ).toBeVisible();
  await expect(
    page.locator('.Toastify__toast', { hasText: 'could not be uploaded' }),
  ).toHaveCount(0);
});

test('An image whose upload failed is not saved when undo brings it back', async ({
  page,
}) => {
  await login(page);
  const { contentPath } = await createWikiPageWithValue(page, {
    contentId: 'undo-failed-paste',
    title: 'Undo failed paste',
    value: [{ type: 'p', children: [{ text: '' }] }],
  });
  await page.goto(`${contentPath}/edit`, { waitUntil: 'networkidle' });
  await waitForPlateEditorReady(page);

  const editor = page.locator('.slate-editor[data-slate-editor]');
  const editorHandle = await getEditorHandle(page, editor);
  await setSelection(page, editorHandle, {
    anchor: { path: [1, 0], offset: 0 },
    focus: { path: [1, 0], offset: 0 },
  });

  // The upload fails with an error that is not retried.
  await page.route('**/++api++/**', async (route) => {
    const request = route.request();
    if (
      request.method() === 'POST' &&
      request.postData()?.includes('"@type":"Image"') === true
    ) {
      return route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ type: 'KeyError', message: 'image' }),
      });
    }
    return route.continue();
  });

  await pasteClipboard(page, libreOfficeClipboard(1));
  await expect(
    page.locator('.Toastify__toast', { hasText: 'could not be uploaded' }),
  ).toBeVisible();
  await expect.poll(() => imageUrls(page)).toHaveLength(0);

  // Undo brings the image back, with the blob URL of this browser tab.
  await editor.focus();
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => imageUrls(page)).toHaveLength(1);
  expect((await imageUrls(page))[0]).toMatch(/^blob:/);

  await page.locator('#toolbar-save').click();
  await expect(
    page.locator('.Toastify__toast', {
      hasText: '1 image in the page was not uploaded. Delete it',
    }),
  ).toBeVisible();
  expect(new URL(page.url()).pathname).toBe(`${contentPath}/edit`);
});

test('An image that occurs several times in a paste is uploaded once', async ({
  page,
}) => {
  await login(page);
  const { contentPath } = await createWikiPageWithValue(page, {
    contentId: 'repeated-image-paste',
    title: 'Repeated image paste',
    value: [{ type: 'p', children: [{ text: '' }] }],
  });
  await page.goto(`${contentPath}/edit`, { waitUntil: 'networkidle' });
  await waitForPlateEditorReady(page);

  const editorHandle = await getEditorHandle(
    page,
    page.locator('.slate-editor[data-slate-editor]'),
  );
  await setSelection(page, editorHandle, {
    anchor: { path: [1, 0], offset: 0 },
    focus: { path: [1, 0], offset: 0 },
  });

  let uploads = 0;
  page.on('request', (request) => {
    if (
      request.method() === 'POST' &&
      request.postData()?.includes('"@type":"Image"') === true
    ) {
      uploads += 1;
    }
  });

  // A web page or Word document with the same image three times, as a data
  // URL (Word's images arrive as data URLs).
  const png = Buffer.from(PNG_HEX, 'hex').toString('base64');
  const html = [1, 2, 3]
    .map(
      (n) =>
        `<p>Paragraph ${n}</p><p><img src="data:image/png;base64,${png}" alt="Logo"/></p>`,
    )
    .join('');
  await pasteClipboard(page, { html, rtf: '', plain: 'Paragraphs' });

  await expect
    .poll(async () =>
      (await imageUrls(page)).filter((url: string) => url.startsWith('/')),
    )
    .toHaveLength(3);
  const urls = await imageUrls(page);
  expect(new Set(urls).size).toBe(1);
  expect(uploads).toBe(1);
});

test('A picture that occurs several times in a LibreOffice paste is uploaded once', async ({
  page,
}) => {
  await login(page);
  const { contentPath } = await createWikiPageWithValue(page, {
    contentId: 'repeated-picture-paste',
    title: 'Repeated picture paste',
    value: [{ type: 'p', children: [{ text: '' }] }],
  });
  await page.goto(`${contentPath}/edit`, { waitUntil: 'networkidle' });
  await waitForPlateEditorReady(page);

  const editorHandle = await getEditorHandle(
    page,
    page.locator('.slate-editor[data-slate-editor]'),
  );
  await setSelection(page, editorHandle, {
    anchor: { path: [1, 0], offset: 0 },
    focus: { path: [1, 0], offset: 0 },
  });

  let uploads = 0;
  page.on('request', (request) => {
    if (
      request.method() === 'POST' &&
      request.postData()?.includes('"@type":"Image"') === true
    ) {
      uploads += 1;
    }
  });

  // A logo on every page: the same picture three times in the RTF.
  await pasteClipboard(page, libreOfficeClipboard(3, { samePicture: true }));

  await expect
    .poll(async () =>
      (await imageUrls(page)).filter((url: string) => url.startsWith('/')),
    )
    .toHaveLength(3);
  expect(new Set(await imageUrls(page)).size).toBe(1);
  expect(uploads).toBe(1);
});
