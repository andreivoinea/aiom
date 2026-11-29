import { CREDIT_NAMES } from './creditNames';

export function Credits() {
  return (
    <article class="max-w-prose space-y-4">
      <h1 class="text-2xl font-semibold">Credits</h1>
      <p>
        Game data by the{' '}
        <a href="https://shminer.miraheze.org" class="text-link">
          Idle Obelisk Miner Wiki
        </a>{' '}
        contributors, licensed under{' '}
        <a
          href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
          class="text-link"
        >
          CC BY-NC-SA 4.0
        </a>
        ; values were extracted and restructured.
      </p>
      <p>
        Special thanks to the Discord community: {CREDIT_NAMES.join(', ')} and
        everyone else over from{' '}
        <a href="https://discord.com/invite/t6Y6QRa" class="text-link">
          the official Discord
        </a>
        .
      </p>
    </article>
  );
}
