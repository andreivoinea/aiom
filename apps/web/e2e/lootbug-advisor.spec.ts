import { readFileSync } from 'node:fs';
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
  await page.getByRole('banner').getByRole('link', { name: 'AIOM' }).click();
  await page
    .getByRole('main')
    .getByRole('link', { name: 'Open Lootbug advisor' })
    .click();
  await expect(
    page
      .getByRole('main')
      .getByRole('heading', { level: 1, name: 'Lootbug advisor' }),
  ).toBeVisible();
};

/** Imports `file` (the owner's export by default) on /me. */
const importExport = async (page: Page, file?: Buffer) => {
  await page.goto('/me');
  const importer = page
    .getByRole('main')
    .getByRole('region', { name: 'Import game export' });
  await importer
    .getByLabel('Or pick a file')
    .setInputFiles(
      file === undefined
        ? ownerExport
        : { name: 'export.json', mimeType: 'application/json', buffer: file },
    );
  await importer.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer.getByRole('status')).toContainText(
    'Imported the v2.2.52 export.',
  );
};

/** The owner's export with `from` replaced by `to`. */
const changedExport = (from: string, to: string) => {
  const text = readFileSync(ownerExport, 'utf8');
  const changed = text.replace(from, to);
  expect(changed).not.toBe(text);
  return Buffer.from(changed);
};

const bombShots = 'Gems only through bomb shots: not computed';
const noGems = 'No gems';

/** The owner's buffs without gems back: name, price (cost − 3) and why. */
const notComputed = [
  ['Relic Chest', 12, noGems],
  ['Cherry Charges', 12, bombShots],
  ['2x Ore Income', 12, noGems],
  ['3x Vein Spawn Rate', 12, noGems],
  ['10x Bomb Recharge', 12, bombShots],
  ['2x Star Spawn Rate', 22, noGems],
  ['100% Auto-Catch', 22, noGems],
  ['Archaeology Banked Seconds', 22, noGems],
  ['Fishing Ticks', 32, noGems],
] as const;

test('the lootbug advisor shows prices and gems back from an imported export', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  await openTool(page);
  await expect(
    main.getByRole('link', { name: 'Import your stats' }),
  ).toBeVisible();

  await importExport(page);
  await openTool(page);

  const gems = main.getByRole('table', { name: 'Gem buffs' });
  await expect(gems.getByRole('columnheader')).toHaveText([
    'Buff',
    'Price',
    'Back',
    'Net',
  ]);
  // 15 gems − the owner's Lootbug Gem Cost Reduction of 3. 2x Game Speed: 600 s × 1.92 / 414 s
  // × 50.5 gems a freebie cooldown. Item Chests: 5.75 chests × 15 items × 0.2% Blue Cows × 238.
  const itemChests = gems.getByRole('row', { name: /^Item Chests/ });
  await expect(itemChests.getByRole('cell')).toHaveText(['12', '41', '+29']);
  // The chests bring more than their Blue Cows' gems (D48).
  await expect(
    itemChests.getByRole('img', { name: 'Counts Blue Cows only' }),
  ).toBeVisible();
  // A tap shows what the mark means: touch screens have no hover.
  await itemChests
    .getByRole('button', { name: 'Counts Blue Cows only' })
    .click();
  await expect(itemChests.getByRole('rowheader')).toContainText(
    'Counts Blue Cows only',
  );
  const speed = gems.getByRole('row', { name: /^2x Game Speed/ });
  await expect(speed.getByRole('cell')).toHaveText(['12', '140', '+128']);

  for (const [name, price, reason] of notComputed) {
    const row = gems.getByRole('row', { name: new RegExp(`^${name}`) });
    await expect(row.getByRole('cell')).toHaveText([String(price), '—']);
    await expect(row.getByRole('img', { name: reason })).toBeVisible();
  }
  // A tap shows the reason as text: touch screens have no hover.
  const relic = gems.getByRole('row', { name: /^Relic Chest/ });
  await relic.getByRole('button', { name: noGems }).click();
  await expect(relic.getByRole('cell').nth(1)).toHaveText(`—${noGems}`);
  // The only input with this export: the flag the export can't show (D49).
  await expect(
    main.getByLabel('Permanent 2x Game Speed', { exact: true }),
  ).toHaveValue('');
  // Inputs and outputs only (D54): no assumptions or explanations.
  await expect(main).not.toContainText('wiki');
  await expect(main).not.toContainText('Assumptions');
});

test('the lootbug advisor names an imported value out of range', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  // A jackpot chance above 100% can't be right; only a new export can change an imported stat.
  await importExport(
    page,
    changedExport('"freebie_5x_chance": 14.0', '"freebie_5x_chance": 101'),
  );
  await openTool(page);

  // The prices still show; both estimates need the jackpot chance.
  const speed = main
    .getByRole('table', { name: 'Gem buffs' })
    .getByRole('row', { name: /^2x Game Speed/ });
  await expect(speed.getByRole('cell')).toHaveText(['12', '—']);
  await expect(
    speed.getByRole('img', { name: 'Export value out of range' }),
  ).toBeVisible();
  await expect(main.getByRole('alert')).toHaveText(
    'Out of range in your export: Freebie 5x Chance.',
  );
  await expect(main.getByLabel('Freebie 5x Chance')).toHaveCount(0);
});

test('the lootbug advisor asks for a stat the export lacks and saves it as a manual stat', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  await importExport(page, changedExport('"freebie_5x_chance": 14.0,', ''));
  await openTool(page);

  const speed = main
    .getByRole('table', { name: 'Gem buffs' })
    .getByRole('row', { name: /^2x Game Speed/ });
  await expect(
    speed.getByRole('img', { name: 'Needs your input' }),
  ).toBeVisible();
  const field = main.getByLabel('Freebie 5x Chance');
  await field.fill('14');
  await field.press('Enter');
  await expect(speed.getByRole('cell')).toHaveText(['12', '140', '+128']);
  // Still there to change, and the user page shows the same manual value.
  await expect(field).toHaveValue('14');
  await page.goto('/me');
  const stats = main.getByRole('region', { name: 'Manual stats' });
  await stats.getByLabel('Filter stats').fill('Freebie 5x Chance');
  await expect(
    stats
      .getByRole('listitem')
      .filter({ has: page.getByText('Freebie 5x Chance', { exact: true }) }),
  ).toContainText('14 (manual)');
});

test('the lootbug advisor shows a missing input above the table in its card', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  await importExport(page, changedExport('"freebie_5x_chance": 14.0,', ''));
  await page.getByRole('banner').getByRole('link', { name: 'AIOM' }).click();

  const card = main.getByRole('article', { name: 'Lootbug advisor' });
  const field = card.getByLabel('Freebie 5x Chance');
  const table = card.getByRole('table', { name: 'Gem buffs' });
  const top = async (part: typeof field) =>
    (await part.boundingBox())?.y ?? Number.NaN;
  expect(await top(field)).toBeLessThan(await top(table));
  // Once nothing is missing, the outputs come first.
  await field.fill('14');
  await field.press('Enter');
  await expect(
    table.getByRole('row', { name: /^2x Game Speed/ }),
  ).toContainText('+128');
  expect(await top(table)).toBeLessThan(await top(field));
});

test('the lootbug advisor refuses a value it cannot use, at its field', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  await importExport(
    page,
    changedExport('"lootbug_gem_cost_reduction": 3.0,', ''),
  );
  await openTool(page);

  // The cheapest buff costs 15 gems: a reduction of 15 or more prices nothing.
  const field = main.getByLabel('Lootbug Gem Cost Reduction');
  await field.fill('20');
  await field.press('Enter');
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect(field).toHaveAccessibleDescription('Must be below 15.');
  await expect(field).toHaveValue('20');
  await field.fill('3');
  await field.press('Enter');
  await expect(field).toHaveAttribute('aria-invalid', 'false');
  await expect(
    main
      .getByRole('table', { name: 'Gem buffs' })
      .getByRole('row', { name: /^2x Game Speed/ })
      .getByRole('cell'),
  ).toHaveText(['12', '140', '+128']);

  // The user page takes any reduction; the advisor names the one it can't use, at its field.
  await page.clock.install();
  await page.goto('/me');
  const stats = main.getByRole('region', { name: 'Manual stats' });
  await stats.getByLabel('Filter stats').fill('Lootbug Gem Cost Reduction');
  const row = stats.getByRole('listitem').filter({
    has: page.getByText('Lootbug Gem Cost Reduction', { exact: true }),
  });
  // The row's value counts as seen after 2 s on screen (D46).
  await page.clock.fastForward(2000);
  const input = row.getByLabel('Lootbug Gem Cost Reduction', { exact: true });
  await input.fill('20');
  await input.press('Enter');
  await expect(row).toContainText('20 (manual)');
  await openTool(page);
  await expect(field).toHaveValue('20');
  await expect(field).toHaveAccessibleDescription('Must be below 15.');
  await expect(main.getByRole('table', { name: 'Gem buffs' })).toHaveCount(0);
});

test('a Permanent 2x Game Speed set in the advisor brings 0 gems back', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  await importExport(page);
  await openTool(page);

  const gems = main.getByRole('table', { name: 'Gem buffs' });
  const speed = gems.getByRole('row', { name: /^2x Game Speed/ });
  const itemChests = gems.getByRole('row', { name: /^Item Chests/ });
  const flag = main.getByLabel('Permanent 2x Game Speed', { exact: true });

  await flag.selectOption('Yes');
  await expect(speed.getByRole('cell')).toHaveText(['12', '0', '-12']);
  await expect(
    speed.getByRole('img', { name: 'Permanent: adds time you never reach' }),
  ).toBeVisible();
  await speed
    .getByRole('button', { name: 'Permanent: adds time you never reach' })
    .click();
  await expect(speed.getByRole('rowheader')).toContainText(
    'Permanent: adds time you never reach',
  );
  // A Blue Cow's 2x Game Speed adds to the same timer (in-game check, 2026-11-30).
  await expect(itemChests.getByRole('cell')).toHaveText(['12', '0', '-12']);
  await expect(
    itemChests.getByRole('img', {
      name: 'Permanent 2x Game Speed: Blue Cows add time you never reach',
    }),
  ).toBeVisible();

  // The same manual stat the user page edits (D54).
  await page.clock.install();
  await page.goto('/me');
  const stats = main.getByRole('region', { name: 'Manual stats' });
  /** The Permanent flag row `label` on /me. */
  const row = async (label: string) => {
    await stats.getByLabel('Filter stats').fill(label);
    return stats
      .getByRole('listitem')
      .filter({ has: page.getByText(label, { exact: true }) });
  };
  await expect(await row('Permanent 2x Game Speed')).toContainText(
    'Yes (manual)',
  );
  // A permanent buff the advisor doesn't compute keeps its reason and gets the mark.
  const starRow = await row('Permanent 2x Star Spawn Rate');
  // The select asks first until its row has been on screen for 2 s (D46).
  await page.clock.fastForward(2000);
  await starRow
    .getByLabel('Permanent 2x Star Spawn Rate', { exact: true })
    .selectOption('Yes');
  await expect(starRow).toContainText('Yes (manual)');
  await openTool(page);
  const starSpawn = gems.getByRole('row', { name: /^2x Star Spawn Rate/ });
  await expect(starSpawn.getByRole('img', { name: noGems })).toBeVisible();
  await expect(
    starSpawn.getByRole('img', {
      name: 'Permanent: adds time you never reach',
    }),
  ).toBeVisible();

  // No: the player says it runs out, so the estimates count.
  await flag.selectOption('No');
  await expect(speed.getByRole('cell')).toHaveText(['12', '140', '+128']);
  await expect(
    speed.getByRole('img', { name: 'Permanent: adds time you never reach' }),
  ).toHaveCount(0);
});

test('a click on a mark that leaves a saving field lands', async ({ page }) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  await importExport(
    page,
    changedExport('"lootbug_gem_cost_reduction": 3.0,', ''),
  );
  await openTool(page);

  const field = main.getByLabel('Lootbug Gem Cost Reduction');
  await field.fill('3');
  await field.press('Enter');
  const itemChests = main
    .getByRole('table', { name: 'Gem buffs' })
    .getByRole('row', { name: /^Item Chests/ });
  await expect(itemChests.getByRole('cell').first()).toHaveText('12');
  // Leaving the field saves the new reduction, which reprices the row under the click.
  await field.fill('4');
  const funnel = itemChests.getByRole('button', {
    name: 'Counts Blue Cows only',
  });
  await funnel.click();
  await expect(itemChests.getByRole('cell').first()).toHaveText('11');
  await expect(itemChests.getByRole('rowheader')).toContainText(
    'Counts Blue Cows only',
  );
  await expect(funnel).toBeFocused();
});

test('the marks of a row are separate 24 px targets on a phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  await importExport(page);
  await openTool(page);
  await main
    .getByLabel('Permanent 2x Game Speed', { exact: true })
    .selectOption('Yes');

  const itemChests = main
    .getByRole('table', { name: 'Gem buffs' })
    .getByRole('row', { name: /^Item Chests/ });
  const funnel = 'Counts Blue Cows only';
  const permanent =
    'Permanent 2x Game Speed: Blue Cows add time you never reach';
  const box = async (name: string) => {
    const found = await itemChests.getByRole('button', { name }).boundingBox();
    if (found === null) throw new Error(`No ${name} button`);
    return found;
  };
  const funnelBox = await box(funnel);
  const permanentBox = await box(permanent);
  for (const { width, height } of [funnelBox, permanentBox]) {
    expect(width).toBeGreaterThanOrEqual(24);
    expect(height).toBeGreaterThanOrEqual(24);
  }
  expect(funnelBox.x + funnelBox.width).toBeLessThanOrEqual(permanentBox.x);
  // A tap just right of the funnel's glyph is the funnel's.
  const glyph = await itemChests
    .getByRole('img', { name: funnel })
    .boundingBox();
  if (glyph === null) throw new Error('No funnel glyph');
  await page.mouse.click(glyph.x + glyph.width + 2, glyph.y + glyph.height / 2);
  await expect(itemChests.getByRole('rowheader')).toContainText(funnel);
  await expect(itemChests.getByRole('rowheader')).not.toContainText(
    'Blue Cows add time',
  );
});

test('a click on a mark that saves the last missing input lands on a phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Add Lootbug advisor' }).click();
  await importExport(page, changedExport('"freebie_5x_chance": 14.0,', ''));
  await openTool(page);
  await main
    .getByLabel('Permanent 2x Game Speed', { exact: true })
    .selectOption('No');

  // Leaving the field saves the last missing input, which moves the table above the fields.
  await main.getByLabel('Freebie 5x Chance').fill('14');
  const itemChests = main
    .getByRole('table', { name: 'Gem buffs' })
    .getByRole('row', { name: /^Item Chests/ });
  const funnel = itemChests.getByRole('button', {
    name: 'Counts Blue Cows only',
  });
  await funnel.click();
  await expect(itemChests.getByRole('cell')).toHaveText(['12', '41', '+29']);
  await expect(itemChests.getByRole('rowheader')).toContainText(
    'Counts Blue Cows only',
  );
  await expect(funnel).toBeFocused();
});
