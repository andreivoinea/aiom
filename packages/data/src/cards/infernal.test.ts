import { Schema } from 'effect';
import { expect, it } from 'vitest';
import { WikiSource } from '../schema/source';
import { cards } from './cards';
import {
  cardInfernalEffects,
  cardInfernalSources,
  infernalCardSets,
} from './infernal';
import { CardInfernalEffects, InfernalCardSet } from './schema';

it('decodes the infernal tables', () => {
  Schema.decodeUnknownSync(Schema.Array(InfernalCardSet))(infernalCardSets);
  Schema.decodeUnknownSync(Schema.Array(CardInfernalEffects))(
    cardInfernalEffects,
  );
  Schema.decodeUnknownSync(Schema.Array(WikiSource))(cardInfernalSources);
});

it('lists the ten infernal sets and their bonuses', () => {
  // Cards rev 32773, Infernal Card Set Unlocks; bombs, essences, runes, spells and orbs have none.
  expect(
    infernalCardSets.map((s) => [s.category, s.setBonus, s.allBonus]),
  ).toEqual([
    ['ore', 0.12, 0.02],
    ['bar', 0.12, 0.02],
    ['misc', 0.02, 0],
    ['drone', 0.3, 0.002],
    ['pet', 0.5, 0.002],
    ['vein', 0.15, 0.01],
    ['star', 0.2, 0.01],
    ['arch', 0.04, 0.002],
    ['fish', 0.08, 0.005],
    ['legendary_fish', 0.2, 0.001],
  ]);
  expect(infernalCardSets.find((s) => s.category === 'vein')).toMatchObject({
    versionAdded: '1.8.78',
    unlockedBy: [{ kind: 'skill', id: 'flaming_veins' }],
  });
});

it('gives own infernal lines to every pet, drone and arch card', () => {
  const byId = new Map(cards.map((c) => [c.id, c.category]));
  const categories = cardInfernalEffects.map((e) => byId.get(e.card));
  expect(categories.filter((c) => c === 'pet').length).toBe(16);
  expect(categories.filter((c) => c === 'drone').length).toBe(11);
  expect(categories.filter((c) => c === 'arch').length).toBe(28);
  expect(categories.length).toBe(55);
  const lines = (id: string) =>
    cardInfernalEffects.find((e) => e.card === id)?.effects;
  // Cards/Card Effects/Pets rev 26714, Drones rev 26716 (Bear: `Pickaxe/Bomb Damage +45%`, split
  // as the data page does), Archaeology rev 26715.
  expect(lines('crab_pet')).toEqual([
    {
      effect: {
        stat: 'Bomb Recharge Speed',
        operator: '+',
        value: 3.25,
        unit: '%',
      },
    },
  ]);
  expect(lines('bear_drone')).toEqual([
    {
      effect: { stat: 'Pickaxe Damage', operator: '+', value: 45, unit: '%' },
      stacking: 'multiply',
    },
    {
      effect: { stat: 'Bomb Damage', operator: '+', value: 45, unit: '%' },
      stacking: 'multiply',
    },
  ]);
  expect(lines('t2_rare_arch')).toEqual([
    {
      effect: { stat: 'Arch Flat Damage', operator: '+', value: 20, unit: '' },
    },
  ]);
});
