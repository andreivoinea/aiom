import { ENGINE_VERSION } from '@aiom/engine';

export function Home() {
  return (
    <section class="space-y-2">
      <h1 class="text-2xl font-semibold">Idle Obelisk Miner companion</h1>
      <p class="text-sm text-slate-600 dark:text-slate-400">
        Engine v{ENGINE_VERSION}
      </p>
    </section>
  );
}
