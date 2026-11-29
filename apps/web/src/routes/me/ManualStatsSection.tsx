import { Section } from './Section';

/** Slot for stats the game export does not include, entered by hand. */
export function ManualStatsSection() {
  return (
    <Section title="Manual stats">
      <p class="text-sm text-slate-600 dark:text-slate-400">Coming soon.</p>
    </Section>
  );
}
