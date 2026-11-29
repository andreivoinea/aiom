import { expect, type Page, test } from '@playwright/test';

/** A synthetic export; time 46000.5 is 2025-12-09 12:00. */
const exportText = JSON.stringify({
  version: 'v2.2.20',
  time: 46000.5,
  stats: { obelisk_level: 12, pickaxe_damage: 1500, brand_new_stat: 1 },
});

const importSection = (page: Page) =>
  page.getByRole('main').getByRole('region', { name: 'Import game export' });

/** Pastes `exportText` on /me and applies it from the summary. */
const importExport = async (page: Page) => {
  await page.goto('/me');
  const importer = importSection(page);
  await importer.getByLabel('Export text').fill(exportText);
  const summary = importer.getByRole('group', { name: 'Export summary' });
  await expect(summary).toContainText('v2.2.20');
  await expect(summary).toContainText('2025-12-09 12:00');
  await expect(summary).toContainText(
    'Keys AIOM does not know (kept, not used) (1)',
  );
  await summary.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer.getByRole('status')).toHaveText(
    'Imported the v2.2.20 export.',
  );
  await expect(summary).toHaveCount(0);
};

test('an imported export shows a summary first and is kept after a reload', async ({
  page,
}) => {
  await importExport(page);
  await page.reload();
  await expect(importSection(page)).toContainText(
    'Current export: v2.2.20, exported 2025-12-09 12:00.',
  );
});

test('text that is not JSON shows an error and no summary', async ({
  page,
}) => {
  await page.goto('/me');
  const importer = importSection(page);
  await importer.getByLabel('Export text').fill('{"version":');
  await expect(importer.getByRole('alert')).toContainText('not valid JSON');
  await expect(
    importer.getByRole('group', { name: 'Export summary' }),
  ).toHaveCount(0);
});

test('applying with the keyboard keeps focus in the form and announces the result', async ({
  page,
}) => {
  await page.goto('/me');
  const importer = importSection(page);
  // A live region is announced only when it is in the page before its text changes.
  const status = importer.getByRole('status');
  await expect(status).toBeEmpty();
  const input = importer.getByLabel('Export text');
  await input.fill(exportText);
  await importer.getByRole('button', { name: 'Apply import' }).press('Enter');
  await expect(status).toHaveText('Imported the v2.2.20 export.');
  await expect(input).toBeFocused();
});

test('a file too big to be an export is refused before it is read', async ({
  page,
}) => {
  await page.goto('/me');
  const importer = importSection(page);
  // Over 4 bytes per character of the engine's 250,000-character limit.
  await importer.getByLabel('Or pick a file').setInputFiles({
    name: 'big.json',
    mimeType: 'application/json',
    buffer: Buffer.alloc(1_000_001, 'x'),
  });
  await expect(importer.getByRole('status')).toHaveText(
    'This file is too big to be a stats export.',
  );
  await expect(importer.getByLabel('Export text')).toHaveValue('');
});

test('a file read that a later paste overtook is dropped', async ({ page }) => {
  // Reads wait for a `release-file-reads` event; `data-file-read` marks when the app has the result.
  await page.addInitScript(() => {
    const released = new Promise((resolve) => {
      window.addEventListener('release-file-reads', resolve, { once: true });
    });
    File.prototype.text = async function (this: File) {
      const content = await new Response(this).text();
      await released;
      setTimeout(() => {
        document.documentElement.dataset.fileRead = 'done';
      });
      return content;
    };
  });
  await page.goto('/me');
  const importer = importSection(page);
  await importer.getByLabel('Or pick a file').setInputFiles({
    name: 'export.json',
    mimeType: 'application/json',
    buffer: Buffer.from(exportText),
  });
  const pasted = exportText.replace('v2.2.20', 'v2.2.21');
  const input = importer.getByLabel('Export text');
  await input.fill(pasted);
  const summary = importer.getByRole('group', { name: 'Export summary' });
  await expect(summary).toContainText('v2.2.21');
  await page.evaluate(() =>
    window.dispatchEvent(new Event('release-file-reads')),
  );
  await expect(page.locator('html')).toHaveAttribute('data-file-read', 'done');
  await expect(input).toHaveValue(pasted);
  await expect(summary).toContainText('v2.2.21');
});
