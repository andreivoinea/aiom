import { explainStat } from '@aiom/engine';
import type { RouteProps } from '@solidjs/router';
import { createMemo, useContext } from 'solid-js';
import { Icon } from '../../icons/Icon';
import { readProfile, statsInUse } from '../../user/profile';
import { UserContext } from '../../user/store';
import { iconButton } from '../iconButton';
import { Section } from './Section';
import { StatMap } from './StatMap';
import { statLabel } from './statMap';
import { findStatMenu } from './statMenus';

/** How one stat is built; a factored-in stat links to its own map under the same menu. */
export function StatMapPage(props: RouteProps<'/me/stats/:menu/:stat'>) {
  const user = useContext(UserContext);
  const explained = createMemo(() =>
    explainStat(props.params.stat, statsInUse(readProfile(user.doc.profile))),
  );
  const menuTitle = () => findStatMenu(props.params.menu)?.title ?? 'Stats';
  return (
    <div class="mx-auto max-w-5xl space-y-4">
      <header class="flex items-center gap-3">
        <a
          href={`/me/stats/${props.params.menu}`}
          aria-label={`Back to ${menuTitle()}`}
          class={`-ml-2 ${iconButton}`}
        >
          <Icon name="arrow-left" class="size-5" />
        </a>
        <h1 class="text-2xl font-semibold">{statLabel(props.params.stat)}</h1>
      </header>
      <Section title="How it is built">
        <p class="text-sm text-neutral-600 dark:text-neutral-400">
          Menus multiply (×) or add (+). A menu's value is what its sources give
          at your levels; ? means AIOM can't tell yet.
        </p>
        <div class="overflow-x-auto">
          <StatMap
            explained={explained()}
            href={(key) => `/me/stats/${props.params.menu}/${key}`}
          />
        </div>
      </Section>
    </div>
  );
}
