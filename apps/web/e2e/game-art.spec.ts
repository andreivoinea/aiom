import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, type Locator, type Page, test } from '@playwright/test';

const gameDir = fileURLToPath(new URL('../public/game/', import.meta.url));

/** The owner's v2.2.52 export, the engine's fixture. */
const ownerExport = fileURLToPath(
  new URL(
    '../../../packages/engine/src/profile/fixtures/owner-v2.2.52.json',
    import.meta.url,
  ),
);

/** `img` shows `file` from public/game, decoded (lazy images load once scrolled into view). */
const expectArt = async (img: Locator, file: string) => {
  await expect(img).toHaveAttribute('src', `/game/${file}`);
  await img.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      img.evaluate((el) =>
        el instanceof HTMLImageElement && el.complete ? el.naturalWidth : 0,
      ),
    )
    .toBeGreaterThan(0);
};

/**
 * `scope` shows exactly `count` game images, and each loads: a missing mapping or a wrong file name
 * fails here.
 */
const expectAllArtLoads = async (scope: Locator, count: number) => {
  const images = scope.locator('img[src^="/game/"]');
  await expect(images).toHaveCount(count);
  for (const img of await images.all()) {
    const src = await img.getAttribute('src');
    await expectArt(img, (src ?? '').slice('/game/'.length));
  }
};

const importOwnerExport = async (page: Page) => {
  await page.goto('/me');
  const importer = page
    .getByRole('main')
    .getByRole('region', { name: 'Import game export' });
  await importer.getByLabel('Or pick a file').setInputFiles(ownerExport);
  await importer.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer.getByRole('status')).toHaveText(
    'Imported the v2.2.52 export.',
  );
};

test('the manifest lists exactly the game art shipped, with its source', () => {
  const manifest = JSON.parse(
    readFileSync(`${gameDir}manifest.json`, 'utf8'),
  ) as { files: Record<string, unknown>[] };
  const shipped = readdirSync(gameDir)
    .filter((file) => file !== 'NOTICE.txt' && file !== 'manifest.json')
    .sort();
  expect(manifest.files.map(({ file }) => file).sort()).toEqual(shipped);
  for (const entry of manifest.files) {
    const file = String(entry.file);
    expect(entry, file).toEqual({
      file,
      title: expect.stringMatching(/^File:\S/),
      permalink: expect.stringMatching(
        /^https:\/\/shminer\.miraheze\.org\/w\/index\.php\?oldid=\d+$/,
      ),
      timestamp: expect.stringMatching(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/),
      sha1: createHash('sha1')
        .update(readFileSync(`${gameDir}${file}`))
        .digest('hex'),
      fetched: expect.stringMatching(/^\d{4}-\d\d-\d\d$/),
    });
  }
});

for (const [where, scope] of [
  ['credits page', (page: Page) => page.getByRole('main')],
  ['footer', (page: Page) => page.getByRole('contentinfo')],
] as const)
  test(`the ${where}'s notice link opens the game art notice`, async ({
    page,
  }) => {
    await page.goto('/credits');
    await expect(page.getByRole('contentinfo')).toContainText(
      'Game icons © the developers of Idle Obelisk Miner',
    );
    await scope(page)
      .getByRole('link', { name: 'notice', exact: true })
      .click();
    await expect(page).toHaveURL(/\/game\/NOTICE\.txt$/);
    await expect(page.locator('body')).toContainText(
      'not affiliated with or endorsed by the developers',
    );
  });

test('explorer, dashboard and module page show the game art', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await expectArt(
    main
      .getByRole('region', { name: 'Lootbugs' })
      .getByRole('heading', { level: 2 })
      .locator('img'),
    'Lootbug_Default.png',
  );
  // Three section headings, three modules.
  await expectAllArtLoads(main, 6);
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();

  await page.getByRole('banner').getByRole('link', { name: 'AIOM' }).click();
  const card = main.getByRole('article', { name: 'Lootbug advisor' });
  await expectArt(card.locator('header img'), 'Gem.png');

  await card.getByRole('link', { name: 'Open Lootbug advisor' }).click();
  await expectArt(main.locator('header img'), 'Gem.png');
});

test('the lootbug advisor and the pets on /me show their game art', async ({
  page,
}) => {
  await importOwnerExport(page);
  await page
    .getByRole('main')
    .getByRole('region', { name: 'Stats' })
    .getByRole('link', { name: /^Pets\b/u })
    .click();
  const pets = page.getByRole('main').getByRole('region', { name: 'Pets' });
  await expectArt(
    pets.getByRole('listitem').filter({ hasText: 'Crab' }).locator('img'),
    'Crab_Default.png',
  );
  await expectAllArtLoads(pets, 16);

  await page.goto('/tools');
  await page
    .getByRole('main')
    .getByRole('button', { name: 'Add Lootbug advisor' })
    .click();
  await page.goto('/tools/lootbug-advisor');
  const buffs = page.getByRole('table', { name: 'Gem buffs' });
  await expectArt(
    buffs.getByRole('row', { name: /Relic Chest/ }).locator('img'),
    'Relic_Chest.png',
  );
  // Every gem buff has art.
  await expectAllArtLoads(buffs, 11);
});
