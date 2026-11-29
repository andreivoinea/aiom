import type { WikiSource } from '../schema/source';

// Extracted from Calculator:DroneGrade (transcluded on the Drones article).

export const source = {
  page: 'Calculator:DroneGrade',
  revid: 27293,
  permalink: 'https://shminer.miraheze.org/w/index.php?oldid=27293',
  fetched: '2026-11-28',
  gameVersion: null,
} as const satisfies WikiSource;

/** XP for fuel grade 1 per suit, keyed by `droneSuits` id; grade g costs g times this. */
export const droneBaseGradeXp = {
  bomb_bear: 2000,
  chain_bomber: 2500,
  midas: 3000,
  frogger: 3500,
  veinseeker: 4000,
  starburst: 4500,
  elixir: 5000,
  void: 5500,
  angler: 22500,
  prism: 255000,
  minotaur: 765000,
} satisfies Record<string, number>;
