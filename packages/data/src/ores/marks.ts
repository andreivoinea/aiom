// Generated from the local wiki dump by tools/wp-b1 (outside the repo); edit the generator, not this file.
import { wikiSource } from '../schema/source';
import type { OreMark } from './schema';

export const oreMarksSource = wikiSource('Ores', 32641, '2.2.23');

export const oreMarks = [
  {
    id: 'triple_rock',
    name: 'Triple Rock',
    oreMultiplier: 3,
    sources: [
      'Chests#List_of_relics',
      'Items#EyeOfNewt',
      'Upgrades#World_1_Upgrades',
    ],
  },
  {
    id: 'bomb_of_plenty',
    name: 'Bomb of Plenty',
    sources: ['Bombs#tabber-Bomb_of_Plenty', 'Bombs#tabber-Transmuter_Bomb'],
  },
  { id: 'exp', name: 'Exp', sources: ['Bombs#tabber-Exp_Bomb'] },
  { id: 'megabomb', name: 'MEGABOMB', sources: ['Bombs#tabber-MEGABOMB'] },
  {
    id: 'transmutation',
    name: 'Transmutation',
    sources: ['Bombs#tabber-Transmuter_Bomb'],
  },
  {
    id: 'golden_ore',
    name: 'Golden Ore',
    sources: [
      'Items#Lasagna',
      'Stargazing',
      'Nagini',
      'Stats#tabber-Golden_Ore_Chance',
    ],
  },
  {
    id: 'void_portal',
    name: 'Void Portal',
    sources: [
      'Drones#Void Drone Mechanics',
      'Fishing#Legendary_Fish',
      'Nagini',
    ],
  },
  { id: 'rainbow_ore', name: 'Rainbow Ore', sources: ['Arcanist#RainbowRoad'] },
] as const satisfies readonly OreMark[];
