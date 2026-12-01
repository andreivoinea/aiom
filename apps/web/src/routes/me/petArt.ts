import type { IconName } from '../../icons/Icon';

/** Each pet's game art, by its id in `@aiom/data`. */
export const petArt: Readonly<Partial<Record<string, IconName>>> = {
  axolotl: 'game:pet-axolotl',
  butterfly: 'game:pet-butterfly',
  crab: 'game:pet-crab',
  dino: 'game:pet-dino',
  duck: 'game:pet-duck',
  dwarf: 'game:pet-dwarf',
  happy_bot: 'game:pet-happy-bot',
  leprechaun: 'game:pet-leprechaun',
  mr_nibbles: 'game:pet-mr-nibbles',
  nagini: 'game:pet-nagini',
  penguin: 'game:pet-penguin',
  rabbit: 'game:pet-rabbit',
  rhino: 'game:pet-rhino',
  starfish: 'game:pet-starfish',
  totem: 'game:pet-totem',
  whale: 'game:pet-whale',
};
