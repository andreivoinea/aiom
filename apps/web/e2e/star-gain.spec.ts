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
  // Half of the 6.92k stars and 168 Super Stars that spawn.
  await expect(gain.getByRole('row', { name: /^Online/ })).toHaveText(
    /Online\s*3\.46k\s*83\.8/,
  );
  await expect(gain).toContainText(
    'Catching every spawn gives up to 6.92k stars and 168 Super Stars an hour in total.',
  );
  await expect(gain.getByLabel('Follow', { exact: true })).toBeDisabled();
  await expect(gain).toContainText(
    "Follow needs Ctrl+F 'Stars', and your export's skill tree says it isn't unlocked.",
  );
  await gain.getByLabel('Wish', { exact: true }).check();
  await expect(gain.getByRole('row', { name: /^Offline/ })).toHaveText(
    /Offline\s*2\.94k\s*71\.2/,
  );
});
