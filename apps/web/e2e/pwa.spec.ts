import { expect, test } from '@playwright/test';

interface ManifestIcon {
  readonly src: string;
  readonly sizes: string;
  readonly purpose?: string;
}

/** A PNG's `<width>x<height>`, read from its IHDR chunk. */
const pngSize = (body: Buffer) =>
  `${String(body.readUInt32BE(16))}x${String(body.readUInt32BE(20))}`;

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
  const { display, icons } = (await manifest.json()) as {
    display: string;
    icons: readonly ManifestIcon[];
  };
  // Chromium installs a standalone app only with regular 192px and 512px icons.
  expect(display).toBe('standalone');
  const regular = icons.filter((icon) =>
    (icon.purpose ?? 'any').split(' ').includes('any'),
  );
  expect(regular.map((icon) => icon.sizes)).toEqual(
    expect.arrayContaining(['192x192', '512x512']),
  );
  expect(icons.map((icon) => icon.purpose)).toContain('maskable');

  for (const icon of icons) {
    const response = await request.get(icon.src);
    expect(response.ok(), icon.src).toBe(true);
    expect(response.headers()['content-type'], icon.src).toBe('image/png');
    expect(pngSize(await response.body()), icon.src).toBe(icon.sizes);
  }
  expect(hrefs.length).toBeGreaterThanOrEqual(2);
  for (const href of hrefs) {
    const response = await request.get(href ?? '');
    expect(response.ok(), href ?? '').toBe(true);
    expect(response.headers()['content-type'], href ?? '').toMatch(/^image\//);
  }
});
