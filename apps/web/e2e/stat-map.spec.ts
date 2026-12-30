import { fileURLToPath } from 'node:url';
import { expect, type Page, test } from '@playwright/test';

/** The owner's v2.2.52 export, the engine's fixture. */
const ownerExport = fileURLToPath(
  new URL(
    '../../../packages/engine/src/profile/fixtures/owner-v2.2.52.json',
    import.meta.url,
  ),
);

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

test("a stat's map shows its menus, and a factored-in stat links to its own map", async ({
  page,
}) => {
  await importOwnerExport(page);
  const main = page.getByRole('main');
  await main.getByRole('link', { name: /^Crafting\b/u }).click();
  await main
    .getByRole('link', { name: 'How Bar Upgrade Cost Reduction is built' })
    .click();
  await expect(page).toHaveURL(
    /\/me\/stats\/crafting\/bar_upgrade_cost_reduction$/u,
  );
  // Owner's export: Challenges 0.85 × Contracts 0.50 = 0.425, as exported.
  const map = main.getByRole('region', { name: 'How it is built' });
  await expect(map).toContainText('Verified');
  await expect(map.getByRole('list', { name: 'Menus' })).toContainText(
    /Challenges\s*0\.85/u,
  );

  await page.goto('/me/stats/chests/stonks_multi');
  await expect(map).toContainText('Unknown menus must give ×2.4');
  await map.getByRole('link', { name: /All Stonks/u }).click();
  await expect(page).toHaveURL(/\/me\/stats\/chests\/all_stonks_multi$/u);
  await page.goBack();
  await expect(page).toHaveURL(/\/me\/stats\/chests\/stonks_multi$/u);
});

test('the centre node shows a base of 0 and known factors as a factor; an unknown menu goes back to /me', async ({
  page,
}) => {
  await importOwnerExport(page);
  const map = page
    .getByRole('main')
    .getByRole('region', { name: 'How it is built' });
  // Transmuter Bomb Multi: base 0 (Stats/Bombs-Unlisted rev 31416).
  await page.goto('/me/stats/other/bomb_transmuter_multi');
  await expect(map).toContainText(/Base\s*0/u);
  // Pickaxe Damage: no base or add term known, so only its factors are.
  await page.goto('/me/stats/pickaxe/pickaxe_damage');
  await expect(map).toContainText(/Known factors\s*×/u);
  await page.goto('/me/stats/bogus/pickaxe_damage');
  await page.getByRole('link', { name: 'Back to your page' }).click();
  await expect(page).toHaveURL(/\/me$/u);
});
