import { formatNumber, type SkillNode } from '@aiom/engine';

/** A count or rate in game notation, 3 significant digits. */
export const formatAmount = (value: number): string =>
  formatNumber(value, 'suffix', 3);

/** What `formatDelta` writes for no difference. */
export const BEST = 'Best';

/** A share of the best (0.822) as its distance from it, `-17.8%`; `Best` when that shows as 0%. */
export function formatDelta(share: number): string {
  const tenths = Math.round((1 - share) * 1000);
  return tenths === 0 ? BEST : `-${String(tenths / 10)}%`;
}

const MINUTES_PER_DAY = 24 * 60;
const DAYS_PER_YEAR = 365;

/** Hours as `2d 3h`, `5h 12m` or `45m`; `< 1m` under a minute, in years from a year on. */
export function formatDuration(hours: number): string {
  if (hours === 0) return '0m';
  if (hours * 60 < 1) return '< 1m';
  const minutes = Math.round(hours * 60);
  const days = Math.floor(minutes / MINUTES_PER_DAY);
  if (days >= DAYS_PER_YEAR) return `${formatAmount(days / DAYS_PER_YEAR)}y`;
  const parts = [
    [days, 'd'],
    [Math.floor((minutes % MINUTES_PER_DAY) / 60), 'h'],
    [days > 0 ? 0 : minutes % 60, 'm'],
  ] as const;
  return parts
    .filter(([count]) => count > 0)
    .map(([count, unit]) => `${String(count)}${unit}`)
    .join(' ');
}

/** An effect line as the game writes it: `Pickaxe Crit Chance +5%`, `Ore Sell Price 1.2x`. */
export function formatEffectLine(line: SkillNode['effects'][number]): string {
  const sign =
    line.operator === '+'
      ? line.value < 0
        ? '-'
        : '+'
      : line.operator === '='
        ? '= '
        : line.operator;
  const value = formatAmount(
    line.operator === '+' ? Math.abs(line.value) : line.value,
  );
  const per = line.per === undefined ? '' : ` per ${line.per}`;
  return `${line.stat} ${sign}${value}${line.unit}${per}`;
}
