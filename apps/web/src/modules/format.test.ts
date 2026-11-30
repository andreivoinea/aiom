import { describe, expect, it } from 'vitest';
import { formatDuration, formatShare } from './format';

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

describe('formatShare', () => {
  it('shows a share as a percentage', () => {
    expect(formatShare(0.243)).toBe('24.3%');
    expect(formatShare(1)).toBe('100%');
  });
});
