import type * as Pets from '@aiom/data/pets';
import { Effect } from 'effect';
import { expect, it, vi } from 'vitest';
import { parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import { evaluateStat } from './stat-value';

// A file of its own: the mock adds a listing to the pets package for every test in the file. No
// page lists a family label yet, so `Crab Level Up Chance` (family key `pet_level_up_chance`) gets
// one whose Pets menu lists every skin with a `<Pet> Level Up Chance` line. Added up under the
// family key, the owner's 10 regular skins would give the Crab 10 × 15 = 150.
vi.mock('@aiom/data/pets', async (importOriginal) => {
  const pets = await importOriginal<typeof Pets>();
  return {
    ...pets,
    familyListing: {
      stat: 'Crab Level Up Chance',
      menus: [
        {
          menu: 'Pets',
          stacking: 'add',
          sources: pets.petSkins
            .filter((skin) =>
              skin.effects.some((e) => e.stat.endsWith(' Level Up Chance')),
            )
            .map((skin) => ({ name: skin.sourceId })),
        },
      ],
    },
  };
});

it('refuses per-entity lines instead of adding them up under their family key', () => {
  const owner = Effect.runSync(parseExport(JSON.stringify(ownerExport))).stats;
  const result = evaluateStat('pet_level_up_chance', owner);
  expect(result).not.toHaveProperty('value');
  const reasons = 'unresolved' in result ? result.unresolved : [];
  // One per skin line: the 16 pets' skins.
  expect(reasons).toHaveLength(16);
  expect(reasons).toContain(
    'crab_skin: "Crab Level Up Chance" is a per-entity stat (Crab), not one total',
  );
});
