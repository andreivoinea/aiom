import { describe, expect, it } from 'vitest';
import { formatDelta, formatDuration, formatEffectLine } from './format';

describe('formatDuration', () => {
  it('shows days and hours, or hours and minutes', () => {
    expect(formatDuration(0.75)).toBe('45m');
    expect(formatDuration(5.2)).toBe('5h 12m');
    expect(formatDuration(3)).toBe('3h');
    expect(formatDuration(51.5)).toBe('2d 3h');
    expect(formatDuration(48)).toBe('2d');
  });

  it('rounds to whole minutes and switches to years past a year', () => {
    expect(formatDuration(0)).toBe('0m');
    expect(formatDuration(0.001)).toBe('< 1m');
    expect(formatDuration(59.999 / 60)).toBe('1h');
    expect(formatDuration(2 * 365 * 24)).toBe('2y');
  });

  it('says under a minute for any time short of one, before rounding', () => {
    expect(formatDuration(45 / 3600)).toBe('< 1m');
    expect(formatDuration(59.9 / 3600)).toBe('< 1m');
    expect(formatDuration(1 / 60)).toBe('1m');
  });
});

describe('formatDelta', () => {
  it('shows how far a share is from the best, to a tenth of a percent', () => {
    expect(formatDelta(0.822)).toBe('-17.8%');
    expect(formatDelta(0.49)).toBe('-51%');
    expect(formatDelta(0.999)).toBe('-0.1%');
    expect(formatDelta(0.0123)).toBe('-98.8%');
  });

  it('calls the best and what rounds to it the best', () => {
    expect(formatDelta(1)).toBe('Best');
    expect(formatDelta(0.9996)).toBe('Best');
    expect(formatDelta(0.9994)).toBe('-0.1%');
  });
});

describe('formatEffectLine', () => {
  it('writes a line as the game does, its sign before the value', () => {
    // Skill-Tree rev 32714: Lucky Strikes, Easy Progressor, Just Wait Faster, Treasure Hunter.
    expect(
      formatEffectLine({
        stat: 'Pickaxe Crit Chance',
        operator: '+',
        value: 5,
        unit: '%',
      }),
    ).toBe('Pickaxe Crit Chance +5%');
    expect(
      formatEffectLine({
        stat: 'Ore Sell Price',
        operator: '',
        value: 1.2,
        unit: 'x',
      }),
    ).toBe('Ore Sell Price 1.2x');
    expect(
      formatEffectLine({
        stat: 'Freebie Timer',
        operator: '+',
        value: -60,
        unit: 's',
      }),
    ).toBe('Freebie Timer -60s');
    expect(
      formatEffectLine({
        stat: 'Freebie Relic Chance',
        operator: '+',
        value: 1,
        unit: '%',
        per: '250 Relics Opened',
        perAmount: 250,
      }),
    ).toBe('Freebie Relic Chance +1% per 250 Relics Opened');
  });

  it('rounds a scaled value to 3 significant digits', () => {
    expect(
      formatEffectLine({
        stat: 'Shiny Fish Chance',
        operator: '+',
        value: 0.1 * 3,
        unit: '%',
      }),
    ).toBe('Shiny Fish Chance +0.3%');
  });
});
