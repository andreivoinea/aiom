import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { expect, type Locator, type Page, test } from '@playwright/test';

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

const enableTool = async (page: Page) => {
  await page.goto('/tools');
  await page
    .getByRole('main')
    .getByRole('button', { name: 'Enable Star gain estimator' })
    .click();
  await openTool(page);
};

/** Imports a v2.2.52 export on /me from `file`. */
const importExport = async (
  page: Page,
  file: Parameters<Locator['setInputFiles']>[0],
) => {
  await page.goto('/me');
  const importer = page
    .getByRole('main')
    .getByRole('region', { name: 'Import game export' });
  await importer.getByLabel('Or pick a file').setInputFiles(file);
  await importer.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer.getByRole('status')).toHaveText(
    'Imported the v2.2.52 export.',
  );
};

const setFloorsPerMinute = async (page: Page) => {
  await page.goto('/me');
  const stats = page
    .getByRole('main')
    .getByRole('region', { name: 'Manual stats' });
  await stats.getByLabel('Filter stats').fill('Floors Cleared per Minute');
  const input = stats.getByLabel('Floors Cleared per Minute', { exact: true });
  await input.fill('48');
  await input.press('Enter');
  await expect(
    stats
      .getByRole('listitem')
      .filter({ hasText: 'Floors Cleared per Minute' }),
  ).toContainText('48 (manual)');
};

test('the star gain estimator shows stars per hour from an imported export', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await enableTool(page);
  await expect(main).toContainText('Import your stats export');

  await importExport(page, ownerExport);
  await openTool(page);
  await expect(main.getByRole('listitem')).toHaveText([
    'Floors Cleared per Minute',
  ]);

  await setFloorsPerMinute(page);
  await openTool(page);
  const gain = main.getByRole('region', { name: 'Star gain' });
  const offline = gain.getByRole('row', { name: /^Offline/ });
  // 48 × 60 × 4.03x game speed × 1/50 × 12.1x spawn rate × 3.84 stars per spawn.
  await expect(gain.getByRole('row', { name: /^Online/ })).toHaveText(
    /Online\s*10\.8k\s*194/,
  );
  // No follow until the player picks one: a fifth of the offline gain.
  await expect(offline).toHaveText(/Offline\s*1\.84k\s*33/);
  await gain.getByLabel('Follow', { exact: true }).check();
  await expect(offline).toHaveText(/Offline\s*9\.19k\s*165/);
  const assumptions = main.getByRole('region', { name: 'Assumptions' });
  await expect(assumptions).toContainText("All 5 of the star's floors");
  // The fixture has both star chances and both Super Star chances, so both roll notes show.
  await expect(assumptions).toContainText('counts as 6 stars');
  await expect(assumptions).toContainText(
    'counts as 30, which has been seen in-game',
  );

  const goal = main.getByRole('region', { name: 'Star goal' });
  await goal.getByLabel('Stars to gain').fill('5000');
  await expect(goal.getByRole('status')).toHaveText('5k stars offline: 33m.');
  await goal.getByLabel('Online').check();
  await expect(goal.getByRole('status')).toHaveText('5k stars online: 28m.');

  // Following with 3 of the star's 5 floors keeps 3/5 offline.
  await gain.getByLabel('Star floors unlocked').selectOption('3');
  await expect(offline).toHaveText(/Offline\s*5\.51k\s*99/);
  await expect(assumptions).not.toContainText("All 5 of the star's floors");

  await expect(
    main.getByRole('region', { name: 'Not included' }),
  ).toContainText('All Star Multiplier');
});

test('online counts only auto-caught stars, and Follow needs Ctrl+F', async ({
  page,
}) => {
  // The owner's export at 50% auto-catch, without Ctrl+F 'Stars' (skill node 38).
  const variant: unknown = JSON.parse(
    await readFile(ownerExport, 'utf8'),
    (key: string, value: unknown) => {
      if (key === 'star_auto_catch_chance') return 50;
      if (key === 'skill_tree_nodes_array' && Array.isArray(value)) {
        return value.map((level: unknown, i) => (i === 38 ? 0 : level));
      }
      return value;
    },
  );
  await enableTool(page);
  await importExport(page, {
    name: 'export.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(variant)),
  });
  await setFloorsPerMinute(page);
  await openTool(page);

  const gain = page
    .getByRole('main')
    .getByRole('region', { name: 'Star gain' });
  // Half of the 10.8k stars and 194 Super Stars that spawn.
  await expect(gain.getByRole('row', { name: /^Online/ })).toHaveText(
    /Online\s*5\.4k\s*97\.1/,
  );
  await expect(gain).toContainText(
    'At 100% catch, the estimate is 10.8k stars and 194 Super Stars an hour in total.',
  );
  await expect(gain.getByLabel('Follow', { exact: true })).toBeDisabled();
  await expect(gain).toContainText(
    "Follow needs Ctrl+F 'Stars', and your export's skill tree says it isn't unlocked.",
  );
  await gain.getByLabel('Wish', { exact: true }).check();
  await expect(gain.getByRole('row', { name: /^Offline/ })).toHaveText(
    /Offline\s*4\.59k\s*82\.5/,
  );
});
