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
  await page.getByRole('banner').getByRole('link', { name: 'AIOM' }).click();
  await page
    .getByRole('main')
    .getByRole('link', { name: 'Open Star gain estimator' })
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
    .getByRole('button', { name: 'Add Star gain estimator' })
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

/** Saves the floor clear rate the export lacks, in the tool itself. */
const setFloorsPerMinute = async (page: Page) => {
  const input = page.getByRole('main').getByLabel('Floors Cleared per Minute');
  await input.fill('48');
  await input.press('Enter');
};

test('the star gain estimator shows stars per hour from an imported export', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await enableTool(page);
  await expect(main).toContainText('Import your stats export');

  await importExport(page, ownerExport);
  await openTool(page);
  // The rate the engine scales by Game Speed Multiplier is asked at 1x.
  await expect(
    main.getByText('Floors cleared per minute at 1x speed'),
  ).toBeVisible();
  await setFloorsPerMinute(page);
  const gain = main.getByRole('region', { name: 'Star gain' });
  const online = gain.getByRole('region', { name: 'Online' });
  const offline = gain.getByRole('region', { name: 'Offline' });
  // 48 × 60 × 4.03x game speed × 1/50 × 12.1x spawn rate × 3.84 stars per spawn.
  await expect(online).toHaveText(/10\.8k.*194/);
  // No follow until the player picks one: a fifth of the offline gain.
  await expect(offline).toHaveText(/1\.84k.*33/);
  await main.getByLabel('Follow', { exact: true }).check();
  await expect(offline).toHaveText(/9\.19k.*165/);
  // The owner's export has no Ctrl+S Stars (skill node 68), so Wish isn't offered.
  await expect(main.getByLabel('Wish', { exact: true })).toHaveCount(0);

  await main.getByLabel('Star goal').fill('5000');
  await main.getByLabel('Star goal').press('Enter');
  await expect(main.getByRole('region', { name: 'Time to goal' })).toHaveText(
    /Online\s*28m\s*Offline\s*33m/,
  );
  // Text that doesn't parse leaves the goal as it was, and the field shows it again from blur on.
  const goal = main.getByLabel('Star goal');
  await goal.fill('abc');
  await goal.blur();
  await expect(goal).toHaveValue('5000');
  await goal.focus();
  await expect(goal).toHaveValue('5000');

  // Orion's floors 73 and 75 are in World 3, the owner's highest world, above Current Floor 69:
  // only the highest floor reached tells whether they are unlocked.
  await main.getByRole('combobox', { name: 'Star' }).selectOption('Orion');
  await expect(offline).toHaveText(/—.*—/);
  await main.getByLabel('Highest floor reached').fill('74');
  await main.getByLabel('Highest floor reached').press('Enter');
  // 4 of Orion's 5 floors keep 4/5 of the followed gain.
  await expect(offline).toHaveText(/7\.35k.*132/);

  // The choices and the floor rate stay after a reload; the rate is the /me manual stat.
  await page.reload();
  await expect(main.getByRole('combobox', { name: 'Star' })).toHaveValue(
    'orion',
  );
  await expect(main.getByLabel('Follow', { exact: true })).toBeChecked();
  await expect(main.getByLabel('Star goal')).toHaveValue('5000');
  await expect(offline).toHaveText(/7\.35k.*132/);

  // An invalid highest floor is marked and changes nothing; an empty one removes the saved one.
  const highest = main.getByLabel('Highest floor reached');
  await highest.fill('74.5');
  await highest.press('Enter');
  await expect(highest).toHaveValue('74.5');
  await expect(highest).toHaveAttribute('aria-invalid', 'true');
  await expect(highest).toHaveAccessibleDescription('Whole number from 1.');
  await expect(offline).toHaveText(/7\.35k.*132/);
  // Text a number can't be read from stays as typed, marked.
  await highest.fill('1e');
  await highest.press('Enter');
  await expect(highest).toHaveValue('1e');
  await expect(highest).toHaveAttribute('aria-invalid', 'true');
  await expect(offline).toHaveText(/7\.35k.*132/);
  // A floor the settings can't store (above 2^53) is marked, not dropped silently.
  await highest.fill('9007199254740993');
  await highest.press('Enter');
  await expect(highest).toHaveValue('9007199254740993');
  await expect(highest).toHaveAttribute('aria-invalid', 'true');
  await expect(offline).toHaveText(/7\.35k.*132/);
  // The error belongs to the field: hiding it and showing it again shows the saved floor, valid.
  await main.getByLabel('No follow', { exact: true }).check();
  await expect(highest).toHaveCount(0);
  await main.getByLabel('Follow', { exact: true }).check();
  await expect(highest).toHaveValue('74');
  await expect(highest).toHaveAttribute('aria-invalid', 'false');
  await highest.fill('');
  await highest.press('Enter');
  await expect(highest).toHaveAttribute('aria-invalid', 'false');
  await expect(offline).toHaveText(/—.*—/);
  await page.goto('/me');
  const stats = main.getByRole('region', { name: 'Manual stats' });
  await stats.getByLabel('Filter stats').fill('Floors Cleared per Minute');
  await expect(
    stats
      .getByRole('listitem')
      .filter({ hasText: 'Floors Cleared per Minute' }),
  ).toContainText('48 (manual)');
});

/** Sets the saved doc's schemaVersion, as a newer AIOM in another tab would, and reloads. */
const saveAsVersion = async (page: Page, version: number) => {
  await page.evaluate((to) => {
    const raw = localStorage.getItem('aiom.user') ?? '';
    localStorage.setItem(
      'aiom.user',
      raw.replace(
        /"doc":\{"schemaVersion":\d+,/u,
        `"doc":{"schemaVersion":${String(to)},`,
      ),
    );
  }, version);
  await page.reload();
};

test("a newer version's saved doc shows the tool's inputs and choices, locked", async ({
  page,
}) => {
  await enableTool(page);
  await importExport(page, ownerExport);
  const main = page.getByRole('main');
  const floors = main.getByLabel('Floors Cleared per Minute');
  await saveAsVersion(page, 2);
  await openTool(page);
  await expect(floors).toBeDisabled();
  await saveAsVersion(page, 1);
  await setFloorsPerMinute(page);
  const star = main.getByRole('combobox', { name: 'Star' });
  await star.selectOption('Orion');
  await main.getByLabel('Follow', { exact: true }).check();

  await saveAsVersion(page, 2);
  await expect(star).toBeDisabled();
  await expect(star).toHaveValue('orion');
  await expect(main.getByLabel('Follow', { exact: true })).toBeDisabled();
  await expect(main.getByLabel('Follow', { exact: true })).toBeChecked();
  await expect(main.getByLabel('No follow', { exact: true })).toBeDisabled();
  await expect(main.getByLabel('Star goal')).toBeDisabled();
  await expect(main.getByLabel('Highest floor reached')).toBeDisabled();
});

test('online counts only auto-caught stars, and offline modes need their skills', async ({
  page,
}) => {
  // The owner's export at 50% auto-catch, without Ctrl+F 'Stars' (skill node 38) and with
  // Ctrl+S Stars (node 68).
  const variant: unknown = JSON.parse(
    await readFile(ownerExport, 'utf8'),
    (key: string, value: unknown) => {
      if (key === 'star_auto_catch_chance') return 50;
      if (key === 'skill_tree_nodes_array' && Array.isArray(value)) {
        return value.map((level: unknown, i) =>
          i === 38 ? 0 : i === 68 ? 1 : level,
        );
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
  await openTool(page);
  await setFloorsPerMinute(page);

  const main = page.getByRole('main');
  const gain = main.getByRole('region', { name: 'Star gain' });
  // Half of the 10.8k stars and 194 Super Stars that spawn.
  await expect(gain.getByRole('region', { name: 'Online' })).toHaveText(
    /5\.4k.*97\.1/,
  );
  await expect(main.getByLabel('Follow', { exact: true })).toHaveCount(0);
  await main.getByLabel('Wish', { exact: true }).check();
  await expect(gain.getByRole('region', { name: 'Offline' })).toHaveText(
    /4\.59k.*82\.5/,
  );
});

test('the star goal saves only a committed entry and announces the time to it', async ({
  page,
}) => {
  await enableTool(page);
  await importExport(page, ownerExport);
  await openTool(page);
  await setFloorsPerMinute(page);

  const main = page.getByRole('main');
  const goal = main.getByLabel('Star goal');
  const status = main.getByRole('status');
  // Nothing is saved or announced while typing; Enter saves the goal and announces its time
  // (offline without follow: five times as long).
  await goal.pressSequentially('5000');
  await expect(status).toBeEmpty();
  await goal.press('Enter');
  await expect(status).toHaveText(/Online\s*28m\s*Offline\s*2h 43m/);
  // Typed key by key, `5,000` passes through `5`, which must not replace the saved goal.
  await goal.selectText();
  await goal.pressSequentially('5,000');
  await expect(goal).toHaveAttribute('aria-invalid', 'true');
  await goal.blur();
  await expect(goal).toHaveValue('5000');
  await expect(goal).toHaveAttribute('aria-invalid', 'false');
  await expect(status).toHaveText(/Online\s*28m\s*Offline\s*2h 43m/);
  // Leaving the field saves a valid entry too.
  await goal.selectText();
  await goal.pressSequentially('1k');
  await goal.blur();
  await expect(goal).toHaveValue('1000');
  await page.reload();
  await expect(main.getByLabel('Star goal')).toHaveValue('1000');
});

test('the star picker lists only the unlocked stars', async ({ page }) => {
  await enableTool(page);
  await importExport(page, ownerExport);
  await openTool(page);
  await setFloorsPerMinute(page);

  // The owner's export has stars 1 to 14 above level 0: Aries to Orion, not Hercules on.
  const options = page
    .getByRole('main')
    .getByRole('combobox', { name: 'Star' })
    .getByRole('option');
  await expect(options).toHaveCount(14);
  await expect(options.first()).toHaveText('Aries');
  await expect(options.last()).toHaveText('Orion');
});

test('the star goal explains an invalid entry, saves -0 as 0 and names the time to it', async ({
  page,
}) => {
  await enableTool(page);
  await importExport(page, ownerExport);
  await openTool(page);
  await setFloorsPerMinute(page);

  const main = page.getByRole('main');
  const goal = main.getByLabel('Star goal');
  await goal.fill('5,000');
  await expect(goal).toHaveAttribute('aria-invalid', 'true');
  await expect(goal).toHaveAccessibleDescription(
    'A number, e.g. 5000 or 1.5m.',
  );
  // A save refuses -0 (JSON turns it into 0), so the field saves 0.
  await goal.fill('-0');
  await goal.press('Enter');
  await expect(goal).toHaveAttribute('aria-invalid', 'false');
  await goal.blur();
  await expect(goal).toHaveValue('0');
  // The announcement says what its durations are.
  await expect(main.getByRole('status')).toHaveText(
    /^Time to goal:\s*Online\s*0m\s*Offline\s*0m$/,
  );
});

test('the online and offline rates stay level when a header wraps', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enableTool(page);
  await importExport(page, ownerExport);
  await openTool(page);
  await setFloorsPerMinute(page);

  // The dashboard card at phone width wraps "auto-caught" under ONLINE.
  await page.getByRole('banner').getByRole('link', { name: 'AIOM' }).click();
  const gain = page
    .getByRole('main')
    .getByRole('region', { name: 'Star gain' });
  const box = (mode: string, selector: string) =>
    gain
      .getByRole('region', { name: mode })
      .locator(selector)
      .first()
      .boundingBox();
  // The card slides 6px up as it enters and Inter may still be loading: measure the settled layout.
  await expect(gain.getByRole('region', { name: 'Offline' })).toBeVisible();
  // Only the card's own animations: a looping one elsewhere must not stall this, and a cancelled
  // one counts as settled.
  await gain.evaluate(async (region) => {
    await document.fonts.ready;
    const card = region.closest('li') ?? region;
    await Promise.all(
      card
        .getAnimations({ subtree: true })
        .map((a) => a.finished.catch(() => undefined)),
    );
  });
  const onlineHeader = await box('Online, auto-caught', 'h3');
  const offlineHeader = await box('Offline', 'h3');
  expect(onlineHeader?.height).toBeGreaterThan(
    offlineHeader?.height ?? Infinity,
  );
  const online = await box('Online, auto-caught', 'dd');
  expect(online?.y).toBeDefined();
  expect((await box('Offline', 'dd'))?.y).toBe(online?.y);
});
