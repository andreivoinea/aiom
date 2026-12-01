/** The wiki credit line, shared by the footer and the credits page so they can't drift apart. */
export function WikiCredit() {
  return (
    <>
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
    </>
  );
}

/** The game art credit, next to the wiki credit in the footer and on the credits page. */
export function GameArtCredit() {
  return (
    <>
      Game icons © the developers of Idle Obelisk Miner, from the Idle Obelisk
      Miner Wiki. Not affiliated (
      {/* `external`: a file, not a route, so the router must not take the click. */}
      <a href="/game/NOTICE.txt" rel="external" class="text-link">
        notice
      </a>
      ).
    </>
  );
}
