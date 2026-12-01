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

/** Every game image on the page loads: a wrong file name in a mapping fails here. */
const expectAllArtLoads = async (page: Page) => {
  const images = page.getByRole('main').locator('img[src^="/game/"]');
  expect(await images.count()).toBeGreaterThan(0);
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

test('the manifest lists exactly the game art shipped, and the notice is served', async ({
  page,
}) => {
  const manifest = JSON.parse(
    readFileSync(`${gameDir}manifest.json`, 'utf8'),
  ) as { files: { file: string; permalink: string; sha1: string }[] };
  const listed = manifest.files.map(({ file }) => file).sort();
  const shipped = readdirSync(gameDir)
    .filter((file) => file !== 'NOTICE.txt' && file !== 'manifest.json')
    .sort();
  expect(listed).toEqual(shipped);

  await page.goto('/credits');
  const notice = page
    .getByRole('main')
    .getByRole('link', { name: 'notice', exact: true });
  await expect(notice).toHaveAttribute('href', '/game/NOTICE.txt');
  const response = await page.request.get('/game/NOTICE.txt');
  expect(response.ok()).toBe(true);
  expect(await response.text()).toMatch(/not\s+affiliated/);
  await expect(page.getByRole('contentinfo')).toContainText(
    'Game icons © the developers of Idle Obelisk Miner',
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
  await expectAllArtLoads(page);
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
  const pets = page.getByRole('main').getByRole('region', { name: 'Pets' });
  await expectArt(
    pets.getByRole('listitem').filter({ hasText: 'Crab' }).locator('img'),
    'Crab_Default.png',
  );
  await expectAllArtLoads(page);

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
  await expectAllArtLoads(page);
});
