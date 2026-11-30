import {
  type LootbugAdvice,
  type LootbugAdvisorAssumption,
  type LootbugAdvisorInputs,
  lootbugAdvice,
  type LootbugNotComputed,
  readLootbugAdvisorInputs,
  statDefinitions,
} from '@aiom/engine';
import { createMemo, For, Match, Show, Switch, useContext } from 'solid-js';
import { readProfile } from '../../user/profile';
import { UserContext } from '../../user/store';
import { formatAmount } from '../format';

const muted = 'text-sm text-slate-600 dark:text-slate-400';
const card =
  'space-y-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900';
const cell = 'px-3 py-1.5 text-right tabular-nums';

const labels = new Map(statDefinitions.map((d) => [d.id, d.label]));
const label = (id: string) => labels.get(id) ?? id;

/** A net gain with its sign: `+128`, `-3`. */
const formatNet = (net: number) =>
  net > 0 ? `+${formatAmount(net)}` : formatAmount(net);

/** Why an option has no gems back, for the player. */
const reasonText: Record<LootbugNotComputed, string> = {
  'gem-bomb':
    "Brings gems only when a Gem Bomb fires. Your export has no Gem Bomb Gem Chance, and the wiki doesn't say how many extra Gem Bomb shots it gives.",
  'no-gems':
    'Gives no gems, and the wiki puts no gem value on what it gives instead.',
};

/** What each assumption means for the player, worded from their stats. */
const assumptionText: Record<
  LootbugAdvisorAssumption,
  (current: { inputs: LootbugAdvisorInputs; advice: LootbugAdvice }) => string
> = {
  'reduction-on-every-cost': ({ inputs }) =>
    `Your Lootbug Gem Cost Reduction of ${formatAmount(inputs.gemCostReduction)} comes off every buff's cost, the 25 and 35 gem ones too. The wiki's example is a 15 gem buff.`,
  'rates-as-given': () =>
    "Your export's freebie stats hold as they are: gems, cooldown, jackpot and refresh chances. An export may count a buff that was running when you exported.",
  'freebies-only': () =>
    "2x Game Speed brings gems only through extra freebies, as the wiki's Lootbug Speed calculator counts them. Gem and Cherry Bombs also fire faster meanwhile, so the real gain is higher.",
  'one-speed-buff': () =>
    "Each 2x Game Speed, from a lootbug or a Blue Cow, runs while no other one does. The wiki doesn't say whether two stack.",
  'stonks-as-calculator': ({ inputs }) =>
    `Stonks counts as the calculator counts it: 1% for 200 gems × your ${formatAmount(inputs.stonksMulti ?? 1)}x Stonks Multiplier. A higher Stonks Chance and Super or Ultra Stonks are left out.`,
  'blue-cow-duration': ({ inputs, advice }) =>
    `A Blue Cow's 2x Game Speed lasts its base time × your ${formatAmount(inputs.itemDurationMulti)}x Item Duration Multiplier (${formatAmount(advice.itemChests.blueCowSeconds)} s) and brings freebies as a lootbug's does. The wiki says item base times leave out game speed; if game speed shortens them, Item Chests bring fewer gems.`,
  'chest-chance-rounded': () =>
    "The wiki rounds Item Chest chances up, so Blue Cow's real chance may be a little lower.",
  'loot-rounding': ({ advice }) =>
    `Your ${formatAmount(advice.itemChests.chests)} Item Chests a purchase average out: the game gives the whole number on either side at random, and the wiki doesn't say with which chance.`,
};

const UserPageLink = () => (
  <a href="/me" class="text-link">
    user page
  </a>
);

/** What each lootbug gem buff costs the player, and the gems it brings back. */
export function LootbugAdvisorTool() {
  const user = useContext(UserContext);
  const view = createMemo(() => readProfile(user.doc.profile));
  const read = createMemo(() => {
    const current = view();
    return current.kind === 'loaded'
      ? readLootbugAdvisorInputs(current.loaded)
      : undefined;
  });
  const missing = () => {
    const current = read();
    return current !== undefined && 'missing' in current
      ? current.missing
      : undefined;
  };
  const tooLarge = () => {
    const current = read();
    return current !== undefined && 'tooLarge' in current
      ? current.tooLarge
      : undefined;
  };
  const ready = createMemo(() => {
    const current = read();
    if (current === undefined || !('inputs' in current)) return undefined;
    const advice = lootbugAdvice(current.inputs);
    const computed = advice.options.flatMap((option) => {
      const { gems } = option;
      return 'back' in gems ? [{ ...option, gems }] : [];
    });
    const skipped = advice.options.flatMap((option) => {
      const { gems } = option;
      return 'notComputed' in gems ? [{ ...option, gems }] : [];
    });
    return { ...current, advice, computed, skipped };
  });
  return (
    <div class="space-y-4">
      <p class={muted}>
        A lootbug offers one gem buff at a time. For each, from your stats: its
        price, and the gems it brings back where the wiki gives enough to count
        them.
      </p>
      <Switch>
        <Match when={view().kind === 'invalid'}>
          <p role="alert" class="text-sm text-red-700 dark:text-red-400">
            Your saved stats cannot be read. See your <UserPageLink />.
          </p>
        </Match>
        <Match when={view().kind === 'empty'}>
          <p>
            Import your stats export on your <UserPageLink /> to see what
            lootbug buffs cost you.
          </p>
        </Match>
        <Match when={missing()}>
          {(ids) => (
            <div class="space-y-1">
              <p>
                Set these stats on your <UserPageLink /> first; a value out of
                its range counts as not set:
              </p>
              <ul class="list-disc pl-5 text-sm">
                <For each={ids()}>{(id) => <li>{label(id)}</li>}</For>
              </ul>
            </div>
          )}
        </Match>
        <Match when={tooLarge()}>
          {(ids) => (
            <div class="space-y-1">
              <p>
                Your stats give more gems than this tool can count. One of these
                is far too large; check it on your <UserPageLink />:
              </p>
              <ul class="list-disc pl-5 text-sm">
                <For each={ids()}>{(id) => <li>{label(id)}</li>}</For>
              </ul>
            </div>
          )}
        </Match>
        <Match when={ready()}>
          {(current) => (
            <>
              <section aria-label="Gems back" class={card}>
                <table class="text-sm">
                  <thead>
                    <tr>
                      <th scope="col" class="pr-3 text-left">
                        Buff
                      </th>
                      <th scope="col" class={cell}>
                        Price
                      </th>
                      <th scope="col" class={cell}>
                        Gems back
                      </th>
                      <th scope="col" class={cell}>
                        Net
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={current().computed}>
                      {(option) => (
                        <tr>
                          <th scope="row" class="pr-3 text-left font-normal">
                            {option.name}
                          </th>
                          <td class={cell}>{formatAmount(option.price)}</td>
                          <td class={cell}>{formatAmount(option.gems.back)}</td>
                          <td class={cell}>{formatNet(option.gems.net)}</td>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
                <p class={muted}>
                  Gems per purchase. Item Chests count only their Blue Cows,
                  whose 2x Game Speed brings freebies; Charge Magnets and Chaos
                  Totems bring gems only when a Gem Bomb fires and are left out.
                </p>
                <Show when={current().stonks === 'no-skill-tree'}>
                  <p class={muted}>
                    Your export has no skill tree, so Stonks isn't counted. With
                    Stonks unlocked, both bring back a little more.
                  </p>
                </Show>
              </section>

              <section aria-label="Not computed" class={card}>
                <h2 class="font-medium">Not computed</h2>
                <p class={muted}>
                  These have a price, but the wiki gives no way to count the
                  gems they bring back:
                </p>
                <ul class="space-y-2 text-sm">
                  <For each={current().skipped}>
                    {(option) => (
                      <li>
                        <div class="flex justify-between gap-2">
                          <span>{option.name}</span>
                          <span class="tabular-nums">
                            {formatAmount(option.price)} gems
                          </span>
                        </div>
                        <p class={muted}>
                          {reasonText[option.gems.notComputed]}
                        </p>
                      </li>
                    )}
                  </For>
                </ul>
              </section>

              <section aria-label="Assumptions" class={card}>
                <h2 class="font-medium">Assumptions</h2>
                <p class={muted}>
                  The wiki doesn't say these, so the numbers above assume them:
                </p>
                <ul class="list-disc space-y-0.5 pl-5 text-sm">
                  <For each={current().advice.assumptions}>
                    {(id) => <li>{assumptionText[id](current())}</li>}
                  </For>
                </ul>
              </section>

              <details class={card}>
                <summary class="cursor-pointer font-medium">
                  How it adds up
                </summary>
                <ul class="list-disc space-y-0.5 pl-5 text-sm">
                  <li>
                    Price: the buff's cost −{' '}
                    {formatAmount(current().inputs.gemCostReduction)} Lootbug
                    Gem Cost Reduction
                  </li>
                  <li>
                    A freebie cooldown brings{' '}
                    {formatAmount(current().advice.gemsPerFreebieCooldown)}{' '}
                    gems: {formatAmount(current().inputs.freebieGems)} a
                    freebie, {formatAmount(current().inputs.jackpotChance)}%
                    jackpots, {formatAmount(current().inputs.refreshChance)}%
                    refreshes
                    {current().stonks === 'unlocked' ? ' and Stonks' : ''}
                  </li>
                  <li>
                    2x Game Speed:{' '}
                    {formatAmount(current().advice.speed.seconds)} s ÷{' '}
                    {formatAmount(current().inputs.freebieCooldown)} s cooldown
                    = {formatAmount(current().advice.speed.freebies)} extra
                    freebie cooldowns ={' '}
                    {formatAmount(current().advice.speed.gems)} gems
                  </li>
                  <li>
                    Item Chests:{' '}
                    {formatAmount(current().advice.itemChests.chests)} chests ×{' '}
                    {formatAmount(current().inputs.itemsPerChest)} items ={' '}
                    {formatAmount(current().advice.itemChests.items)} items, of
                    them {formatAmount(current().advice.itemChests.blueCows)}{' '}
                    Blue Cows ×{' '}
                    {formatAmount(current().advice.itemChests.gemsPerBlueCow)}{' '}
                    gems each = {formatAmount(current().advice.itemChests.gems)}{' '}
                    gems
                  </li>
                </ul>
              </details>
            </>
          )}
        </Match>
      </Switch>
    </div>
  );
}
