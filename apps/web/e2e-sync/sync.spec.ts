// Sign-in and sync against the Firebase emulators, as `pnpm e2e:sync` (repo root) runs them.
// Each browser context is one device; two contexts signed in to one account are two devices.
import { readFile } from 'node:fs/promises';
import {
  test as base,
  expect,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import { Schema } from 'effect';

// Where firebase.json starts the emulators, for the project .firebaserc names.
const AUTH = 'http://127.0.0.1:9099';
const FIRESTORE = 'http://127.0.0.1:8080';
const PROJECT = 'demo-aiom';
const DOCS = `${FIRESTORE}/v1/projects/${PROJECT}/databases/(default)/documents`;
/** The emulators' admin token: reads past the security rules. */
const ADMIN = { Authorization: 'Bearer owner' };

interface Person {
  readonly email: string;
  readonly name: string;
}
const ALICE: Person = { email: 'alice@example.com', name: 'Alice' };
const BOB: Person = { email: 'bob@example.com', name: 'Bob' };

const test = base.extend<{ device: () => Promise<Page> }>({
  /** Opens a new device: a browser context with its own storage. */
  device: async ({ browser, baseURL }, use) => {
    const devices: Page[] = [];
    await use(async () => {
      const context = await browser.newContext(
        baseURL === undefined ? {} : { baseURL },
      );
      const page = await context.newPage();
      devices.push(page);
      return page;
    });
    await Promise.all(devices.map((page) => page.context().close()));
  },
});

// Every test starts with no accounts and no docs.
test.beforeEach(async ({ request }) => {
  for (const url of [
    `${AUTH}/emulator/v1/projects/${PROJECT}/accounts`,
    `${FIRESTORE}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`,
  ])
    expect((await request.delete(url)).ok()).toBe(true);
});

const Lookup = Schema.Struct({
  users: Schema.Tuple([Schema.Struct({ localId: Schema.String })]),
});
const StoredDoc = Schema.Struct({
  fields: Schema.Struct({
    enabledTools: Schema.Struct({
      arrayValue: Schema.Struct({
        values: Schema.optional(
          Schema.Array(Schema.Struct({ stringValue: Schema.String })),
        ),
      }),
    }),
    updatedAt: Schema.Struct({ stringValue: Schema.String }),
  }),
});

/** The REST URL of `person`'s doc. */
const docUrl = async (request: APIRequestContext, person: Person) => {
  const lookup = await request.post(
    `${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:lookup`,
    { headers: ADMIN, data: { email: [person.email] } },
  );
  const [user] = Schema.decodeUnknownSync(Lookup)(await lookup.json()).users;
  return `${DOCS}/users/${user.localId}`;
};

/** `person`'s doc as the server holds it; `undefined` when there is none. */
const serverDoc = async (request: APIRequestContext, person: Person) => {
  const response = await request.get(await docUrl(request, person), {
    headers: ADMIN,
  });
  if (response.status() === 404) return undefined;
  const { fields } = Schema.decodeUnknownSync(StoredDoc)(await response.json());
  return {
    enabledTools: (fields.enabledTools.arrayValue.values ?? []).map(
      (value) => value.stringValue,
    ),
    updatedAt: fields.updatedAt.stringValue,
  };
};

/** In-app links only: a page load would drop what the SDK has not sent yet. */
const goTo = async (page: Page, name: 'AIOM' | 'Modules' | 'User page') => {
  await page.getByRole('link', { name, exact: true }).click();
};

/** On the dashboard: the tool's card shows exactly when this device has it enabled. */
const toolOnDashboard = (page: Page) =>
  page.getByRole('main').getByRole('article', { name: 'Star gain estimator' });

/** On the modules page: adds or removes the Star gain estimator. */
const toggleTool = async (page: Page, action: 'Add' | 'Remove') => {
  await page
    .getByRole('main')
    .getByRole('button', { name: `${action} Star gain estimator` })
    .click();
};

const syncStatus = (page: Page) =>
  page.getByRole('region', { name: 'Account' }).getByRole('status');
const SYNCED = 'Synced across your devices.';

/** Signs in through the Auth emulator's Google popup; adds `person` there on first use. */
const signIn = async (page: Page, person: Person) => {
  await goTo(page, 'User page');
  const opened = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Sign in with Google' }).click();
  const popup = await opened;
  await popup.waitForLoadState();
  const known = popup.getByRole('listitem').filter({ hasText: person.email });
  if ((await known.count()) > 0) await known.click();
  else {
    await popup.getByRole('button', { name: 'Add new account' }).click();
    await popup.locator('#email-input').fill(person.email);
    await popup.locator('#display-name-input').fill(person.name);
    await popup
      .getByRole('button', { name: 'Sign in with Google.com' })
      .click();
  }
  await expect(page.getByText(person.name, { exact: true })).toBeVisible();
  await expect(syncStatus(page)).toHaveText(SYNCED);
};

test('first sign-in seeds the account, and an edit reaches the other device', async ({
  device,
  request,
}) => {
  const a = await device();
  await a.goto('/tools');
  await toggleTool(a, 'Add');
  await signIn(a, ALICE);
  expect((await serverDoc(request, ALICE))?.enabledTools).toEqual([
    'star-gain',
  ]);

  const b = await device();
  await b.goto('/');
  await expect(toolOnDashboard(b)).toHaveCount(0);
  await signIn(b, ALICE);
  await goTo(b, 'AIOM');
  await expect(toolOnDashboard(b)).toBeVisible();

  await goTo(a, 'Modules');
  await toggleTool(a, 'Remove');
  await expect(toolOnDashboard(b)).toHaveCount(0);
  expect((await serverDoc(request, ALICE))?.enabledTools).toEqual([]);
});

test('a stale offline write is refused by the rules, and that device takes the newer doc', async ({
  device,
  request,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }

  const seeded = await serverDoc(request, ALICE);

  // B edits offline: the write waits in the SDK.
  await b.context().setOffline(true);
  await goTo(b, 'Modules');
  await toggleTool(b, 'Add');
  await goTo(b, 'User page');
  await expect(syncStatus(b)).toHaveText('Saving…');

  // Later, A enables the tool and disables it again: a newer doc without it. A then closes, so
  // only the rules stand between B's older write and A's doc.
  await goTo(a, 'Modules');
  await toggleTool(a, 'Add');
  await toggleTool(a, 'Remove');
  // One snapshot must show both: the Add alone can reach the server first.
  let newer: Awaited<ReturnType<typeof serverDoc>>;
  await expect
    .poll(async () => {
      newer = await serverDoc(request, ALICE);
      return (
        newer?.updatedAt !== seeded?.updatedAt &&
        newer?.enabledTools.length === 0
      );
    })
    .toBe(true);
  await a.context().close();

  await goTo(b, 'AIOM');
  await expect(toolOnDashboard(b)).toBeVisible();
  await b.context().setOffline(false);
  await expect(toolOnDashboard(b)).toHaveCount(0);
  await goTo(b, 'User page');
  await expect(syncStatus(b)).toHaveText(SYNCED);
  expect(await serverDoc(request, ALICE)).toEqual(newer);
  // B's refused edit is kept aside, not lost.
  const backups = await b.evaluate(() =>
    localStorage.getItem('aiom.user.replaced'),
  );
  expect(JSON.parse(backups ?? '[]')).toMatchObject([
    { reason: 'newer-remote', doc: { enabledTools: ['star-gain'] } },
  ]);
});

test('signing in to a second, empty account does not bring the first account data', async ({
  device,
  request,
}) => {
  const a = await device();
  await a.goto('/tools');
  await toggleTool(a, 'Add');
  await signIn(a, ALICE);

  await a.getByRole('button', { name: 'Sign out' }).click();
  await signIn(a, BOB);
  await goTo(a, 'AIOM');
  await expect(toolOnDashboard(a)).toHaveCount(0);
  expect((await serverDoc(request, BOB))?.enabledTools ?? []).toEqual([]);
  expect((await serverDoc(request, ALICE))?.enabledTools).toEqual([
    'star-gain',
  ]);
});

/** A synthetic export; `time` in days since 1899-12-30 (46000 = 2025-12-09). */
const exportOf = (version: string, time: number) =>
  JSON.stringify({ version, time, stats: { obelisk_level: 12 } });

const importer = (page: Page) =>
  page.getByRole('main').getByRole('region', { name: 'Import game export' });
const summaryOf = (page: Page) =>
  importer(page).getByRole('group', { name: 'Export summary' });

/** On the user page: pastes `text` and applies it. */
const importText = async (page: Page, text: string) => {
  await importer(page).getByLabel('Export text').fill(text);
  await summaryOf(page).getByRole('button', { name: 'Apply import' }).click();
  await expect(importer(page).getByRole('status')).toContainText('Imported');
};

test("a later edit without a profile takes the account's first one instead of being refused", async ({
  device,
  request,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }

  // A imports an export while B is offline; B then edits, later, without a profile.
  const seeded = await serverDoc(request, ALICE);
  await b.context().setOffline(true);
  await importText(a, exportOf('v2.2.20', 46000));
  await expect
    .poll(async () => (await serverDoc(request, ALICE))?.updatedAt)
    .not.toBe(seeded?.updatedAt);
  await goTo(b, 'Modules');
  await toggleTool(b, 'Add');
  await b.context().setOffline(false);

  await goTo(b, 'User page');
  await expect(importer(b)).toContainText('Current export: v2.2.20');
  await expect(syncStatus(b)).toHaveText(SYNCED);
  // B's edit is kept aside, not lost.
  const backups = await b.evaluate(() =>
    localStorage.getItem('aiom.user.replaced'),
  );
  expect(JSON.parse(backups ?? '[]')).toMatchObject([
    { doc: { enabledTools: ['star-gain'], profile: null } },
  ]);

  // B's next edit uploads.
  await goTo(b, 'Modules');
  await toggleTool(b, 'Add');
  await expect
    .poll(async () => (await serverDoc(request, ALICE))?.enabledTools)
    .toEqual(['star-gain']);
  await goTo(b, 'User page');
  await expect(syncStatus(b)).toHaveText(SYNCED);
  await expect(importer(b)).toContainText('Current export: v2.2.20');
});

test('a key held on Apply import does not replace a newer export another device saved meanwhile', async ({
  device,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }
  await importText(a, exportOf('v2.2.20', 46000));
  await expect(importer(b)).toContainText('Current export: v2.2.20');

  // B checks a newer export and holds Space on Apply import.
  await importer(b).getByLabel('Export text').fill(exportOf('v2.2.21', 46001));
  await summaryOf(b).getByRole('button', { name: 'Apply import' }).focus();
  await b.keyboard.down(' ');
  // A saves an even newer one: B's summary now asks before replacing it.
  await importText(a, exportOf('v2.2.22', 46002));
  const replace = summaryOf(b).getByRole('button', {
    name: 'Replace saved export',
  });
  await expect(replace).toBeVisible();
  await b.keyboard.up(' ');
  await expect(importer(b)).toContainText('Current export: v2.2.22');
  await expect(replace).toBeVisible();

  // A new press confirms it.
  await replace.click();
  await expect(importer(a)).toContainText('Current export: v2.2.21');
});

test('a key held on Replace saved export does not replace the same export imported again elsewhere', async ({
  device,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }
  const saved = exportOf('v2.2.22', 46002);
  await importText(a, saved);
  await expect(importer(b)).toContainText('Current export: v2.2.22');

  // B checks an older export and holds Space on Replace saved export.
  await importer(b).getByLabel('Export text').fill(exportOf('v2.2.21', 46001));
  const replace = summaryOf(b).getByRole('button', {
    name: 'Replace saved export',
  });
  await replace.focus();
  await b.keyboard.down(' ');
  // A imports the saved text again, with a buff ticked.
  await importer(a).getByLabel('Export text').fill(saved);
  await summaryOf(a).getByLabel('2x Ore', { exact: true }).check();
  await summaryOf(a).getByRole('button', { name: 'Apply import' }).click();
  await expect(importer(b)).toContainText('Buffs running at export: 2x Ore.');
  await b.keyboard.up(' ');
  await expect(importer(b)).toContainText('Current export: v2.2.22');
  await expect(importer(b).getByRole('status')).toBeEmpty();
  await expect(replace).toBeVisible();

  // A new press confirms it.
  await replace.click();
  await expect(importer(a)).toContainText('Current export: v2.2.21');
});

/**
 * Clear, the select and a typed draft ask first until a value has been on screen this long, and a
 * page load starts with none seen. Use mine and Keep saved answer only a press that began
 * `PROMPT_PAUSE_MS` after the prompt appeared (D46).
 */
const SEEN_AFTER_MS = 2000;
const PROMPT_PAUSE_MS = 500;

const statsRegion = (page: Page) =>
  page.getByRole('main').getByRole('region', { name: 'Stats' });

/** Opens `menu`'s tile from the stats grid, going to the user page first, without a reload. */
const openMenu = async (page: Page, menu: string) => {
  if (new URL(page.url()).pathname !== '/me') await goTo(page, 'User page');
  await statsRegion(page)
    .getByRole('link', { name: new RegExp(`^${menu}\\b`, 'u') })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(menu);
};

/**
 * Waits on the user page until this device's saves have synced, then opens `menu` again: the
 * status is on the user page, the menu's levels on their own page.
 */
const syncedFrom = async (page: Page, menu: string) => {
  await goTo(page, 'User page');
  await expect(syncStatus(page)).toHaveText(SYNCED);
  await openMenu(page, menu);
};

/**
 * The stat row whose label is exactly `label`, on the Summary menu page (every stat these tests
 * enter is there), opened unless shown.
 */
const statRow = async (page: Page, label: string) => {
  if (new URL(page.url()).pathname !== '/me/stats/summary')
    await openMenu(page, 'Summary');
  return statsRegion(page)
    .getByRole('listitem')
    .filter({ has: page.getByText(label, { exact: true }) });
};

test('a draft begun before another device saved the stat asks before replacing it', async ({
  device,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }
  const rowA = await statRow(a, 'Player Level');
  const inputA = rowA.getByLabel('Player Level', { exact: true });
  await a.waitForTimeout(SEEN_AFTER_MS);
  await inputA.fill('100');
  await inputA.press('Enter');
  const rowB = await statRow(b, 'Player Level');
  await expect(rowB).toContainText('100 (manual)');

  // B types 120 and keeps the field focused; A saves 150 meanwhile. B begins and commits with
  // its row seen, so only the draft's base (100, not 150) makes it ask.
  const inputB = rowB.getByLabel('Player Level', { exact: true });
  await b.waitForTimeout(SEEN_AFTER_MS);
  await inputB.fill('120');
  await inputA.fill('150');
  await inputA.press('Enter');
  await expect(rowB).toContainText('150 (manual)');
  await expect(inputB).toHaveValue('120');
  await b.waitForTimeout(SEEN_AFTER_MS);
  await inputB.blur();
  const conflict = rowB.getByRole('alert');
  await expect(conflict).toContainText('Saved: 150. Yours: 120.');
  await expect(rowB).toContainText('150 (manual)');
  await expect(rowA).toContainText('150 (manual)');

  await b.waitForTimeout(PROMPT_PAUSE_MS);
  await conflict
    .getByRole('button', { name: 'Use mine for Player Level' })
    .click();
  await expect(rowA).toContainText('120 (manual)');
  await expect(conflict).toHaveCount(0);
});

test('a draft begun less than 2 s after another device saved the stat asks before replacing it', async ({
  device,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }
  const rowA = await statRow(a, 'Player Level');
  const inputA = rowA.getByLabel('Player Level', { exact: true });
  await a.waitForTimeout(SEEN_AFTER_MS);
  await inputA.fill('100');
  await inputA.press('Enter');
  const rowB = await statRow(b, 'Player Level');
  await expect(rowB).toContainText('100 (manual)');

  // B has seen 100 and focuses the field. A saves 150, which shows there.
  await b.waitForTimeout(SEEN_AFTER_MS);
  const inputB = rowB.getByLabel('Player Level', { exact: true });
  await inputB.focus();
  await inputA.fill('150');
  await inputA.press('Enter');
  await expect(inputB).toHaveValue('150');
  // At once, B empties the field: its first keystroke takes 150 as the draft's base, unseen. B tabs
  // away only after 150 has been on screen for 2 s, so the prompt comes from the first keystroke.
  await inputB.press('ControlOrMeta+A');
  await inputB.press('Backspace');
  await b.waitForTimeout(SEEN_AFTER_MS);
  await inputB.press('Tab');
  await expect(rowB.getByRole('alert')).toContainText(
    'Saved: 150. Yours: not set.',
  );
  await expect(rowB).toContainText('150 (manual)');
  await expect(rowA).toContainText('150 (manual)');
});

test('a key held on Clear does not erase a value another device saved meanwhile', async ({
  device,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }
  const rowA = await statRow(a, 'Player Level');
  const inputA = rowA.getByLabel('Player Level', { exact: true });
  await a.waitForTimeout(SEEN_AFTER_MS);
  await inputA.fill('100');
  await inputA.press('Enter');
  const rowB = await statRow(b, 'Player Level');
  await expect(rowB).toContainText('100 (manual)');

  // B holds Space on Clear; A saves 150 meanwhile.
  await rowB.getByRole('button', { name: 'Clear Player Level' }).focus();
  await b.keyboard.down(' ');
  await inputA.fill('150');
  await inputA.press('Enter');
  await expect(rowB).toContainText('150 (manual)');
  await b.keyboard.up(' ');
  await expect(rowB.getByRole('alert')).toContainText(
    'Saved: 150. Yours: not set.',
  );
  await expect(rowB).toContainText('150 (manual)');
  await expect(rowA).toContainText('150 (manual)');
});

test('a key held on Apply import does not import buff ticks that changed meanwhile', async ({
  device,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }
  // B checks an export with 3x Experience unticked and holds Space on Apply import.
  await importer(b).getByLabel('Export text').fill(exportOf('v2.2.21', 46001));
  const experience = summaryOf(b).getByLabel('3x Experience', { exact: true });
  await expect(experience).not.toBeChecked();
  await summaryOf(b).getByRole('button', { name: 'Apply import' }).focus();
  await b.keyboard.down(' ');
  // A marks it permanent: B's untouched checklist ticks it.
  const label = 'Permanent 3x Experience';
  const rowA = await statRow(a, label);
  await a.waitForTimeout(SEEN_AFTER_MS);
  await rowA.getByLabel(label, { exact: true }).selectOption('Yes');
  await expect(experience).toBeChecked();
  await b.keyboard.up(' ');
  await expect(importer(b).getByRole('status')).toBeEmpty();
  await expect(importer(b)).not.toContainText('Current export');

  // A new press imports what it shows.
  await summaryOf(b).getByRole('button', { name: 'Apply import' }).click();
  await goTo(a, 'User page');
  await expect(importer(a)).toContainText(
    'Buffs running at export: 3x Experience.',
  );
});

test('a yes/no pick begun before another device saved the stat asks before replacing it', async ({
  device,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }
  const label = 'Auto-Bomber Unlocked';
  const rowA = await statRow(a, label);
  const selectA = rowA.getByLabel(label, { exact: true });
  // A's row is on screen since A signed in: let its value count as seen.
  await a.waitForTimeout(SEEN_AFTER_MS);
  await selectA.selectOption('Yes');
  const rowB = await statRow(b, label);
  await expect(rowB).toContainText('Yes (manual)');

  // B opens its select, whose picker can stay open for as long as B takes; A picks No meanwhile.
  const selectB = rowB.getByLabel(label, { exact: true });
  await selectB.dispatchEvent('pointerdown');
  await selectA.selectOption('No');
  await expect(rowB).toContainText('No (manual)');
  await selectB.selectOption('Not set');
  await expect(rowB.getByRole('alert')).toContainText(
    'Saved: No. Yours: not set.',
  );
  await expect(rowB).toContainText('No (manual)');
  await expect(rowA).toContainText('No (manual)');
});

test('a conflict prompt replaces an inline error of an earlier draft', async ({
  device,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }
  const rowA = await statRow(a, 'Player Level');
  const inputA = rowA.getByLabel('Player Level', { exact: true });
  await a.waitForTimeout(SEEN_AFTER_MS);
  await inputA.fill('100');
  await inputA.press('Enter');
  const rowB = await statRow(b, 'Player Level');
  await expect(rowB).toContainText('100 (manual)');

  const inputB = rowB.getByLabel('Player Level', { exact: true });
  await b.waitForTimeout(SEEN_AFTER_MS);
  await inputB.fill('0');
  await inputB.press('Enter');
  await expect(rowB).toContainText('Expected at least 1, got 0');
  // B types 120 and keeps the field focused; A saves 150 meanwhile.
  await inputB.fill('120');
  await inputA.fill('150');
  await inputA.press('Enter');
  await expect(rowB).toContainText('150 (manual)');
  await inputB.blur();
  await expect(rowB).toContainText('Saved: 150. Yours: 120.');
  await expect(rowB).not.toContainText('Expected at least 1');
  await expect(inputB).toHaveAttribute('aria-invalid', 'false');
});

test('Enter held on Use mine or Keep saved does not answer the prompt it asks again', async ({
  device,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }
  const rowA = await statRow(a, 'Player Level');
  const inputA = rowA.getByLabel('Player Level', { exact: true });
  const saveA = async (value: string) => {
    await inputA.fill(value);
    await inputA.press('Enter');
  };
  await a.waitForTimeout(SEEN_AFTER_MS);
  await saveA('100');
  const rowB = await statRow(b, 'Player Level');
  await expect(rowB).toContainText('100 (manual)');

  // B's 120 is held back: A saved 150 meanwhile.
  const inputB = rowB.getByLabel('Player Level', { exact: true });
  await inputB.fill('120');
  await saveA('150');
  await expect(rowB).toContainText('150 (manual)');
  await inputB.blur();
  const conflict = rowB.getByRole('alert');
  await expect(conflict).toContainText('Saved: 150. Yours: 120.');

  // A saves a newer value; B holds Enter on a button. Its first keydown asks again with that
  // value, and the repeated keydown does not answer the new prompt, even once the pause is over.
  for (const [button, value] of [
    ['Use mine for Player Level', '200'],
    ['Keep saved Player Level', '250'],
  ] as const) {
    await saveA(value);
    await expect(rowB).toContainText(`${value} (manual)`);
    await b.waitForTimeout(PROMPT_PAUSE_MS);
    await conflict.getByRole('button', { name: button }).focus();
    await b.keyboard.down('Enter');
    await b.waitForTimeout(PROMPT_PAUSE_MS);
    await b.keyboard.down('Enter');
    await b.keyboard.up('Enter');
    await expect(conflict).toContainText(`Saved: ${value}. Yours: 120.`);
    await expect(rowB).toContainText(`${value} (manual)`);
  }

  // A new press answers it, once the pause after asking again is over.
  await b.waitForTimeout(PROMPT_PAUSE_MS);
  await conflict
    .getByRole('button', { name: 'Use mine for Player Level' })
    .press('Enter');
  await expect(rowA).toContainText('120 (manual)');
  await expect(conflict).toHaveCount(0);
});

test('a click on Use mine does not answer a prompt that its press put up', async ({
  device,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }
  const rowA = await statRow(a, 'Player Level');
  const inputA = rowA.getByLabel('Player Level', { exact: true });
  const saveA = async (value: string) => {
    await inputA.fill(value);
    await inputA.press('Enter');
  };
  const rowB = await statRow(b, 'Player Level');

  // B types 120 while the stat is not set, and keeps the field focused. A saves 100 meanwhile, so
  // B's commit asks, whether B has seen 100 or not.
  const inputB = rowB.getByLabel('Player Level', { exact: true });
  await inputB.fill('120');
  await a.waitForTimeout(SEEN_AFTER_MS);
  await saveA('100');
  await expect(rowB).toContainText('100 (manual)');
  await inputB.press('Enter');
  const conflict = rowB.getByRole('alert');
  await expect(conflict).toContainText('Saved: 100. Yours: 120.');

  // A saves 150. B empties the field and clicks Use mine on the 120 prompt: the press blurs the
  // field, whose change puts up a prompt for 150. The click answers neither, even a slow one.
  await saveA('150');
  await expect(rowB).toContainText('150 (manual)');
  await inputB.fill('');
  const useMine = conflict.getByRole('button', {
    name: 'Use mine for Player Level',
  });
  const slow = PROMPT_PAUSE_MS + 400;
  await useMine.click({ delay: slow });
  await expect(conflict).toContainText('Saved: 150. Yours: not set.');
  await expect(rowB).toContainText('150 (manual)');

  // A held press: the button takes focus, and a Shift tap on it after the pause is no press of
  // its own.
  await inputB.fill('140');
  await useMine.hover();
  await b.mouse.down();
  await expect(conflict).toContainText('Saved: 150. Yours: 140.');
  await b.waitForTimeout(slow);
  await b.keyboard.press('Shift');
  await b.mouse.up();
  await expect(conflict).toContainText('Saved: 150. Yours: 140.');
  await expect(rowB).toContainText('150 (manual)');

  // A double-click: its first press puts up a new prompt again, its second click is too soon.
  await inputB.fill('130');
  await useMine.dblclick();
  await expect(conflict).toContainText('Saved: 150. Yours: 130.');
  await expect(rowB).toContainText('150 (manual)');
  await expect(rowA).toContainText('150 (manual)');

  // A new click after the pause answers it.
  await b.waitForTimeout(PROMPT_PAUSE_MS);
  await useMine.click();
  await expect(rowA).toContainText('130 (manual)');
  await expect(conflict).toHaveCount(0);

  // A prompt where none was: B's draft began on 130, and A saves 170 once it has seen 130. A press
  // beside the field puts the prompt up, and Use mine answers it after the pause. The smoke test
  // pins a double-click whose second press lands on Use mine within the pause.
  await inputB.fill('160');
  await a.waitForTimeout(SEEN_AFTER_MS);
  await saveA('170');
  await expect(rowB).toContainText('170 (manual)');
  await rowB.getByText('(manual)').click();
  await expect(conflict).toContainText('Saved: 170. Yours: 160.');
  await expect(rowA).toContainText('170 (manual)');
  await b.waitForTimeout(PROMPT_PAUSE_MS);
  await useMine.click();
  await expect(rowA).toContainText('160 (manual)');
  await expect(conflict).toHaveCount(0);
});

test('a tool field takes a pick after a focus left unchanged, and keeps a draft through a sync', async ({
  device,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }
  // An export without the lootbug stats: the advisor asks for each of them.
  await importText(a, exportOf('v2.2.20', 46000));
  await goTo(a, 'Modules');
  await a
    .getByRole('main')
    .getByRole('button', { name: 'Add Lootbug advisor' })
    .click();
  for (const page of [a, b]) {
    await goTo(page, 'AIOM');
    await page
      .getByRole('main')
      .getByRole('link', { name: 'Open Lootbug advisor' })
      .click();
  }
  const field = (page: Page, label: string) =>
    page.getByRole('main').getByLabel(label, { exact: true });

  // B focuses the flag and leaves it; A sets it meanwhile. B's pick then saves over A's value,
  // which B saw.
  const flag = 'Permanent 2x Game Speed';
  await field(b, flag).focus();
  await field(b, flag).blur();
  await field(a, flag).selectOption('Yes');
  await expect(field(b, flag)).toHaveValue('true');
  await field(b, flag).selectOption('No');
  await expect(field(a, flag)).toHaveValue('false');
  await expect(field(b, flag)).not.toHaveAccessibleDescription(/./u);

  // B types; A saves the same stat meanwhile, which prices the buffs on B. B's text stays until B
  // leaves the field, and then the save is refused and the field shows A's value.
  const cost = 'Lootbug Gem Cost Reduction';
  await field(b, cost).fill('2');
  await field(a, cost).fill('3');
  await field(a, cost).press('Enter');
  await expect(
    b.getByRole('main').getByRole('table', { name: 'Gem buffs' }),
  ).toBeVisible();
  await expect(field(b, cost)).toHaveValue('2');
  await field(b, cost).blur();
  await expect(field(b, cost)).toHaveValue('3');
  await expect(field(b, cost)).toHaveAccessibleDescription(
    'Changed on another device.',
  );
  await expect(field(a, cost)).toHaveValue('3');
});

const RawDoc = Schema.Struct({
  fields: Schema.Record(Schema.String, Schema.Unknown),
});
const RawMap = Schema.Struct({
  mapValue: Schema.Struct({
    fields: Schema.Record(Schema.String, Schema.Unknown),
  }),
});
const RawString = Schema.Struct({ stringValue: Schema.String });

/**
 * As another device would, in one write: replaces `person`'s saved edits with `edits` and dates
 * the doc a minute later, so a signed-in device takes it (`UserStore.replace`).
 */
const saveEditsElsewhere = async (
  request: APIRequestContext,
  person: Person,
  edits: Readonly<Record<string, number>>,
) => {
  const url = await docUrl(request, person);
  const { fields } = Schema.decodeUnknownSync(RawDoc)(
    await (await request.get(url, { headers: ADMIN })).json(),
  );
  const profile = Schema.decodeUnknownSync(RawMap)(fields.profile);
  const { stringValue } = Schema.decodeUnknownSync(RawString)(fields.updatedAt);
  const later = new Date(Date.parse(stringValue) + 60_000).toISOString();
  const levels = Object.entries(edits).map(
    ([key, level]) => [key, { integerValue: String(level) }] as const,
  );
  const data = {
    fields: {
      ...fields,
      updatedAt: { stringValue: later },
      profile: {
        mapValue: {
          fields: {
            ...profile.mapValue.fields,
            edits: { mapValue: { fields: Object.fromEntries(levels) } },
          },
        },
      },
    },
  };
  expect((await request.patch(url, { headers: ADMIN, data })).ok()).toBe(true);
};

const EDITS_CHANGED =
  'Changed elsewhere meanwhile, so nothing was saved. Check the levels and try again.';

/** Signed in on the user page, with a synced export of Crab and Dwarf at level 1 and no edits. */
const withPets = async (page: Page) => {
  await page.goto('/');
  await signIn(page, ALICE);
  await importText(
    page,
    JSON.stringify({
      version: 'v2.2.20',
      time: 46000,
      stats: { obelisk_level: 12, pet_array: [1, 1] },
    }),
  );
  await expect(syncStatus(page)).toHaveText(SYNCED);
  await openMenu(page, 'Pets');
  return page.getByRole('main').getByRole('region', { name: 'Pets' });
};

test('a key held on reset-all does not reset an edit synced in meanwhile', async ({
  device,
  request,
}) => {
  const a = await device();
  const pets = await withPets(a);
  await pets.getByRole('button', { name: 'Raise Crab' }).click();
  await syncedFrom(a, 'Pets');

  // A holds Space on reset-all; another device replaces the Crab edit with one for Dwarf.
  const reset = pets.getByRole('button', { name: 'Reset 1 Pets edit' });
  await reset.focus();
  await a.keyboard.down(' ');
  await saveEditsElsewhere(request, ALICE, { 'pet_array[1]': 3 });
  const dwarf = pets.getByLabel('Dwarf', { exact: true });
  await expect(dwarf).toHaveValue('3');
  await expect(pets.getByLabel('Crab', { exact: true })).toHaveValue('1');
  await expect(reset).toBeFocused();
  await a.keyboard.up(' ');
  await expect(pets.getByRole('alert')).toHaveText(EDITS_CHANGED);
  await expect(dwarf).toHaveValue('3');

  // A new press resets the edit it shows.
  await reset.click();
  await expect(dwarf).toHaveValue('1');
});

test('a typed level keeps its draft through a synced edit of another entry, and is refused when its own entry changed', async ({
  device,
  request,
}) => {
  const a = await device();
  const pets = await withPets(a);
  const crab = pets.getByLabel('Crab', { exact: true });
  const dwarf = pets.getByLabel('Dwarf', { exact: true });

  // A starts typing 20; another device raises Dwarf meanwhile.
  await crab.fill('2');
  await saveEditsElsewhere(request, ALICE, { 'pet_array[1]': 3 });
  await expect(dwarf).toHaveValue('3');
  await expect(crab).toHaveValue('2');
  await crab.press('0');
  await crab.press('Enter');
  await expect(crab).toHaveValue('20');
  await syncedFrom(a, 'Pets');

  // A starts typing 5; another device sets Crab to 7 (and Dwarf to 4) meanwhile.
  await crab.fill('5');
  await saveEditsElsewhere(request, ALICE, {
    'pet_array[0]': 7,
    'pet_array[1]': 4,
  });
  await expect(dwarf).toHaveValue('4');
  await crab.press('Enter');
  await expect(crab).toHaveAccessibleDescription(EDITS_CHANGED);
  await expect(crab).toHaveValue('7');
});

test('a tool field refuses a save over a value another device saved after its focus', async ({
  device,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }
  // An export without the lootbug stats: the advisor asks for each of them.
  await importText(a, exportOf('v2.2.20', 46000));
  await goTo(a, 'Modules');
  await a
    .getByRole('main')
    .getByRole('button', { name: 'Add Lootbug advisor' })
    .click();
  for (const page of [a, b]) {
    await goTo(page, 'AIOM');
    await page
      .getByRole('main')
      .getByRole('link', { name: 'Open Lootbug advisor' })
      .click();
  }
  const cost = (page: Page) =>
    page
      .getByRole('main')
      .getByLabel('Lootbug Gem Cost Reduction', { exact: true });
  const save = async (page: Page, value: string) => {
    await cost(page).fill(value);
    await cost(page).press('Enter');
  };
  await save(a, '3');
  await expect(cost(b)).toHaveValue('3');

  // B's draft is refused and kept after B leaves; A saves meanwhile. B's correction of that draft
  // began before A's save, so it is refused.
  await save(b, '20');
  await expect(cost(b)).toHaveAccessibleDescription('Must be below 15.');
  await cost(b).blur();
  await save(a, '4');
  // Relic Chest costs 15 gems, less the reduction.
  await expect(
    b
      .getByRole('main')
      .getByRole('row', { name: /^Relic Chest/u })
      .getByRole('cell')
      .first(),
  ).toHaveText('11');
  await expect(cost(b)).toHaveValue('20');
  await save(b, '2');
  await expect(cost(b)).toHaveValue('4');
  await expect(cost(b)).toHaveAccessibleDescription(
    'Changed on another device.',
  );
  await expect(cost(a)).toHaveValue('4');
  await cost(b).blur();

  // B focuses the field; A saves before B's first key. B's edit began at focus, so it is refused.
  await cost(b).focus();
  await save(a, '5');
  await expect(cost(b)).toHaveValue('5');
  await save(b, '6');
  await expect(cost(b)).toHaveValue('5');
  await expect(cost(b)).toHaveAccessibleDescription(
    'Changed on another device.',
  );
  await expect(cost(a)).toHaveValue('5');

  // B keeps the field after each Enter. After the refusal, B's next edit begins at A's value, and
  // after each save at the saved one: B's own saves go through, and A's later save is guarded.
  await expect(cost(b)).toBeFocused();
  await save(b, '7');
  await expect(cost(a)).toHaveValue('7');
  await save(b, '8');
  await expect(cost(a)).toHaveValue('8');
  await expect(cost(b)).toHaveAttribute('aria-invalid', 'false');
  // A's own edit began at A's last Enter: A leaves the field and begins anew at B's 8.
  await cost(a).blur();
  await save(a, '9');
  await expect(cost(b)).toHaveValue('9');
  await save(b, '10');
  await expect(cost(b)).toHaveValue('9');
  await expect(cost(b)).toHaveAccessibleDescription(
    'Changed on another device.',
  );
  await expect(cost(a)).toHaveValue('9');
});

test("a newer version's doc is read and shown, and never written over", async ({
  device,
  request,
}) => {
  const a = await device();
  await a.goto('/tools');
  await toggleTool(a, 'Add');
  await signIn(a, ALICE);

  // A newer AIOM on another device raises schemaVersion and removes the tool.
  const url = await docUrl(request, ALICE);
  const { fields } = Schema.decodeUnknownSync(RawDoc)(
    await (await request.get(url, { headers: ADMIN })).json(),
  );
  const { stringValue } = Schema.decodeUnknownSync(RawString)(fields.updatedAt);
  const later = new Date(Date.parse(stringValue) + 60_000).toISOString();
  const data = {
    fields: {
      ...fields,
      schemaVersion: { integerValue: '2' },
      enabledTools: { arrayValue: {} },
      updatedAt: { stringValue: later },
    },
  };
  expect((await request.patch(url, { headers: ADMIN, data })).ok()).toBe(true);
  const newer = await serverDoc(request, ALICE);

  await goTo(a, 'AIOM');
  await expect(toolOnDashboard(a)).toHaveCount(0);
  await expect(
    a.getByRole('alert').filter({ hasText: 'saved by a newer version' }),
  ).toBeVisible();
  await goTo(a, 'Modules');
  await toggleTool(a, 'Add');
  await goTo(a, 'AIOM');
  await expect(toolOnDashboard(a)).toHaveCount(0);
  await goTo(a, 'User page');
  await expect(syncStatus(a)).toHaveText(SYNCED);
  expect(await serverDoc(request, ALICE)).toEqual(newer);
});

test("an offline edit is refused over a newer version's profile, so a later one stays", async ({
  device,
  request,
}) => {
  const a = await device();
  await a.goto('/tools');
  await signIn(a, ALICE);

  // A newer AIOM on another device saves a newer profile, then raises its level. Each is dated a
  // millisecond on: an edit made here now would be later and win by date.
  const url = await docUrl(request, ALICE);
  const { fields } = Schema.decodeUnknownSync(RawDoc)(
    await (await request.get(url, { headers: ADMIN })).json(),
  );
  const { stringValue } = Schema.decodeUnknownSync(RawString)(fields.updatedAt);
  const saveElsewhere = async (ms: number, level: number) => {
    const at = {
      stringValue: new Date(Date.parse(stringValue) + ms).toISOString(),
    };
    const profile = {
      schemaVersion: { integerValue: '2' },
      manual: {
        mapValue: { fields: { player_level: { integerValue: String(level) } } },
      },
      updatedAt: at,
    };
    const data = {
      fields: {
        ...fields,
        updatedAt: at,
        profile: { mapValue: { fields: profile } },
      },
    };
    expect((await request.patch(url, { headers: ADMIN, data })).ok()).toBe(
      true,
    );
  };
  await saveElsewhere(1, 120);
  await expect(
    a.getByRole('alert').filter({ hasText: 'saved by a newer version' }),
  ).toBeVisible();

  await a.context().setOffline(true);
  await goTo(a, 'Modules');
  await toggleTool(a, 'Add');
  await saveElsewhere(2, 121);
  await a.context().setOffline(false);
  await goTo(a, 'AIOM');
  await expect(toolOnDashboard(a)).toHaveCount(0);
  await goTo(a, 'User page');
  await expect(syncStatus(a)).toHaveText(SYNCED);
  const after = Schema.decodeUnknownSync(RawDoc)(
    await (await request.get(url, { headers: ADMIN })).json(),
  );
  expect(after.fields.profile).toMatchObject({
    mapValue: {
      fields: {
        manual: {
          mapValue: { fields: { player_level: { integerValue: '121' } } },
        },
      },
    },
  });
  expect(await serverDoc(request, ALICE)).toMatchObject({ enabledTools: [] });
});

test("a tool turned read-only by a newer version's doc drops its drafts and shows the saved values", async ({
  device,
  request,
}) => {
  const a = await device();
  await a.goto('/');
  await signIn(a, ALICE);
  await importText(
    a,
    await readFile(
      new URL(
        '../../../packages/engine/src/profile/fixtures/owner-v2.2.52.json',
        import.meta.url,
      ),
      'utf8',
    ),
  );
  await goTo(a, 'Modules');
  await toggleTool(a, 'Add');
  await goTo(a, 'AIOM');
  await a
    .getByRole('main')
    .getByRole('link', { name: 'Open Star gain estimator' })
    .click();
  const main = a.getByRole('main');

  const url = await docUrl(request, ALICE);
  const rawDoc = async () =>
    Schema.decodeUnknownSync(RawDoc)(
      await (await request.get(url, { headers: ADMIN })).json(),
    ).fields;
  /** Another device's doc of `version`, dated a minute on, with `settings` when given. */
  const saveAsVersion = async (
    version: number,
    settings?: Readonly<Record<string, unknown>>,
  ) => {
    const fields = await rawDoc();
    const { stringValue } = Schema.decodeUnknownSync(RawString)(
      fields.updatedAt,
    );
    const later = new Date(Date.parse(stringValue) + 60_000).toISOString();
    const data = {
      fields: {
        ...fields,
        schemaVersion: { integerValue: String(version) },
        updatedAt: { stringValue: later },
        ...(settings === undefined
          ? {}
          : {
              toolSettings: {
                mapValue: {
                  fields: { 'star-gain': { mapValue: { fields: settings } } },
                },
              },
            }),
      },
    };
    expect((await request.patch(url, { headers: ADMIN, data })).ok()).toBe(
      true,
    );
  };

  // A manual stat's refused draft, kept after leaving, goes when a newer doc locks it, for good.
  const floors = main.getByLabel('Floors Cleared per Minute');
  await floors.fill('abc');
  await floors.press('Enter');
  await floors.blur();
  await expect(floors).toHaveAttribute('aria-invalid', 'true');
  // The newer doc must date after this device's last upload, the tool's.
  await expect
    .poll(async () => (await serverDoc(request, ALICE))?.enabledTools)
    .toEqual(['star-gain']);
  await saveAsVersion(2);
  await expect(floors).toBeDisabled();
  await expect(floors).toHaveValue('');
  await expect(floors).toHaveAttribute('aria-invalid', 'false');
  await saveAsVersion(1);
  await expect(floors).toBeEnabled();
  await expect(floors).toHaveValue('');
  await expect(floors).toHaveAttribute('aria-invalid', 'false');

  await floors.fill('48');
  await floors.press('Enter');
  await main.getByRole('combobox', { name: 'Star' }).selectOption('Orion');
  await main.getByLabel('Follow', { exact: true }).check();
  const highest = main.getByLabel('Highest floor reached');
  await highest.fill('74');
  await highest.press('Enter');
  const goal = main.getByLabel('Star goal');
  await goal.fill('5000');
  await goal.press('Enter');
  await expect
    .poll(async () => JSON.stringify((await rawDoc()).toolSettings))
    .toContain('"goal":{"integerValue":"5000"}');
  // An invalid floor stays, marked; a goal is being typed.
  await highest.fill('74.5');
  await highest.press('Enter');
  await expect(highest).toHaveAttribute('aria-invalid', 'true');
  await goal.fill('abc');
  await expect(goal).toHaveAttribute('aria-invalid', 'true');

  // A newer version on another device saves floor 75.
  await saveAsVersion(2, {
    star: { stringValue: 'orion' },
    following: { stringValue: 'follow' },
    goal: { integerValue: '5000' },
    highestFloor: { integerValue: '75' },
  });
  await expect(highest).toBeDisabled();
  await expect(highest).toHaveValue('75');
  await expect(highest).toHaveAttribute('aria-invalid', 'false');
  await expect(goal).toBeDisabled();
  await expect(goal).toHaveValue('5000');
  await expect(goal).toHaveAttribute('aria-invalid', 'false');
});

test('an open best floor list closes when a sync replaces its options or locks the tool', async ({
  device,
  request,
}) => {
  const a = await device();
  const b = await device();
  for (const page of [a, b]) {
    await page.goto('/');
    await signIn(page, ALICE);
  }
  await importText(a, exportOf('v2.2.20', 46000));
  await goTo(a, 'Modules');
  await a
    .getByRole('main')
    .getByRole('button', { name: 'Add Best floor to farm' })
    .click();
  for (const page of [a, b]) {
    await goTo(page, 'AIOM');
    await page
      .getByRole('main')
      .getByRole('link', { name: 'Open Best floor to farm' })
      .click();
  }
  const picker = (page: Page) =>
    page.getByRole('main').getByRole('button', { name: /^(Ore|Vein): / });
  const list = a.getByRole('main').getByRole('listbox');
  const tin = a.getByRole('option', { name: /^Tin / });

  // B picks another ore: the same options, so A's list and its focus stay.
  await picker(a).click();
  await expect(tin).toBeFocused();
  await picker(b).click();
  await b.getByRole('option', { name: 'Copper' }).click();
  await expect(a.getByRole('option', { selected: true })).toContainText(
    'Copper',
  );
  await expect(tin).toBeFocused();

  await b.getByRole('radio', { name: 'Vein' }).check();
  await expect(picker(a)).toHaveAccessibleName(/^Vein: /);
  await expect(list).toHaveCount(0);
  await expect(picker(a)).toBeFocused();

  // A newer AIOM on another device saves the doc, dated a minute on.
  await picker(a).click();
  await expect(list).toBeVisible();
  const url = await docUrl(request, ALICE);
  const { fields } = Schema.decodeUnknownSync(RawDoc)(
    await (await request.get(url, { headers: ADMIN })).json(),
  );
  const { stringValue } = Schema.decodeUnknownSync(RawString)(fields.updatedAt);
  const later = new Date(Date.parse(stringValue) + 60_000).toISOString();
  const data = {
    fields: {
      ...fields,
      schemaVersion: { integerValue: '2' },
      updatedAt: { stringValue: later },
    },
  };
  expect((await request.patch(url, { headers: ADMIN, data })).ok()).toBe(true);
  await expect(picker(a)).toBeDisabled();
  await expect(list).toHaveCount(0);
});
