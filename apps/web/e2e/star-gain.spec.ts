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
    .getByRole('link', { name: 'Star gain estimator' })
    .click();
  await expect(
    page
      .getByRole('main')
      .getByRole('heading', { level: 1, name: 'Star gain estimator' }),
  ).toBeVisible();
};

test('the star gain estimator shows stars per hour from an imported export', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main
    .getByRole('button', { name: 'Enable Star gain estimator' })
    .click();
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
  await expect(main.getByRole('listitem')).toHaveText([
    'Floors Cleared per Minute',
  ]);

  await page.goto('/me');
  const stats = main.getByRole('region', { name: 'Manual stats' });
  await stats.getByLabel('Filter stats').fill('Floors Cleared per Minute');
  const input = stats.getByLabel('Floors Cleared per Minute', { exact: true });
  await input.fill('48');
  await input.press('Enter');
  await expect(
    stats
      .getByRole('listitem')
      .filter({ hasText: 'Floors Cleared per Minute' }),
  ).toContainText('48 (manual)');

  await openTool(page);
  const gain = main.getByRole('region', { name: 'Star gain' });
  const offline = gain.getByRole('row', { name: /^Offline/ });
  // 48 × 60 × 4.03x game speed × 1/50 × 12.1x spawn rate × 2.46 stars per spawn.
  await expect(gain.getByRole('row', { name: /^Online/ })).toHaveText(
    /Online\s*6\.92k\s*168/,
  );
  // No follow until the player picks one: a fifth of the offline gain.
  await expect(offline).toHaveText(/Offline\s*1\.18k\s*28\.5/);
  await gain.getByLabel('Follow', { exact: true }).check();
  await expect(offline).toHaveText(/Offline\s*5\.89k\s*142/);
  const assumptions = main.getByRole('region', { name: 'Assumptions' });
  await expect(assumptions).toContainText(
    "Floor clears scale with your 4.03x Game Speed Multiplier. If they don't, divide every rate by 4.03.",
  );
  await expect(assumptions).toContainText("All 5 of the star's floors");

  const goal = main.getByRole('region', { name: 'Star goal' });
  await goal.getByLabel('Stars to gain').fill('5000');
  await expect(goal.getByRole('status')).toHaveText('5k stars offline: 51m.');
  await goal.getByLabel('Online').check();
  await expect(goal.getByRole('status')).toHaveText('5k stars online: 43m.');

  // Following with 3 of the star's 5 floors keeps 3/5 offline.
  await gain.getByLabel('Star floors unlocked').selectOption('3');
  await expect(offline).toHaveText(/Offline\s*3\.53k\s*85\.5/);
  await expect(assumptions).not.toContainText("All 5 of the star's floors");

  await expect(
    main.getByRole('region', { name: 'Not included' }),
  ).toContainText('All Star Multiplier');
});
