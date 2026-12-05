import type { BombAdvice } from '@aiom/engine';
import { Show } from 'solid-js';
import { Icon } from '../../icons/Icon';
import { formatAmount } from '../format';

/** Each bomb's name and the other one's. */
const bombNames: Record<BombAdvice['bomb'], readonly [string, string]> = {
  bomb_of_plenty: ['Bomb of Plenty', 'Transmuter Bomb'],
  transmuter_bomb: ['Transmuter Bomb', 'Bomb of Plenty'],
};

/** The better bomb for the ore's bars. */
export function BombLine(props: { advice: BombAdvice }) {
  return (
    <p class="flex items-baseline gap-1.5 text-sm">
      <Icon name="bomb" class="size-4 shrink-0 self-center text-neutral-500" />
      <span>
        Bars:{' '}
        <Show
          when={formatAmount(props.advice.times) !== '1'}
          fallback={
            <span class="font-medium">
              {bombNames[props.advice.bomb].join(' ≈ ')}
            </span>
          }
        >
          <span class="font-medium">{bombNames[props.advice.bomb][0]}</span>{' '}
          <span class="text-neutral-600 tabular-nums dark:text-neutral-400">
            {formatAmount(props.advice.times)}x better than{' '}
            {bombNames[props.advice.bomb][1]}
          </span>
        </Show>
      </span>
    </p>
  );
}
