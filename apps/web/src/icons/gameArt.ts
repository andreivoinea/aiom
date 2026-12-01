/**
 * Game art in `public/game`, by icon name. Not ours: `public/game/NOTICE.txt` states the terms and
 * `public/game/manifest.json` the source of every file there.
 */
export const gameArt = {
  'game:lootbug': 'Lootbug_Default.png',
  'game:gem': 'Gem.png',
  'game:telescope': 'Telescope.png',
  'game:star': 'Star_Cap.png',
  // Lootbug buffs
  'game:item-chest': 'Item_Chest.png',
  'game:relic-chest': 'Relic_Chest.png',
  'game:cherry-bomb': 'Cherry_Bomb.png',
  'game:ore-income': '2x_Ore_Income_Buff.png',
  'game:vein-spawn-rate': '3x_Vein_Spawn_Rate_Buff.png',
  'game:game-speed': 'Game_Speed_Multiplier.png',
  'game:bomb-recharge': 'Bomb_Recharge_Speed_10x_Buff.png',
  'game:star-spawn-rate': '2x_Spawn_Rate_Buff.png',
  'game:auto-catch': 'Auto-Catch_Chance.png',
  'game:archaeology': 'Arch_Icon.png',
  'game:fishing-ticks': 'Fishing_Tick_Reduction.png',
  // Pets
  'game:pet-axolotl': 'Axolotl_Default.png',
  'game:pet-butterfly': 'Butterfly_Default.png',
  'game:pet-crab': 'Crab_Default.png',
  'game:pet-dino': 'Dino_Default.png',
  'game:pet-duck': 'Duck_Default.png',
  'game:pet-dwarf': 'Dwarf_Default.png',
  'game:pet-happy-bot': 'Happybot_Default.png',
  'game:pet-leprechaun': 'Leprechaun_Default.png',
  'game:pet-mr-nibbles': 'Mr_Nibbles_Default.png',
  'game:pet-nagini': 'Nagini_Default.png',
  'game:pet-penguin': 'Penguin_Default.png',
  'game:pet-rabbit': 'Rabbit_Default.png',
  'game:pet-rhino': 'Rhino_Default.png',
  'game:pet-starfish': 'Starfish_Default.png',
  'game:pet-totem': 'Totem_Default.png',
  'game:pet-whale': 'Whale_Default.png',
} satisfies Record<`game:${string}`, string>;

export type GameArtName = keyof typeof gameArt;
