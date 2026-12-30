import { explainStats, openMenus } from '@aiom/engine';
import { createMemo, For, Show, useContext } from 'solid-js';
import { readProfile, statsInUse } from '../../user/profile';
import { UserContext } from '../../user/store';
import { Section } from './Section';
import {
  checkCounts,
  type CheckCounts,
  type StatMenu,
  statMenuTiles,
} from './statMenus';

const muted = 'text-xs text-neutral-500 dark:text-neutral-400';
/** How many open menus the Needs input panel names. */
const OPEN_SHOWN = 8;
const tile =
  'flex h-full flex-col gap-1 rounded-md border border-neutral-200 p-3 transition-colors duration-150 ease-ui hover:border-fuchsia-500 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:border-fuchsia-400 dark:hover:bg-neutral-800';

const plural = (count: number, word: string, many = `${word}s`) =>
  `${String(count)} ${count === 1 ? word : many}`;

/** The checks worth a line: those any stat of the menu has. */
const countsText = (counts: CheckCounts) =>
  [
    counts.verified > 0 ? `${String(counts.verified)} verified` : '',
    counts.mismatch > 0
      ? plural(counts.mismatch, 'mismatch', 'mismatches')
      : '',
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

/** Every stat menu as a tile that opens it (`/me/stats/:menu`), in the game's order. */
export function StatsGrid() {
  const user = useContext(UserContext);
  const explained = createMemo(() =>
    explainStats(statsInUse(readProfile(user.doc.profile))),
  );
  const checks = createMemo(
    () => new Map(explained().map(({ key, check }) => [key, check])),
  );
  /** The source menus that leave the most stats unknown: what entering data would open up. */
  const open = createMemo(() => openMenus(explained()).slice(0, OPEN_SHOWN));
  return (
    <Section title="Stats">
      <p class="text-sm text-neutral-600 dark:text-neutral-400">
        The game's Stats menu, tab by tab. Open one to see its stats and how
        your export checks against their sources.
      </p>
      <ul class="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        <For each={statMenuTiles}>
          {(menu) => <Tile menu={menu} counts={checkCounts(menu, checks())} />}
        </For>
      </ul>
      <Show when={open().length > 0}>
        <div class="space-y-1 rounded-md border border-amber-300 px-3 py-2 dark:border-amber-700">
          <h3 class="text-sm font-medium">Needs input</h3>
          <p class={muted}>
            The menus AIOM can't read yet, by how many stats they leave unknown.
          </p>
          <ul
            aria-label="Needs input"
            class="flex flex-wrap gap-x-4 gap-y-1 text-sm"
          >
            <For each={open()}>
              {(menu) => (
                <li>
                  {menu.menu}{' '}
                  <span class={muted}>{plural(menu.keys.length, 'stat')}</span>
                </li>
              )}
            </For>
          </ul>
        </div>
      </Show>
    </Section>
  );
}
