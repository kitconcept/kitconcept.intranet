import { expect, type Page, test } from '@playwright/test';

// Shared helpers of the visual tests of the intranet's example content. The
// pages are read-only (nothing is created or reset), and every test visits
// them as an anonymous user.

// Desktop and mobile only: the pages are long and full of photos, so every
// viewport adds about 50-150 MB to the baselines.
export const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 1000 },
  { name: 'mobile', width: 375, height: 667 },
] as const;

/** `/qa/block/grid-block/text` → `grid-block-text` */
export function slug(path: string, prefix: string) {
  return path.replace(prefix, '').replace(/^\//, '').replace(/\//g, '-');
}

/**
 * Waits until the page stops changing. `networkidle` alone isn't enough on a
 * slow machine (CI): after hydration, listing and search blocks query the
 * catalog again and re-render their results, with new lazy images. So, until
 * the page looks the same twice in a row a second apart: wait for the network,
 * load every image eagerly (a full-page screenshot enlarges the viewport,
 * which would otherwise start loading the lazy ones between the two shots of
 * the stability check), and wait for the fonts.
 */
async function waitForSettledPage(page: Page) {
  let previous = '';
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    await page.waitForLoadState('networkidle');
    const current = await page.evaluate(async () => {
      const images = Array.from(document.images);
      for (const image of images) image.loading = 'eager';
      await Promise.all(
        images.map((image) =>
          image.complete
            ? undefined
            : new Promise((resolve) => {
                image.addEventListener('load', resolve, { once: true });
                image.addEventListener('error', resolve, { once: true });
              }),
        ),
      );
      await document.fonts.ready;
      return JSON.stringify([
        document.documentElement.scrollHeight,
        images.map((image) => image.currentSrc),
      ]);
    });
    if (current === previous) return;
    previous = current;
    await page.waitForTimeout(1_000);
  }
  throw new Error('The page kept changing for 30s');
}

/**
 * Opens `path` and compares the whole page with the baseline `name`.
 * Embedded third-party content (videos, maps) is masked: it changes on its
 * own and is not ours.
 */
export async function expectPageScreenshot(
  page: Page,
  path: string,
  name: string,
) {
  await page.goto(path, { waitUntil: 'networkidle' });
  await expect(page.locator('#main')).toBeVisible();
  await waitForSettledPage(page);
  // Move the pointer away, so hover styles don't leak into the screenshot.
  await page.mouse.move(0, 0);
  await expect(page).toHaveScreenshot(name, {
    fullPage: true,
    mask: [page.locator('iframe')],
    // Some pages (e.g. /qa/block/grid-block/listing) are very long, and the
    // two shots of the stability check take longer than the default 10s.
    timeout: 30_000,
  });
}

/** Declares one screenshot test per path and viewport. */
export function describePages(
  title: string,
  paths: string[],
  prefix: string,
  namePrefix: string,
) {
  test.describe(title, () => {
    for (const path of paths) {
      for (const viewport of VIEWPORTS) {
        test(`${path} (${viewport.name})`, async ({ page }) => {
          await page.setViewportSize(viewport);
          await expectPageScreenshot(
            page,
            path,
            `${namePrefix}-${slug(path, prefix)}-${viewport.name}.png`,
          );
        });
      }
    }
  });
}
