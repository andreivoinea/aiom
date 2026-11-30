import {
  type LootbugAdvice,
  type LootbugAdvisorAssumption,
  type LootbugAdvisorInputs,
  lootbugAdvice,
  type LootbugEstimateGap,
  type LootbugNotComputed,
  type LootbugOptionGems,
  type LootbugPermanent,
  type LootbugUnusableStats,
  readLootbugAdvisorInputs,
  statDefinitions,
} from '@aiom/engine';
import { createMemo, For, Match, Show, Switch, useContext } from 'solid-js';
import { readProfile } from '../../user/profile';
import { UserContext } from '../../user/store';
import { formatAmount } from '../format';

const muted = 'text-sm text-neutral-600 dark:text-neutral-400';
const card =
  'space-y-3 rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900';
const cell = 'px-3 py-1.5 text-right tabular-nums';

const labels = new Map(statDefinitions.map((d) => [d.id, d.label]));
const label = (id: string) => labels.get(id) ?? id;

/** A net gain with its sign: `+128`, `-3`. */
const formatNet = (net: number) =>
  net > 0 ? `+${formatAmount(net)}` : formatAmount(net);

/** A value an assumption's estimate always has, when the assumption applies. */
const amountOf = (value: number | undefined) =>
  value === undefined ? '?' : formatAmount(value);

/** Row names in the gems back table: Item Chests count only part of what they bring (D48). */
const rowName: Readonly<Record<string, string>> = {
  gem_item_chest: 'Item Chests (Blue Cows only)',
};

/** Why an option has no gems back, for the player. */
const reasonText: Record<LootbugNotComputed, string> = {
  'bomb-shots':
    "Brings gems only through extra bomb shots: a Gem Bomb's gems or, for a Founder, a Founders Bomb's 2x Game Speed. Your export has no Gem Bomb Gem Chance, and the wiki doesn't say how the extra recharge or charges turn into shots of either bomb.",
  'no-gems':
    'Gives no gems, and the wiki puts no gem value on what it gives instead.',
};

/** Why an option brings nothing through a buff the player marked as permanent (D49). */
const permanentText: Record<LootbugPermanent, string> = {
  buff: 'Permanent: buying adds time you never reach.',
  'blue-cows':
    'Your 2x Game Speed is permanent: the Blue Cows in these chests add time you never reach.',
};

/** An option's permanent note, when it has one. */
const PermanentNote = (props: { permanent: LootbugPermanent | undefined }) => (
  <Show when={props.permanent}>
    {(permanent) => <p class={muted}>{permanentText[permanent()]}</p>}
  </Show>
);

interface Current {
  readonly inputs: LootbugAdvisorInputs;
  readonly advice: LootbugAdvice;
}

/** What each assumption means for the player, worded from their stats. */
const assumptionText: Record<
  LootbugAdvisorAssumption,
  (current: Current) => string
> = {
  'rates-as-given': () =>
    "Your export's freebie stats hold as they are: gems, cooldown, jackpot, refresh and Stonks. An export may count a buff that was running when you exported.",
  'freebies-only': () =>
    "2x Game Speed brings gems only through extra freebies, as the wiki's Lootbug Speed calculator counts them. Left out: faster Gem and Cherry Bomb shots, the extra lootbugs that spawn meanwhile with their gem rolls, each extra freebie's own Item Chest with its Blue Cows, and Stonks' Item Chests.",
  'stonks-as-calculator': ({ inputs }) =>
    `Stonks counts as the calculator counts it: its gem reward × your ${amountOf(inputs.speed?.stonksMulti)}x Stonks Multiplier, at your ${amountOf(inputs.speed?.stonksChance)}% Stonks Chance. Super and Ultra Stonks are left out.`,
  'blue-cow-duration': ({ inputs, advice }) =>
    `A Blue Cow's 2x Game Speed lasts its base time × your ${amountOf(inputs.itemChests?.itemDurationMulti)}x Item Duration Multiplier: ${amountOf(advice.itemChests?.blueCowSeconds)} s. The wiki doesn't say how the multiplier applies.`,
  'chest-chance-rounded': () =>
    "The wiki rounds Item Chest chances up, so Blue Cow's real chance may be a little lower.",
  'loot-rounding': ({ advice }) =>
    `Your ${amountOf(advice.itemChests?.chests)} Item Chests a purchase average out: the game gives the whole number on either side at random, and the wiki doesn't say with which chance.`,
};

const UserPageLink = () => (
  <a href="/me" class="text-link">
    user page
  </a>
);

const StatList = (props: { ids: readonly string[] }) => (
  <ul class="list-disc pl-5 text-sm">
    <For each={props.ids}>{(id) => <li>{label(id)}</li>}</For>
  </ul>
);

/** Stats without a usable value: the ones to set by hand, and the imported ones to re-import. */
const UnusableStats = (props: { stats: LootbugUnusableStats }) => (
  <>
    <Show when={props.stats.missing.length > 0}>
      <p>
        Set these on your <UserPageLink />; a value you entered out of its range
        counts as not set:
      </p>
      <StatList ids={props.stats.missing} />
    </Show>
    <Show when={props.stats.invalid.length > 0}>
      <p>
        Your imported export has these out of their range, and the{' '}
        <UserPageLink /> can't change an imported stat. Import an export with a
        valid value:
      </p>
      <StatList ids={props.stats.invalid} />
    </Show>
  </>
);

const tooLargeOf = (gap: LootbugEstimateGap) =>
  'tooLarge' in gap ? gap.tooLarge : undefined;
const unusableOf = (gap: LootbugEstimateGap) =>
  'tooLarge' in gap ? undefined : gap;
const backOf = (gems: LootbugOptionGems) => ('back' in gems ? gems : undefined);

/** Why an estimate is left out, and what the player can do. */
const GapText = (props: { gap: LootbugEstimateGap }) => (
  <Switch>
    <Match when={tooLargeOf(props.gap)}>
      {(ids) => (
        <>
          <p>
            Your stats give more gems than this tool can count. One of these is
            far too large, or the cooldown far too small; check them on your{' '}
            <UserPageLink />:
          </p>
          <StatList ids={ids()} />
        </>
      )}
    </Match>
    <Match when={unusableOf(props.gap)}>
      {(stats) => <UnusableStats stats={stats()} />}
    </Match>
  </Switch>
);

/** What each lootbug gem buff costs the player, and an estimate of the gems it brings back. */
export function LootbugAdvisorTool() {
  const user = useContext(UserContext);
  const view = createMemo(() => readProfile(user.doc.profile));
  const read = createMemo(() => {
    const current = view();
    return current.kind === 'loaded'
      ? readLootbugAdvisorInputs(current.loaded)
      : undefined;
  });
  const unpriced = () => {
    const current = read();
    return current !== undefined && !('inputs' in current)
      ? current
      : undefined;
  };
  const ready = createMemo(() => {
    const current = read();
    if (current === undefined || !('inputs' in current)) return undefined;
    const advice = lootbugAdvice(current.inputs);
    const estimated = advice.options.flatMap((option) => {
      const { gems } = option;
      return 'notComputed' in gems ? [] : [{ ...option, gems }];
    });
    const unestimated = advice.options.flatMap((option) => {
      const { gems } = option;
      const gap =
        'unestimated' in gems ? current.gaps[gems.unestimated] : undefined;
      return gap === undefined ? [] : [{ name: option.name, gap }];
    });
    const skipped = advice.options.flatMap((option) => {
      const { gems } = option;
      return 'notComputed' in gems ? [{ ...option, gems }] : [];
    });
    // The freebie stats count only when an estimate uses them.
    const freebies =
      advice.gemsPerFreebieCooldown === undefined
        ? undefined
        : current.inputs.speed;
    return { ...current, advice, estimated, unestimated, skipped, freebies };
  });
  return (
    <div class="space-y-4">
      <p class={muted}>
        A lootbug offers one gem buff at a time. For each, from your stats: its
        price, and an estimate of the gems it brings back where the wiki gives
        enough to count them. Prices are a regular Lootbug's; a Golden Lootbug's
        offer is free.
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
        <Match when={unpriced()}>
          {(stats) => (
            <div class="space-y-1">
              <p>The prices need your Lootbug Gem Cost Reduction.</p>
              <UnusableStats stats={stats()} />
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
                        Gems back (estimate)
                      </th>
                      <th scope="col" class={cell}>
                        Net (estimate)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={current().estimated}>
                      {(option) => (
                        <tr>
                          <th scope="row" class="pr-3 text-left font-normal">
                            {rowName[option.id] ?? option.name}
                            <PermanentNote permanent={option.permanent} />
                          </th>
                          <td class={cell}>{formatAmount(option.price)}</td>
                          <Show
                            when={backOf(option.gems)}
                            fallback={
                              <td colspan={2} class={`${cell} ${muted}`}>
                                Not estimated
                              </td>
                            }
                          >
                            {(gems) => (
                              <>
                                <td class={cell}>
                                  {formatAmount(gems().back)}
                                </td>
                                <td class={cell}>{formatNet(gems().net)}</td>
                              </>
                            )}
                          </Show>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
                <p class={muted}>
                  Estimates per purchase. 2x Game Speed brings gems through the
                  extra freebies it adds, which count only while your banked
                  freebies aren't at their cap. Item Chests count only their
                  Blue Cows, whose 2x Game Speed does the same; Charge Magnets
                  and Chaos Totems bring gems only through extra bomb shots and
                  are left out.
                </p>
                <Show when={current().speedPermanent === undefined}>
                  <p class={muted}>
                    If your 2x Game Speed already runs all the time and its
                    timer keeps growing, for example because the Elixir gives
                    you more than you use, buying more adds time you never
                    reach. Then 2x Game Speed brings you no extra freebie gems,
                    and neither do the Blue Cows in Item Chests. Your export
                    doesn't show this, so the estimates above don't allow for
                    it. Say so with Permanent 2x Game Speed on your{' '}
                    <UserPageLink />.
                  </p>
                </Show>
                <Show when={current().stonks === 'no-skill-tree'}>
                  <p class={muted}>
                    Your export has no skill tree, so Stonks counts as locked
                    and isn't in these estimates.
                  </p>
                </Show>
                <For each={current().unestimated}>
                  {(option) => (
                    <div class="space-y-1">
                      <p class="font-medium">{option.name}: not estimated</p>
                      <GapText gap={option.gap} />
                    </div>
                  )}
                </For>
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
                        <PermanentNote permanent={option.permanent} />
                      </li>
                    )}
                  </For>
                </ul>
              </section>

              <Show when={current().advice.assumptions.length > 0}>
                <section aria-label="Assumptions" class={card}>
                  <h2 class="font-medium">Assumptions</h2>
                  <p class={muted}>
                    The wiki doesn't settle these, so the estimates above assume
                    them:
                  </p>
                  <ul class="list-disc space-y-0.5 pl-5 text-sm">
                    <For each={current().advice.assumptions}>
                      {(id) => <li>{assumptionText[id](current())}</li>}
                    </For>
                  </ul>
                </section>
              </Show>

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
                  <Show when={current().freebies}>
                    {(speed) => (
                      <li>
                        A freebie cooldown brings{' '}
                        {amountOf(current().advice.gemsPerFreebieCooldown)}{' '}
                        gems: {formatAmount(speed().freebieGems)} a freebie,{' '}
                        {formatAmount(speed().jackpotChance)}% jackpots,{' '}
                        {formatAmount(speed().refreshChance)}% refreshes
                        {current().stonks === 'unlocked' ? ' and Stonks' : ''}
                      </li>
                    )}
                  </Show>
                  <Show when={current().advice.speed}>
                    {(estimate) => (
                      <li>
                        2x Game Speed: {formatAmount(estimate().seconds)} s ÷{' '}
                        {amountOf(current().inputs.speed?.freebieCooldown)} s
                        cooldown = {formatAmount(estimate().freebies)} extra
                        freebie cooldowns = {formatAmount(estimate().gems)} gems
                      </li>
                    )}
                  </Show>
                  <Show when={current().advice.itemChests}>
                    {(estimate) => (
                      <li>
                        Item Chests: {formatAmount(estimate().chests)} chests
                        (the buff's chests × your Lootbug Loot Multiplier, on
                        average) ×{' '}
                        {amountOf(current().inputs.itemChests?.itemsPerChest)}{' '}
                        items = {formatAmount(estimate().items)} items, of them{' '}
                        {formatAmount(estimate().blueCows)} Blue Cows ×{' '}
                        {formatAmount(estimate().gemsPerBlueCow)} gems each ={' '}
                        {formatAmount(estimate().gems)} gems
                      </li>
                    )}
                  </Show>
                </ul>
              </details>
            </>
          )}
        </Match>
      </Switch>
    </div>
  );
}
