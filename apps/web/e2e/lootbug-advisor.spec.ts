import { fileURLToPath } from 'node:url';
import { expect, type Page, test } from '@playwright/test';

/** The owner's v2.2.52 export, the engine's fixture. */
const ownerExport = fileURLToPath(
  new URL(
    '../../../packages/engine/src/profile/fixtures/owner-v2.2.52.json',
    import.meta.url,
  ),
);

const openTool = async (page: Page) => {
  await page
    .getByRole('navigation', { name: 'Tools' })
    .getByRole('link', { name: 'Lootbug advisor' })
    .click();
  await expect(
    page
      .getByRole('main')
      .getByRole('heading', { level: 1, name: 'Lootbug advisor' }),
  ).toBeVisible();
};

test('the lootbug advisor shows prices and gems back from an imported export', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Enable Lootbug advisor' }).click();
  await openTool(page);
  await expect(main).toContainText('Import your stats export');

  await page.goto('/me');
  const importer = main.getByRole('region', { name: 'Import game export' });
  await importer.getByLabel('Or pick a file').setInputFiles(ownerExport);
  await importer.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer.getByRole('status')).toHaveText(
    'Imported the v2.2.52 export.',
  );
  await openTool(page);

  // 15 gems − the owner's Lootbug Gem Cost Reduction of 3. 2x Game Speed: 600 s × 1.92 / 414 s
  // × 50.5 gems a freebie cooldown. Item Chests: 5.75 chests × 15 items × 0.2% Blue Cows × 238.
  const gems = main.getByRole('region', { name: 'Gems back' });
  await expect(gems.getByRole('row', { name: /^Item Chests/ })).toHaveText(
    /Item Chests\s*12\s*41\s*\+29/,
  );
  await expect(gems.getByRole('row', { name: /^2x Game Speed/ })).toHaveText(
    /2x Game Speed\s*12\s*140\s*\+128/,
  );

  const skipped = main.getByRole('region', { name: 'Not computed' });
  await expect(
    skipped.getByRole('listitem').filter({ hasText: '10x Bomb Recharge' }),
  ).toContainText('12 gems');
  await expect(
    skipped.getByRole('listitem').filter({ hasText: 'Fishing Ticks' }),
  ).toContainText('32 gems');

  const assumptions = main.getByRole('region', { name: 'Assumptions' });
  await expect(assumptions).toContainText(
    "Your Lootbug Gem Cost Reduction of 3 comes off every buff's cost",
  );
  await expect(assumptions).toContainText('2.4x Stonks Multiplier');
});
