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

const bombShots =
  "Brings gems only through extra bomb shots: a Gem Bomb's gems or, for a Founder, a Founders Bomb's 2x Game Speed. Your export has no Gem Bomb Gem Chance, and the wiki doesn't say how the extra recharge or charges turn into shots of either bomb.";
const noGems =
  'Gives no gems, and the wiki puts no gem value on what it gives instead.';

/** The owner's Not computed buffs: name, price (cost − 3) and reason. */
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

  await expect(main).toContainText(
    "Prices are a regular Lootbug's; a Golden Lootbug's offer is free.",
  );
  const gems = main.getByRole('region', { name: 'Gems back' });
  await expect(gems.getByRole('columnheader')).toHaveText([
    'Buff',
    'Price',
    'Gems back (estimate)',
    'Net (estimate)',
  ]);
  await expect(gems).toContainText(
    "which count only while your banked freebies aren't at their cap",
  );
  await expect(main).not.toContainText('higher');
  // In-game check, 2026-11-30: a second 2x Game Speed adds its time, so a 2x that never runs out
  // makes more of it worth nothing. The export can't show that.
  await expect(gems).toContainText(
    'If your 2x Game Speed already runs all the time and its timer keeps growing',
  );
  await expect(gems).toContainText(
    'Then 2x Game Speed brings you no extra freebie gems, and neither do the Blue Cows in Item Chests.',
  );
  await expect(main).toContainText(
    "Item Chests: 5 chests (the buff's chests × your Lootbug Loot Multiplier, rounded down)",
  );
  // 15 gems − the owner's Lootbug Gem Cost Reduction of 3. 2x Game Speed: 600 s × 1.92 / 414 s
  // × 50.5 gems a freebie cooldown. Item Chests: 5.75 chests, rounded down to 5 (owner check [72],
  // 2026-11-30), × 15 items × 0.2% Blue Cows × 238.
  const itemChests = gems.getByRole('row', { name: /^Item Chests/ });
  await expect(itemChests.getByRole('rowheader')).toHaveText(
    'Item Chests (Blue Cows only)',
  );
  await expect(itemChests.getByRole('cell')).toHaveText([
    '12',
    '35.7',
    '+23.7',
  ]);
  const speed = gems.getByRole('row', { name: /^2x Game Speed/ });
  await expect(speed.getByRole('cell')).toHaveText(['12', '140', '+128']);

  const skipped = main.getByRole('region', { name: 'Not computed' });
  await expect(skipped.getByRole('listitem')).toHaveCount(notComputed.length);
  for (const [name, price, reason] of notComputed) {
    // The name, the price and the reason, and no gems back.
    await expect(
      skipped.getByRole('listitem').filter({ hasText: name }),
    ).toHaveText(`${name}${String(price)} gems${reason}`);
  }

  // In-game check, 2026-11-30: the cost reduction, the lootbug's and the Blue Cow's 2x Game Speed
  // timer and stacking, the Item Chest size and the chests' rounding are settled. Left: rates as
  // given, freebies only, Stonks, the Blue Cow's duration and chest chance rounding.
  const assumptions = main.getByRole('region', { name: 'Assumptions' });
  await expect(assumptions.getByRole('listitem')).toHaveCount(5);
  await expect(main).not.toContainText("comes off every buff's cost");
  await expect(main).not.toContainText(
    "A Blue Cow's 2x Game Speed works like a lootbug's",
  );
  await expect(assumptions).toContainText('2.4x Stonks Multiplier');
});

test('the lootbug advisor asks for a new export when an imported value is out of range', async ({
  page,
}) => {
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Enable Lootbug advisor' }).click();

  // A jackpot chance above 100% can't be right; the user page can't edit an imported stat.
  const text = readFileSync(ownerExport, 'utf8');
  const invalid = text.replace(
    '"freebie_5x_chance": 14.0',
    '"freebie_5x_chance": 101',
  );
  expect(invalid).not.toBe(text);
  await page.goto('/me');
  const importer = main.getByRole('region', { name: 'Import game export' });
  await importer.getByLabel('Or pick a file').setInputFiles({
    name: 'export.json',
    mimeType: 'application/json',
    buffer: Buffer.from(invalid),
  });
  await importer.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer.getByRole('status')).toContainText(
    'Imported the v2.2.52 export.',
  );
  await openTool(page);

  // The prices still show; both estimates need the jackpot chance.
  const gems = main.getByRole('region', { name: 'Gems back' });
  await expect(
    gems.getByRole('row', { name: /^2x Game Speed/ }).getByRole('cell'),
  ).toHaveText(['12', 'Not estimated']);
  await expect(gems).toContainText(
    'Your imported export has these out of their range',
  );
  await expect(gems).toContainText('Import an export with a valid value');
  await expect(
    gems.getByRole('listitem').filter({ hasText: 'Freebie 5x Chance' }),
  ).toHaveCount(2);
  await expect(gems).not.toContainText('Set these on your');
  // Without an estimate nothing is assumed, so there's no Assumptions section.
  await expect(main.getByRole('region', { name: 'Assumptions' })).toHaveCount(
    0,
  );
});

test('a Permanent 2x Game Speed set on the user page brings 0 gems back', async ({
  page,
}) => {
  // The select asks first until its row has been on screen for 2 s (D46).
  await page.clock.install();
  const main = page.getByRole('main');
  await page.goto('/tools');
  await main.getByRole('button', { name: 'Enable Lootbug advisor' }).click();
  await page.goto('/me');
  const importer = main.getByRole('region', { name: 'Import game export' });
  await importer.getByLabel('Or pick a file').setInputFiles(ownerExport);
  await importer.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer.getByRole('status')).toHaveText(
    'Imported the v2.2.52 export.',
  );

  /** Sets a Permanent flag (2x Game Speed by default) on /me, then opens the advisor. */
  const setFlag = async (
    choice: 'Yes' | 'No',
    label = 'Permanent 2x Game Speed',
  ) => {
    const stats = main.getByRole('region', { name: 'Manual stats' });
    await stats.getByLabel('Filter stats').fill(label);
    const row = stats
      .getByRole('listitem')
      .filter({ has: page.getByText(label, { exact: true }) });
    await page.clock.fastForward(2000);
    await row.getByLabel(label, { exact: true }).selectOption(choice);
    await expect(row).toContainText(`${choice} (manual)`);
    await openTool(page);
  };
  const gems = main.getByRole('region', { name: 'Gems back' });
  const speed = gems.getByRole('row', { name: /^2x Game Speed/ });
  const itemChests = gems.getByRole('row', { name: /^Item Chests/ });
  const fixedNote = 'If your 2x Game Speed already runs all the time';

  await setFlag('Yes');
  await expect(speed.getByRole('rowheader')).toHaveText(
    '2x Game SpeedPermanent: buying adds time you never reach.',
  );
  await expect(speed.getByRole('cell')).toHaveText(['12', '0', '-12']);
  // A Blue Cow's 2x Game Speed adds to the same timer (in-game check, 2026-11-30).
  await expect(itemChests.getByRole('rowheader')).toHaveText(
    'Item Chests (Blue Cows only)Your 2x Game Speed is permanent: the Blue Cows in these chests add time you never reach.',
  );
  await expect(itemChests.getByRole('cell')).toHaveText(['12', '0', '-12']);
  await expect(gems).not.toContainText(fixedNote);
  // Nothing left rests on the freebie stats.
  await expect(main.getByRole('region', { name: 'Assumptions' })).toHaveCount(
    0,
  );
  await expect(main).not.toContainText('A freebie cooldown brings');

  // A permanent buff the advisor doesn't compute keeps its reason and gets the note.
  await page.goto('/me');
  await setFlag('Yes', 'Permanent 2x Star Spawn Rate');
  const starSpawn = main
    .getByRole('region', { name: 'Not computed' })
    .getByRole('listitem')
    .filter({ hasText: '2x Star Spawn Rate' });
  await expect(starSpawn).toContainText('Gives no gems');
  await expect(starSpawn).toContainText(
    'Permanent: buying adds time you never reach.',
  );

  // No: the player says it runs out, so the estimates count and the fixed note goes too.
  await page.goto('/me');
  await setFlag('No');
  await expect(speed.getByRole('rowheader')).toHaveText('2x Game Speed');
  await expect(speed.getByRole('cell')).toHaveText(['12', '140', '+128']);
  await expect(gems).not.toContainText(fixedNote);
  await expect(main).toContainText('A freebie cooldown brings');
});
