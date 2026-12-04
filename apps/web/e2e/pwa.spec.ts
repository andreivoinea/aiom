import { expect, test } from '@playwright/test';

test('the head icons, the manifest and its icons are served as images', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const head = page.locator('head');
  const hrefs = await head
    .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  const manifestHref = await head
    .locator('link[rel="manifest"]')
    .getAttribute('href');
  expect(manifestHref).not.toBeNull();

  const manifest = await request.get(manifestHref ?? '');
  expect(manifest.ok()).toBe(true);
  const { icons } = (await manifest.json()) as {
    icons: readonly { src: string; purpose?: string }[];
  };
  expect(icons.map((icon) => icon.purpose)).toContain('maskable');

  const all = [...hrefs, ...icons.map((icon) => icon.src)];
  expect(all.length).toBeGreaterThanOrEqual(6);
  for (const href of all) {
    const response = await request.get(href ?? '');
    expect(response.ok(), href ?? '').toBe(true);
    expect(response.headers()['content-type'], href ?? '').toMatch(/^image\//);
  }
});
