import { cards, infernalCardSets } from '@aiom/data';
import { describe, expect, it } from 'vitest';
import { infernalCardBonus, infernalCategoryMultiplier } from './infernal';

const ore = infernalCardSets.find((s) => s.category === 'ore');
if (ore === undefined) throw new Error('no ore set');

describe('infernalCategoryMultiplier', () => {
  it('reproduces the Cards example', () => {
    // Cards rev 32773: 86 ore infernal cards, 356 in all, other sources 1.6878x → 31.12x.
    expect(infernalCategoryMultiplier(ore, 86, 356, 1.6878)).toBeCloseTo(
      31.12,
      2,
    );
    expect(infernalCategoryMultiplier(ore, 0, 0)).toBe(1);
  });

  it('rejects impossible counts and sources', () => {
    expect(() => infernalCategoryMultiplier(ore, 3, 2)).toThrow(RangeError);
    expect(() => infernalCategoryMultiplier(ore, -1, 2)).toThrow(RangeError);
    expect(() => infernalCategoryMultiplier(ore, 1.5, 2)).toThrow(RangeError);
    expect(() => infernalCategoryMultiplier(ore, 1, 2, 0)).toThrow(RangeError);
  });
});

describe('infernalCardBonus', () => {
  it('scales the bonus above 1, except for legendary fish', () => {
    // Cards rev 32773: a 1.25x polychrome card with a 10x category multiplier gives 3.5x.
    expect(infernalCardBonus('ore', 1.25, 10)).toBeCloseTo(3.5, 12);
    // Legendary fish: PolyBonus × InfernalBonus.
    expect(infernalCardBonus('legendary_fish', 1.25, 10)).toBeCloseTo(12.5, 12);
    expect(() => infernalCardBonus('ore', Number.NaN, 10)).toThrow(RangeError);
  });

  it('takes and gives a legendary fish line raw: Cthulhu +4 at 3x is +12', () => {
    // Card Effects/Legendary Fish rev 26717: Cthulhu polychrome Divine Relics Cap +4. Cards rev
    // 32773: PolyBonus × InfernalBonus; Module:Cards rev 32748 scales the raw polychrome gain.
    const line = cards.find((c) => c.id === 'cthulhu_legendary_fish')
      ?.effects[0];
    expect(line).toMatchObject({
      effect: { stat: 'Divine Relics Cap', operator: '+', unit: '' },
      polychrome: 4,
    });
    expect(infernalCardBonus('legendary_fish', line?.polychrome ?? 0, 3)).toBe(
      12,
    );
  });
});
