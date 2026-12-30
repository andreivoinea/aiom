import { explainStats } from '@aiom/engine';
import { createMemo, For, Show, useContext } from 'solid-js';
import { readProfile, statsInUse } from '../../user/profile';
import { UserContext } from '../../user/store';
import { Section } from './Section';
import {
  checkCounts,
  type CheckCounts,
  type StatMenu,
  statMenuGroups,
} from './statMenus';

const muted = 'text-xs text-neutral-500 dark:text-neutral-400';
const tile =
  'flex h-full flex-col gap-1 rounded-md border border-neutral-200 p-3 transition-colors duration-150 ease-ui hover:border-fuchsia-500 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:border-fuchsia-400 dark:hover:bg-neutral-800';

const plural = (count: number, word: string, many = `${word}s`) =>
  `${String(count)} ${count === 1 ? word : many}`;

/** The checks worth a line: those any stat of the menu has. */
const countsText = (counts: CheckCounts) =>
  [
    counts.verified > 0 ? `${String(counts.verified)} verified` : '',
    counts.mismatch > 0 ? plural(counts.mismatch, 'mismatch', 'mismatches') : '',
    counts.partial > 0 ? `${String(counts.partial)} partial` : '',
  ]
    .filter((part) => part !== '')
    .join(' · ');

function Tile(props: {
  readonly menu: StatMenu;
  readonly counts: CheckCounts;
}) {
  const text = () => countsText(props.counts);
  return (
    <li>
      <a href={`/me/stats/${props.menu.slug}`} class={tile}>
        <span class="font-medium">{props.menu.title}</span>
        <span class={muted}>
          {props.menu.stats.length > 0
            ? plural(props.menu.stats.length, 'stat')
            : 'From your export'}
        </span>
        <Show when={text() !== ''}>
          <span class="text-xs text-neutral-700 dark:text-neutral-300">
            {text()}
          </span>
        </Show>
      </a>
    </li>
  );
}

/** Every stat menu as a tile that opens its stats (`/me/stats/:menu`). */
export function StatsGrid() {
  const user = useContext(UserContext);
  const checks = createMemo(
    () =>
      new Map(
        explainStats(statsInUse(readProfile(user.doc.profile))).map(
          ({ key, check }) => [key, check],
        ),
      ),
  );
  return (
    <Section title="Stats">
      <For each={statMenuGroups}>
        {(group) => (
          <div class="space-y-2">
            <h3 class="text-xs font-medium tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
              {group.title}
            </h3>
            <ul
              aria-label={group.title}
              class="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4"
            >
              <For each={group.menus}>
                {(menu) => (
                  <Tile menu={menu} counts={checkCounts(menu, checks())} />
                )}
              </For>
            </ul>
          </div>
        )}
      </For>
    </Section>
  );
}
