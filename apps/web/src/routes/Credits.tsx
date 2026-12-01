import { GameArtCredit, WikiCredit } from '../WikiCredit';
import { CREDIT_NAMES } from './creditNames';

export function Credits() {
  return (
    <article class="max-w-prose space-y-4">
      <h1 class="text-2xl font-semibold">Credits</h1>
      <p>
        <WikiCredit />
      </p>
      <p>
        <GameArtCredit />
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
