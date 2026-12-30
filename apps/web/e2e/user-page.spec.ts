import { readFile } from 'node:fs/promises';
import { expect, type Page, test } from '@playwright/test';

/** A synthetic export; time 46000.5 is 2025-12-09 12:00. */
const exportText = JSON.stringify({
  version: 'v2.2.20',
  time: 46000.5,
  stats: { obelisk_level: 12, pickaxe_damage: 1500, brand_new_stat: 1 },
});

const importSection = (page: Page) =>
  page.getByRole('main').getByRole('region', { name: 'Import game export' });

/** Pastes `exportText` on /me and applies it from the summary. */
const importExport = async (page: Page) => {
  await page.goto('/me');
  const importer = importSection(page);
  await importer.getByLabel('Export text').fill(exportText);
  const summary = importer.getByRole('group', { name: 'Export summary' });
  await expect(summary).toContainText('v2.2.20');
  await expect(summary).toContainText('2025-12-09 12:00');
  await expect(summary).toContainText(
    'Keys AIOM does not know (kept, not used) (1)',
  );
  await summary.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer.getByRole('status')).toHaveText(
    'Imported the v2.2.20 export.',
  );
  await expect(summary).toHaveCount(0);
};

test('an imported export shows a summary first and is kept after a reload', async ({
  page,
}) => {
  await importExport(page);
  await page.reload();
  await expect(importSection(page)).toContainText(
    'Current export: v2.2.20, exported 2025-12-09 12:00.',
  );
});

test('the buffs ticked as running at export are saved with it', async ({
  page,
}) => {
  await page.goto('/me');
  const importer = importSection(page);
  await importer.getByLabel('Export text').fill(exportText);
  const summary = importer.getByRole('group', { name: 'Export summary' });
  await summary
    .getByRole('group', { name: 'Buffs running when you exported' })
    .getByLabel('3x Super Star Spawn Rate')
    .check();
  await summary.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer.getByRole('status')).toHaveText(
    'Imported the v2.2.20 export.',
  );
  await page.reload();
  await expect(importSection(page)).toContainText(
    'Buffs running at export: 3x Super Star Spawn Rate.',
  );
});

test('text that is not JSON shows an error and no summary', async ({
  page,
}) => {
  await page.goto('/me');
  const importer = importSection(page);
  await importer.getByLabel('Export text').fill('{"version":');
  await expect(importer.getByRole('alert')).toContainText('not valid JSON');
  await expect(
    importer.getByRole('group', { name: 'Export summary' }),
  ).toHaveCount(0);
});

test('applying with the keyboard keeps focus in the form and announces the result', async ({
  page,
}) => {
  await page.goto('/me');
  const importer = importSection(page);
  // A live region is announced only when it is in the page before its text changes.
  const status = importer.getByRole('status');
  await expect(status).toBeEmpty();
  const input = importer.getByLabel('Export text');
  await input.fill(exportText);
  await importer.getByRole('button', { name: 'Apply import' }).press('Enter');
  await expect(status).toHaveText('Imported the v2.2.20 export.');
  await expect(input).toBeFocused();
});

test('a file too big to be an export is refused before it is read', async ({
  page,
}) => {
  await page.goto('/me');
  const importer = importSection(page);
  // Over 4 bytes per character of the engine's 250,000-character limit.
  await importer.getByLabel('Or pick a file').setInputFiles({
    name: 'big.json',
    mimeType: 'application/json',
    buffer: Buffer.alloc(1_000_001, 'x'),
  });
  await expect(importer.getByRole('status')).toHaveText(
    'This file is too big to be a stats export.',
  );
  await expect(importer.getByLabel('Export text')).toHaveValue('');
});

/** The stat menu each stat these tests use is in. */
const menuOf: Readonly<Record<string, string>> = {
  'Player Level': 'Progress',
  'Obelisk Level': 'Progress',
  'Pickaxe Damage': 'Pickaxe',
  'Auto-Bomber Unlocked': 'Bombs',
  'Permanent 2x Game Speed': 'Buffs',
  'Permanent 3x Experience': 'Buffs',
};

/** Opens `menu`'s stats from its tile on /me, unless they are shown. */
const openMenu = async (page: Page, menu: string) => {
  const stats = page.getByRole('main').getByRole('region', { name: 'Stats' });
  if (await page.getByRole('heading', { level: 1, name: menu }).isVisible())
    return stats;
  await stats
    .getByRole('link', { name: new RegExp(`^${menu}\\b`, 'u') })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(menu);
  return stats;
};

/** The stat row whose label is exactly `label`, on its menu's page. */
const statRow = async (page: Page, label: string) => {
  const stats = await openMenu(page, menuOf[label] ?? '');
  return stats
    .getByRole('listitem')
    .filter({ has: page.getByText(label, { exact: true }) });
};

test('imported values show as effective stats from the export', async ({
  page,
}) => {
  await importExport(page);
  await expect(await statRow(page, 'Pickaxe Damage')).toContainText(
    '1.5k (from export)',
  );
  const level = await statRow(page, 'Obelisk Level');
  await expect(level).toContainText('12 (from export)');
  // The export has it: no manual input.
  await expect(level.getByRole('textbox')).toHaveCount(0);
});

test('a manual stat is checked, saved and still there after a reload', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/me');
  const row = await statRow(page, 'Player Level');
  await expect(row).toContainText('— (missing)');
  await letSee(page);

  const input = row.getByLabel('Player Level', { exact: true });
  await input.fill('0');
  await input.press('Enter');
  await expect(row.getByRole('alert')).toContainText('at least 1');

  await input.fill('250');
  await input.press('Enter');
  await expect(row).toContainText('250 (manual)');
  await expect(row.getByRole('alert')).toHaveCount(0);

  await page.reload();
  const reloaded = await statRow(page, 'Player Level');
  await expect(reloaded).toContainText('250 (manual)');
  await expect(
    reloaded.getByLabel('Player Level', { exact: true }),
  ).toHaveValue('250');
});

/** Saves a doc with `profile` in this browser, as the app does, and reloads /me. */
const seedProfile = async (page: Page, profile: unknown) => {
  const updatedAt = '2026-11-01T10:00:00.000Z';
  const record = {
    owner: null,
    synced: false,
    doc: { schemaVersion: 1, enabledTools: [], profile, updatedAt },
  };
  await page.goto('/me');
  await page.evaluate((saved) => {
    localStorage.setItem('aiom.user', saved);
  }, JSON.stringify(record));
  await page.reload();
};

/**
 * Lets the values on screen count as seen. Clear, the select and a typed draft ask first until a
 * value has been on screen for 2 s, and a page load starts with none seen (D46). Needs
 * `page.clock.install()`.
 */
const letSee = (page: Page) => page.clock.fastForward(2000);

/** A profile with a manual value out of range, and how its row explains it. */
const rejectedProfile = {
  schemaVersion: 1,
  manual: { player_level: 0 },
  updatedAt: '2026-11-01T10:00:00.000Z',
};
const rejectedNote =
  'Your manual value 0 is not used: Expected at least 1, got 0.';

test('a saved value the engine rejects shows as invalid and can be cleared', async ({
  page,
}) => {
  await page.clock.install();
  await seedProfile(page, rejectedProfile);
  const row = await statRow(page, 'Player Level');
  await expect(row).toContainText('— (invalid)');
  await expect(row).toContainText(rejectedNote);

  await letSee(page);
  await row.getByRole('button', { name: 'Clear manual Player Level' }).click();
  await expect(row).toContainText('— (missing)');
  await expect(row).not.toContainText('is not used');
  await page.reload();
  await expect(await statRow(page, 'Player Level')).toContainText(
    '— (missing)',
  );
});

test('each Clear removes only the value it is next to', async ({ page }) => {
  const profile = {
    ...rejectedProfile,
    manual: { player_level: 100 },
    quarantinedManual: { player_level: '[7]' },
  };
  const note = 'Your manual value [7] is not used';
  await page.clock.install();
  await seedProfile(page, profile);
  let row = await statRow(page, 'Player Level');
  await expect(row).toContainText('100 (manual)');
  await letSee(page);
  await row.getByRole('button', { name: 'Clear manual Player Level' }).click();
  await expect(row).not.toContainText(note);
  await page.reload();
  row = await statRow(page, 'Player Level');
  await expect(row).toContainText('100 (manual)');
  await expect(row).not.toContainText(note);

  await seedProfile(page, profile);
  row = await statRow(page, 'Player Level');
  await letSee(page);
  await row.getByRole('button', { name: 'Clear Player Level' }).click();
  await expect(row).toContainText('— (invalid)');
  await expect(row).toContainText(note);
});

test('Clear asks until the row has shown the value for 2 s: category open, not filtered out, tab visible', async ({
  page,
}) => {
  await page.clock.install();
  await seedProfile(page, {
    ...rejectedProfile,
    manual: { player_level: 100 },
  });
  const stats = page
    .getByRole('main')
    .getByRole('region', { name: 'Manual stats' });
  const row = stats
    .locator('li')
    .filter({ has: page.getByText('Player Level', { exact: true }) });
  const clear = row.getByRole('button', { name: 'Clear Player Level' });
  /** Keep saved writes nothing, so 100 stays unseen for the next step. */
  const clearAsks = async () => {
    await clear.click();
    await expect(row.getByRole('alert')).toContainText('Saved: 100.');
    await page.clock.fastForward(500); // The prompt's buttons take a press after 500 ms (D46).
    await row.getByRole('button', { name: 'Keep saved Player Level' }).click();
  };
  const setTab = (state: string) =>
    page.evaluate((visibility) => {
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        value: visibility,
      });
      document.dispatchEvent(new Event('visibilitychange'));
    }, state);
  // Each step keeps the row off screen in one way for 3 s, then shows it again.
  await page.clock.fastForward(3000); // Progress starts closed.
  await stats.locator('summary', { hasText: 'Progress' }).click();
  await clearAsks();
  const filter = stats.getByLabel('Filter stats');
  await filter.fill('Obelisk Level');
  await expect(row).toBeHidden();
  await page.clock.fastForward(3000);
  await filter.fill('');
  await clearAsks();
  await setTab('hidden');
  await page.clock.fastForward(3000);
  await setTab('visible');
  await clearAsks();
  await letSee(page);
  await clear.click();
  await expect(row).toContainText('— (missing)');
});

/**
 * Seeds a manual Player Level of 100 and opens its row with time standing still: a press comes as
 * the prompt appears until `fastForward` moves time. The clock pauses a minute after it starts, so
 * loading the page can't run past the pause.
 */
const pausedRow = async (page: Page) => {
  const start = Date.parse('2026-11-01T10:00:00.000Z');
  await page.clock.install({ time: start });
  await seedProfile(page, {
    ...rejectedProfile,
    manual: { player_level: 100 },
  });
  await page.clock.pauseAt(start + 60_000);
  return statRow(page, 'Player Level');
};

test('Use mine takes a click with no press, as from assistive tech, 500 ms after the prompt appeared', async ({
  page,
}) => {
  const row = await pausedRow(page);
  await row.getByRole('button', { name: 'Clear Player Level' }).click();
  const conflict = row.getByRole('alert');
  await expect(conflict).toContainText('Saved: 100. Yours: not set.');
  const click = () =>
    conflict
      .getByRole('button', { name: 'Use mine for Player Level' })
      .evaluate((button: HTMLElement) => {
        button.click();
      });
  await click();
  await expect(row).toContainText('100 (manual)');
  await expect(conflict).toContainText('Saved: 100. Yours: not set.');
  await page.clock.fastForward(500);
  await click();
  await expect(row).toContainText('— (missing)');
  await expect(conflict).toHaveCount(0);
});

test('Space pressed on Keep saved and released on Use mine after a Tab answers nothing', async ({
  page,
}) => {
  const row = await pausedRow(page);
  await row.getByRole('button', { name: 'Clear Player Level' }).click();
  const conflict = row.getByRole('alert');
  await expect(conflict).toContainText('Saved: 100. Yours: not set.');
  await conflict
    .getByRole('button', { name: 'Keep saved Player Level' })
    .focus();
  await page.keyboard.down(' ');
  await page.keyboard.press('Tab');
  await page.clock.fastForward(500);
  // Space still held: it repeats on Use mine and is released there.
  await page.keyboard.down(' ');
  await page.keyboard.up(' ');
  await expect(conflict).toContainText('Saved: 100. Yours: not set.');
  await expect(row).toContainText('100 (manual)');
});

test('a left press on Use mine while the right button is held counts from that press', async ({
  page,
}) => {
  const row = await pausedRow(page);
  await row.getByRole('button', { name: 'Clear Player Level' }).click();
  const conflict = row.getByRole('alert');
  await expect(conflict).toContainText('Saved: 100. Yours: not set.');
  // A chord: the left press fires a mousedown but no pointerdown.
  await page.mouse.move(1, 1);
  await page.mouse.down({ button: 'right' });
  await conflict
    .getByRole('button', { name: 'Use mine for Player Level' })
    .hover();
  await page.mouse.down();
  await page.clock.fastForward(700);
  await page.mouse.up();
  await page.mouse.up({ button: 'right' });
  await expect(conflict).toContainText('Saved: 100. Yours: not set.');
  await expect(row).toContainText('100 (manual)');
});

test('a double-click whose first press puts up a prompt answers nothing', async ({
  page,
}) => {
  const row = await pausedRow(page);
  // The draft begins before 100 has been seen, so its commit asks.
  await row.getByLabel('Player Level', { exact: true }).fill('120');
  // The first press, beside the field, puts the prompt up, and the second lands on Use mine.
  await row.getByText('(manual)').click();
  const conflict = row.getByRole('alert');
  await expect(conflict).toContainText('Saved: 100. Yours: 120.');
  const useMine = conflict.getByRole('button', {
    name: 'Use mine for Player Level',
  });
  await useMine.hover();
  await page.mouse.down({ clickCount: 2 });
  await page.mouse.up({ clickCount: 2 });
  await expect(conflict).toContainText('Saved: 100. Yours: 120.');
  await expect(row).toContainText('100 (manual)');
  await page.clock.fastForward(500);
  await useMine.click();
  await expect(row).toContainText('120 (manual)');
  await expect(conflict).toHaveCount(0);
});

test('Clear keeps focus in its row, also for a manual value the export hides', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/me');
  let row = await statRow(page, 'Obelisk Level');
  const input = row.getByLabel('Obelisk Level', { exact: true });
  await letSee(page);
  await input.fill('5');
  await input.press('Enter');
  await row.getByRole('button', { name: 'Clear Obelisk Level' }).click();
  await expect(row).toContainText('— (missing)');
  await expect(input).toBeFocused();

  await input.fill('5');
  await input.press('Enter');
  await expect(row).toContainText('5 (manual)');
  await importExport(page);
  row = await statRow(page, 'Obelisk Level');
  await expect(row).toContainText(
    'Your manual value 5 is not used: the export has this stat.',
  );
  // 5 was saved before the import's page load, and the import hides it rather than saving it.
  await letSee(page);
  await row.getByRole('button', { name: 'Clear manual Obelisk Level' }).click();
  await expect(row).not.toContainText('is not used');
  await expect(row).toContainText('12 (from export)');
  await expect(row).toBeFocused();
});

test('a note or an inline error describes its input', async ({ page }) => {
  await page.clock.install();
  await seedProfile(page, rejectedProfile);
  const input = (await statRow(page, 'Player Level')).getByLabel(
    'Player Level',
    { exact: true },
  );
  await expect(input).toHaveAccessibleDescription(rejectedNote);
  await letSee(page);
  await input.fill('0');
  await input.press('Enter');
  await expect(input).toHaveAccessibleDescription(
    `${rejectedNote} Player Level: Expected at least 1, got 0`,
  );
});

test('clearing the filter keeps the groups the user opened open', async ({
  page,
}) => {
  await page.goto('/me');
  const stats = page
    .getByRole('main')
    .getByRole('region', { name: 'Manual stats' });
  const group = (category: string) =>
    stats
      .locator('details')
      .filter({ has: page.locator('summary', { hasText: category }) });
  await group('Pickaxe').locator('summary').click();
  await expect(group('Pickaxe')).toHaveJSProperty('open', true);

  const filter = stats.getByLabel('Filter stats');
  await filter.fill('player level');
  await expect(group('Progress')).toHaveJSProperty('open', true);
  await filter.fill('');
  await expect(group('Pickaxe')).toHaveJSProperty('open', true);
  await expect(group('Progress')).toHaveJSProperty('open', false);
});

test('a new filter opens the matching groups the user closed', async ({
  page,
}) => {
  await page.goto('/me');
  const stats = page
    .getByRole('main')
    .getByRole('region', { name: 'Manual stats' });
  const progress = stats
    .locator('details')
    .filter({ has: page.locator('summary', { hasText: 'Progress' }) });
  const filter = stats.getByLabel('Filter stats');
  await filter.fill('player level');
  await expect(progress).toHaveJSProperty('open', true);
  await progress.locator('summary').click();
  await expect(progress).toHaveJSProperty('open', false);

  await filter.fill('obelisk level');
  await expect(progress).toHaveJSProperty('open', true);
  await expect(
    stats.getByLabel('Obelisk Level', { exact: true }),
  ).toBeVisible();
  // The user never opened it without a filter.
  await filter.fill('');
  await expect(progress).toHaveJSProperty('open', false);
});

test('a yes/no stat is set from its select, kept after a reload and unset', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/me');
  const label = 'Auto-Bomber Unlocked';
  const select = (await statRow(page, label)).getByLabel(label, {
    exact: true,
  });
  await letSee(page);
  await select.selectOption('Yes');
  await expect(await statRow(page, label)).toContainText('Yes (manual)');

  await page.reload();
  const row = await statRow(page, label);
  await expect(row).toContainText('Yes (manual)');
  const reloaded = row.getByLabel(label, { exact: true });
  await expect(reloaded).toHaveValue('true');
  await letSee(page);
  await reloaded.selectOption('No');
  await expect(row).toContainText('No (manual)');
  await reloaded.selectOption('Not set');
  await expect(row).toContainText('— (missing)');
});

test('the buff ticks start from the permanent buffs, stay through a saved change and reset for another export', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/me');
  const setPermanent = async (label: string) => {
    const select = (await statRow(page, label)).getByLabel(label, {
      exact: true,
    });
    await letSee(page);
    await select.selectOption('Yes');
    await expect(await statRow(page, label)).toContainText('Yes (manual)');
  };
  await setPermanent('Permanent 2x Game Speed');
  const importer = importSection(page);
  await importer.getByLabel('Export text').fill(exportText);
  const buffs = importer.getByRole('group', {
    name: 'Buffs running when you exported',
  });
  const box = (name: string) => buffs.getByLabel(name, { exact: true });
  await expect(box('2x Game Speed')).toBeChecked();
  await box('2x Ore').check();
  await box('2x Game Speed').uncheck();

  // A saved change while the summary is open (a synced one reaches it the same way) keeps them.
  await setPermanent('Permanent 3x Experience');
  await expect(box('2x Ore')).toBeChecked();
  await expect(box('2x Game Speed')).not.toBeChecked();
  await expect(box('3x Experience')).not.toBeChecked();

  // Another export starts again from the permanent buffs.
  await importer
    .getByLabel('Export text')
    .fill(exportText.replace('46000.5', '46001.5'));
  await expect(box('2x Ore')).not.toBeChecked();
  await expect(box('2x Game Speed')).toBeChecked();
  await expect(box('3x Experience')).toBeChecked();

  // After an import here, the next export starts from its ticks plus the permanent buffs.
  await box('2x Ore').check();
  await box('2x Game Speed').uncheck();
  await importer.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer.getByRole('status')).toHaveText(
    'Imported the v2.2.20 export.',
  );
  await importer
    .getByLabel('Export text')
    .fill(exportText.replace('46000.5', '46002.5'));
  await expect(box('2x Ore')).toBeChecked();
  await expect(box('2x Game Speed')).toBeChecked();
});

test('the buff ticks of the last import start ticked for the next one', async ({
  page,
}) => {
  await page.goto('/me');
  const importer = importSection(page);
  const buffs = importer.getByRole('group', {
    name: 'Buffs running when you exported',
  });
  const box = (name: string) => buffs.getByLabel(name, { exact: true });
  await importer.getByLabel('Export text').fill(exportText);
  await box('2x Ore').check();
  await importer.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer.getByRole('status')).toHaveText(
    'Imported the v2.2.20 export.',
  );
  await page.reload();
  await importer
    .getByLabel('Export text')
    .fill(exportText.replace('46000.5', '46001.5'));
  await expect(box('2x Ore')).toBeChecked();
  await expect(box('2x Game Speed')).not.toBeChecked();
  await expect(buffs).toContainText(
    'The buffs you ticked at your last import and your permanent buffs start ticked.',
  );
});

test('the user page says when the buffs at export were not recorded, and the checklist how it starts', async ({
  page,
}) => {
  // Imported before AIOM recorded them.
  await seedProfile(page, {
    schemaVersion: 1,
    export: { text: exportText, importedAt: '2026-11-01T10:00:00.000Z' },
    manual: {},
    updatedAt: '2026-11-01T10:00:00.000Z',
  });
  const importer = importSection(page);
  await expect(importer).toContainText(
    "Buffs at export weren't recorded. Tools assume your permanent buffs were running.",
  );
  // Imported with nothing ticked: recorded as none.
  await importer.getByLabel('Export text').fill(exportText);
  await expect(
    importer.getByRole('group', { name: 'Buffs running when you exported' }),
  ).toContainText(
    'Your permanent buffs start ticked. Adjust the list to match when you exported.',
  );
  await importer.getByRole('button', { name: 'Apply import' }).click();
  await expect(importer).toContainText('Buffs running at export: none.');
  await expect(importer).not.toContainText("weren't recorded");
});

test('a file read that a later paste overtook is dropped', async ({ page }) => {
  // Reads wait for a `release-file-reads` event; `data-file-read` marks when the app has the result.
  await page.addInitScript(() => {
    const released = new Promise((resolve) => {
      window.addEventListener('release-file-reads', resolve, { once: true });
    });
    File.prototype.text = async function (this: File) {
      const content = await new Response(this).text();
      await released;
      setTimeout(() => {
        document.documentElement.dataset.fileRead = 'done';
      });
      return content;
    };
  });
  await page.goto('/me');
  const importer = importSection(page);
  await importer.getByLabel('Or pick a file').setInputFiles({
    name: 'export.json',
    mimeType: 'application/json',
    buffer: Buffer.from(exportText),
  });
  const pasted = exportText.replace('v2.2.20', 'v2.2.21');
  const input = importer.getByLabel('Export text');
  await input.fill(pasted);
  const summary = importer.getByRole('group', { name: 'Export summary' });
  await expect(summary).toContainText('v2.2.21');
  await page.evaluate(() =>
    window.dispatchEvent(new Event('release-file-reads')),
  );
  await expect(page.locator('html')).toHaveAttribute('data-file-read', 'done');
  await expect(input).toHaveValue(pasted);
  await expect(summary).toContainText('v2.2.21');
});

test('Clear pressed while a draft is pending clears the stat with no conflict', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/me');
  const row = await statRow(page, 'Player Level');
  const input = row.getByLabel('Player Level', { exact: true });
  await letSee(page);
  await input.fill('100');
  await input.press('Enter');
  await input.fill('120');
  await row.getByRole('button', { name: 'Clear Player Level' }).click();
  await expect(row).toContainText('— (missing)');
  await expect(row.getByRole('alert')).toHaveCount(0);
});

test('a second quarantined copy of a stat shows in its row with its own Clear', async ({
  page,
}) => {
  await page.clock.install();
  await seedProfile(page, {
    ...rejectedProfile,
    manual: {},
    quarantinedManual: { player_level: '[7]', 'player_level~2': '[8]' },
  });
  const row = await statRow(page, 'Player Level');
  await expect(row).toContainText('Your manual value [7] is not used');
  const copy = row
    .locator('p')
    .filter({ hasText: 'Your manual value [8] is not used' });
  await letSee(page);
  await copy.getByRole('button', { name: 'Clear manual Player Level' }).click();
  await expect(copy).toHaveCount(0);
  await page.reload();
  const reloaded = await statRow(page, 'Player Level');
  await expect(reloaded).toContainText('Your manual value [7] is not used');
  await expect(reloaded).not.toContainText('[8]');
});

const recoverySection = (page: Page) =>
  page.getByRole('main').getByRole('region', { name: 'Recover saved data' });

test('stats this version cannot read are downloaded', async ({ page }) => {
  const profile = { schemaVersion: 2, manual: { player_level: 9 } };
  await seedProfile(page, profile);
  const recovery = recoverySection(page);
  await expect(recovery).toContainText('Your saved stats');

  const raw = await page.evaluate(() => localStorage.getItem('aiom.user'));
  const downloading = page.waitForEvent('download');
  await recovery.getByRole('button', { name: 'Download saved data' }).click();
  const file = await downloading;
  const content: unknown = JSON.parse(
    await readFile(await file.path(), 'utf8'),
  );
  expect(content).toMatchObject({
    doc: { profile },
    saved: { 'aiom.user': raw },
  });
});
