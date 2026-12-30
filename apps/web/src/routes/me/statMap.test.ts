import { describe, expect, it } from 'vitest';
import {
  backLink,
  baseText,
  checkSentence,
  isIdle,
  joinSign,
  knownRow,
  residualText,
  sourceName,
  statLabel,
} from './statMap';

describe('statMap', () => {
  it('labels a stat by its definition, else its registry name, else its key', () => {
    expect(statLabel('pickaxe_damage')).toBe('Pickaxe Damage');
    expect(statLabel('all_stonks_multi')).not.toBe('all_stonks_multi');
    expect(statLabel('no_such_stat')).toBe('no_such_stat');
    expect(sourceName('w2_bomb_damage')).toBe('w2 bomb damage');
  });

  it('writes the residual the unknown menus must give', () => {
    expect(
      residualText({ status: 'partial', residual: { factor: 1.12 } }),
    ).toBe('×1.12');
    expect(residualText({ status: 'partial', residual: { amount: 100 } })).toBe(
      '+100',
    );
    expect(residualText({ status: 'partial', residual: { amount: -5 } })).toBe(
      '−5',
    );
    expect(residualText({ status: 'partial' })).toBeUndefined();
    expect(residualText({ status: 'verified' })).toBeUndefined();
  });

  it('marks an idle menu and says a mismatch with its ratio', () => {
    const menu = { menu: 'Workshop', joins: 'multiply', sources: [] } as const;
    expect(isIdle(menu)).toBe(true);
    expect(isIdle({ ...menu, unknown: ['no line'] })).toBe(false);
    expect(joinSign(menu)).toBe('×');
    expect(checkSentence({ status: 'mismatch', ratio: 2 })).toContain('×2');
    // The sources give 0: no ratio.
    expect(checkSentence({ status: 'mismatch' })).toBe(
      'Mismatch: the sources give 0, not the exported value.',
    );
  });

  it('shows a base of 0, and known factors as a factor, not a stat value', () => {
    expect(baseText({ base: 0 })).toBe('0');
    expect(baseText({})).toBeUndefined();
    expect(knownRow({ known: 1.3, knownAs: 'factors' })).toEqual({
      label: 'Known factors',
      text: '×1.3',
    });
    expect(knownRow({ known: 0.425 })).toEqual({
      label: 'Ours',
      text: '0.425',
    });
    expect(knownRow({})).toEqual({ label: 'Ours', text: '?' });
  });

  it("goes back to the map's menu, or to the user page for a menu that doesn't exist", () => {
    expect(backLink('chests')).toEqual({
      href: '/me/stats/chests',
      title: 'Chests',
    });
    expect(backLink('bogus')).toEqual({ href: '/me', title: 'your page' });
  });
});
