// Firestore security rules against the emulator: `pnpm test:rules` from the repo root starts it.
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestContext,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

const OLDER = '2026-01-01T00:00:00.000Z';
const STORED = '2026-01-02T00:00:00.000Z';
const NEWER = '2026-01-03T00:00:00.000Z';

const userDoc = (updatedAt: unknown, schemaVersion: unknown = 1) => ({
  schemaVersion,
  enabledTools: ['sample'],
  profile: null,
  updatedAt,
});

let env: RulesTestEnvironment;
const alice = () => env.authenticatedContext('alice');
const aliceDoc = (context: RulesTestContext) =>
  context.firestore().doc('users/alice');
/** Alice's doc as sync last wrote it, bypassing the rules. */
const seed = (doc: object = userDoc(STORED)) =>
  env.withSecurityRulesDisabled(async (context) => {
    await aliceDoc(context).set(doc);
  });

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-aiom',
    firestore: {
      rules: readFileSync(
        new URL('../../../firestore.rules', import.meta.url),
        'utf8',
      ),
    },
  });
});

afterAll(async () => {
  await env.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
});

describe('users/{uid}', () => {
  it('lets the owner create, read and update their doc', async () => {
    const doc = aliceDoc(alice());
    await assertSucceeds(doc.set(userDoc(STORED)));
    await assertSucceeds(doc.get());
    await assertSucceeds(doc.set(userDoc(NEWER)));
    await assertSucceeds(doc.set(userDoc('2026-01-04T00:00:00.000Z', 2)));
  });

  it('keeps another user out', async () => {
    await seed();
    const doc = aliceDoc(env.authenticatedContext('bob'));
    await assertFails(doc.get());
    await assertFails(doc.set(userDoc(NEWER)));
  });

  it("refuses another user creating the owner's doc", async () => {
    const doc = aliceDoc(env.authenticatedContext('bob'));
    await assertFails(doc.set(userDoc(STORED)));
  });

  it('refuses listing the users collection, even to a signed-in owner', async () => {
    await seed();
    await assertFails(alice().firestore().collection('users').get());
    await assertFails(
      env.authenticatedContext('bob').firestore().collection('users').get(),
    );
  });

  it('keeps a signed-out visitor out', async () => {
    const doc = aliceDoc(env.unauthenticatedContext());
    await assertFails(doc.set(userDoc(STORED)));
    await seed();
    await assertFails(doc.get());
    await assertFails(doc.set(userDoc(NEWER)));
  });

  it.each([
    ['older', OLDER],
    ['equal', STORED],
  ])('refuses a write with an %s updatedAt', async (_name, updatedAt) => {
    await seed();
    await assertFails(aliceDoc(alice()).set(userDoc(updatedAt)));
  });

  it('refuses a write that lowers schemaVersion', async () => {
    await seed(userDoc(STORED, 2));
    await assertFails(aliceDoc(alice()).set(userDoc(NEWER, 1)));
  });

  describe("the profile's schemaVersion", () => {
    const withProfile = (updatedAt: string, profile: unknown) => ({
      ...userDoc(updatedAt),
      profile,
    });
    const profileV2 = { schemaVersion: 2, manual: {}, updatedAt: STORED };

    it('may rise', async () => {
      await seed(withProfile(STORED, { ...profileV2, schemaVersion: 1 }));
      await assertSucceeds(
        aliceDoc(alice()).set(withProfile(NEWER, profileV2)),
      );
    });

    it.each([
      ['lowers it', { ...profileV2, schemaVersion: 1 }],
      ['drops the profile', null],
      ['drops its schemaVersion', { manual: {}, updatedAt: NEWER }],
    ])('refuses a write that %s', async (_name, profile) => {
      await seed(withProfile(STORED, profileV2));
      await assertFails(aliceDoc(alice()).set(withProfile(NEWER, profile)));
    });
  });

  it.each([
    ['updatedAt is missing', { schemaVersion: 1 }],
    ['updatedAt is a number', userDoc(Date.parse(NEWER))],
    ['updatedAt is not an ISO UTC timestamp', userDoc('2026-01-03')],
    ['schemaVersion is missing', { updatedAt: NEWER }],
    ['schemaVersion is a string', userDoc(NEWER, '1')],
    ['schemaVersion is not an integer', userDoc(NEWER, 1.5)],
  ])('refuses a doc when %s', async (_name, doc) => {
    const ref = aliceDoc(alice());
    await assertFails(ref.set(doc));
    await seed();
    await assertFails(ref.set(doc));
  });

  it('refuses a delete, even by the owner', async () => {
    await seed();
    await assertFails(aliceDoc(alice()).delete());
  });
});

describe('any other path', () => {
  it.each(['profiles/alice', 'users/alice/private/doc'])(
    'is closed to the signed-in user: %s',
    async (path) => {
      const doc = alice().firestore().doc(path);
      await assertFails(doc.set(userDoc(STORED)));
      await assertFails(doc.get());
    },
  );
});
