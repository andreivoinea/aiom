import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, type Page, test } from '@playwright/test';

/**
 * The owner's v2.2.52 export, the engine's fixture: made on floor 69, Void Drone owned but not
 * equipped.
 */
const ownerExport = readFileSync(
  fileURLToPath(
    new URL(
      '../../../packages/engine/src/profile/fixtures/owner-v2.2.52.json',
      import.meta.url,
    ),
  ),
  'utf8',
);

/** Imports the owner's export on /me, with `changes` to its stats; an `undefined` one is removed. */
const importExport = async (page: Page, changes: Record<string, unknown>) => {
  const text = Object.entries(changes).reduce((json, [key, value]) => {
    const stat = `"${key}":\\s*[^,\\n}]+`;
    const changed =
      value === undefined
        ? json.replace(new RegExp(`${stat},`), '')
        : json.replace(new RegExp(stat), `"${key}": ${JSON.stringify(value)}`);
    expect(changed).not.toBe(json);
    return changed;
  }, ownerExport);
  await page.goto('/me');
  const importer = page
    .getByRole('main')
    .getByRole('region', { name: 'Import game export' });
  await importer.getByLabel('Or pick a file').setInputFiles({
    name: 'export.json',
    mimeType: 'application/json',
    buffer: Buffer.from(text),
  });
  await importer.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer.getByRole('status')).toContainText('Imported the');
};

const openTool = async (page: Page) => {
  await page.goto('/tools/best-floor');
  await expect(
    page
      .getByRole('main')
      .getByRole('heading', { level: 1, name: 'Best floor to farm' }),
  ).toBeVisible();
};

test('the best floor tool ranks floors for the chosen ore or vein', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Best floor to farm' }).click();
  await openTool(page);
  await expect(main).toContainText('Import your stats export');

  // Carnivorian halves the rainbow floor multiplier on floor 65.
  await importExport(page, { current_floor: 65 });
  await openTool(page);
  await expect(main.getByRole('alert')).toContainText(
    'Floor 65, where you exported, changes your Rainbow Floor Multiplier.',
  );

  await importExport(page, {
    current_floor: 60,
    golden_floor_chance: 100,
    is_drone_void_equipped: true,
    is_drone_void_equipped_and_fueled: true,
    void_portal_chance: 40,
  });
  await openTool(page);
  const best = main.getByRole('status', { name: 'Best floor' });
  await expect(best).toHaveText('Floor 1 Void Drone on');
  await expect(
    main.getByText('Bars: Bomb of Plenty 3.34x Transmuter Bomb'),
  ).toBeVisible();
  await main.getByLabel('Ore or vein').selectOption('MVPD-1988');
  await expect(
    main.getByText('Bars: Transmuter Bomb 4.32x Bomb of Plenty'),
  ).toBeVisible();

  await main.getByLabel('Ore or vein').selectOption('Atomic Vein');
  await expect(best).toHaveText('Floor 42 Void Drone on');
  const rows = main.getByRole('table', { name: 'Floors' }).getByRole('row');
  await expect(rows).toHaveCount(11);
  await expect(rows.nth(1)).toHaveText(
    /^42.*Radion-73 50%.*Cranium 50%.*100%$/,
  );

  // Veins give no bars.
  await expect(main.getByText('Bars:')).toHaveCount(0);

  // The choice is saved.
  await openTool(page);
  await expect(main.getByLabel('Ore or vein')).toHaveValue('atomic_vein');
});

test('the best floor tool keeps the choice of targets while an ore is refused', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Best floor to farm' }).click();
  await importExport(page, { current_floor: 65 });
  await openTool(page);
  await expect(main.getByRole('alert')).toBeVisible();

  // Veins don't read the stat floor 65 changes.
  await main.getByLabel('Ore or vein').selectOption('Space Vein');
  await expect(main.getByRole('status', { name: 'Best floor' })).toHaveText(
    'Floor 30 Void Drone on',
  );
  await expect(main.getByRole('alert')).toHaveCount(0);
});

test('the best floor tool refuses a value it cannot use, at its field', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Best floor to farm' }).click();
  await importExport(page, {
    current_floor: 60,
    golden_floor_chance: 100,
    golden_floor_multi: undefined,
  });
  await openTool(page);

  const field = main.getByLabel('Golden Floor Multiplier');
  await field.fill('0');
  await field.press('Enter');
  await expect(field).toHaveAccessibleDescription('Must be above 0.');
  await field.fill('5');
  await field.press('Enter');
  await expect(main.getByRole('status', { name: 'Best floor' })).toHaveText(
    'Floor 1 Void Drone on',
  );
});

test('the best floor tool shows bombs that round to 1x as equal', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Best floor to farm' }).click();
  // For Omeletite, Bomb of Plenty then gives 1.003 times the Transmuter's bars.
  await importExport(page, {
    current_floor: 60,
    golden_floor_chance: 100,
    bomb_transmuter_multi: 47.4,
  });
  await openTool(page);
  await main.getByLabel('Ore or vein').selectOption('Omeletite');
  await expect(
    main.getByText('Bars: Bomb of Plenty ≈ Transmuter Bomb'),
  ).toBeVisible();
});
