// Extracted from the wiki dump by aiom-wiki/tools/wp-b2/construct.py (outside git).

import type { WikiSource } from '../schema/source';
import type { Monument, VeinResearch } from './schema';

export const sources = [
  {
    page: 'Construct',
    revid: 32710,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32710',
    fetched: '2026-11-28',
    gameVersion: '2.2.23',
  },
  {
    page: 'User:Painezor/Veins/data',
    revid: 29614,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=29614',
    fetched: '2026-11-28',
    gameVersion: null,
  },
] as const satisfies readonly WikiSource[];

/**
 * Research "Vein unlocks": cost to unlock each of the 21 veins, in table order. The costs come
 * from User:Painezor/Veins/data: Construct marks its own table outdated (D27).
 */
export const veinUnlockResearch = [
  {
    index: 0,
    sourceId: 'StoneVeinResearch',
    vein: 'stone_vein',
    costs: [
      { resource: 'Adamant Bar', amount: 7500000 },
      { resource: 'Runite Bar', amount: 7500000 },
    ],
  },
  {
    index: 1,
    sourceId: 'MagmaVeinResearch',
    vein: 'magma_vein',
    costs: [
      { resource: 'Stone Vein', amount: 1000 },
      { resource: 'Obsidian Bar', amount: 11250000 },
      { resource: 'Demonite Bar', amount: 11250000 },
    ],
  },
  {
    index: 2,
    sourceId: 'VirtualVeinResearch',
    vein: 'virtual_vein',
    costs: [
      { resource: 'Magma Vein', amount: 1500 },
      { resource: 'VR-Demonite Bar', amount: 16850000 },
      { resource: 'VR-ERROR Bar', amount: 16850000 },
    ],
  },
  {
    index: 3,
    sourceId: 'SpaceVeinResearch',
    vein: 'space_vein',
    costs: [
      { resource: 'Virtual Vein', amount: 2250 },
      { resource: 'Meteorite Bar', amount: 25250000 },
      { resource: 'Singularity Bar', amount: 25250000 },
    ],
  },
  {
    index: 4,
    sourceId: 'CloudVeinResearch',
    vein: 'cloud_vein',
    costs: [
      { resource: 'Space Vein', amount: 3300 },
      { resource: 'Angelite Bar', amount: 37750000 },
      { resource: 'Elysium Bar', amount: 37750000 },
    ],
  },
  {
    index: 5,
    sourceId: 'AtomicVeinResearch',
    vein: 'atomic_vein',
    costs: [
      { resource: 'Cloud Vein', amount: 5060 },
      { resource: 'Radion-73 Bar', amount: 56650000 },
      { resource: 'Cranium Bar', amount: 56650000 },
    ],
  },
  {
    index: 6,
    sourceId: 'DeepseaVeinResearch',
    vein: 'deepsea_vein',
    costs: [
      { resource: 'Atomic Vein', amount: 7550 },
      { resource: 'Lapis Bar', amount: 82250000 },
      { resource: 'Quartz Bar', amount: 82250000 },
    ],
  },
  {
    index: 7,
    sourceId: 'BeachVeinResearch',
    vein: 'beach_vein',
    costs: [
      { resource: 'Deepsea Vein', amount: 11280 },
      { resource: 'Sandcasium Bar', amount: 125500000 },
      { resource: 'Clamite Bar', amount: 125500000 },
    ],
  },
  {
    index: 8,
    sourceId: 'ValleyVeinResearch',
    vein: 'valley_vein',
    costs: [
      { resource: 'Beach Vein', amount: 16960 },
      { resource: 'Hailstone Bar', amount: 195500000 },
      { resource: 'Frostbite Bar', amount: 195500000 },
    ],
  },
  {
    index: 9,
    sourceId: 'JungleVeinResearch',
    vein: 'jungle_vein',
    costs: [
      { resource: 'Valley Vein', amount: 385000 },
      { resource: 'Macawrock Bar', amount: 2850000000 },
      { resource: 'Cocore Bar', amount: 2850000000 },
    ],
  },
  {
    index: 10,
    sourceId: 'VolcanoVeinResearch',
    vein: 'volcano_vein',
    costs: [
      { resource: 'Jungle Vein', amount: 585000 },
      { resource: 'Infernite Bar', amount: 8550000000 },
      { resource: 'Blood-Onyx Bar', amount: 8550000000 },
    ],
  },
  {
    index: 11,
    sourceId: 'JurassicVeinResearch',
    vein: 'jurassic_vein',
    costs: [
      { resource: 'Volcano Vein', amount: 5500000 },
      { resource: 'Omeletite Bar', amount: 750000000000 },
      { resource: 'Resinite Bar', amount: 750000000000 },
    ],
  },
  {
    index: 12,
    sourceId: 'RomanVeinResearch',
    vein: 'roman_vein',
    costs: [
      { resource: 'Jurassic Vein', amount: 20500000 },
      { resource: 'Duelysium Bar', amount: 7500000000000 },
      { resource: 'Arcusite Bar', amount: 7500000000000 },
    ],
  },
  {
    index: 13,
    sourceId: 'IndustrialVeinResearch',
    vein: 'industrial_vein',
    costs: [
      { resource: 'Roman Vein', amount: 92500000 },
      { resource: 'Cognite Bar', amount: 52500000000000 },
      { resource: 'Telophite Bar', amount: 52500000000000 },
    ],
  },
  {
    index: 14,
    sourceId: 'WarfrontVeinResearch',
    vein: 'warfront_vein',
    costs: [
      { resource: 'Industrial Vein', amount: 250000000 },
      { resource: 'Dynamite Bar', amount: 5500000000000000 },
      { resource: 'Genevium Bar', amount: 5500000000000000 },
    ],
  },
  {
    index: 15,
    sourceId: 'NeonVeinResearch',
    vein: 'neon_vein',
    costs: [
      { resource: 'Warfront Vein', amount: 550500000 },
      { resource: 'Vaporium Bar', amount: 25120000000000000 },
      { resource: 'Palmite Bar', amount: 25120000000000000 },
    ],
  },
  {
    index: 16,
    sourceId: 'WonderlandVeinResearch',
    vein: 'wonderland_vein',
    costs: [
      { resource: 'Neon Vein', amount: 1250000000000000 },
      { resource: 'Chronite Bar', amount: 4.75e27 },
      { resource: 'Hattium Bar', amount: 4.25e27 },
    ],
  },
  {
    index: 17,
    sourceId: 'PirateVeinResearch',
    vein: 'pirate_vein',
    costs: [
      { resource: 'Wonderland Vein', amount: 150500000000000 },
      { resource: 'Rumium Bar', amount: 2.75e29 },
      { resource: 'Anchorium Bar', amount: 2.65e29 },
    ],
  },
  {
    index: 18,
    sourceId: 'ArabianVeinResearch',
    vein: 'arabian_vein',
    costs: [
      { resource: 'Pirate Vein', amount: 2500000000000000 },
      { resource: 'Carpetite Bar', amount: 9.01e31 },
      { resource: 'Djinnium Bar', amount: 8.01e31 },
    ],
  },
  {
    index: 19,
    sourceId: 'EnchantedVeinResearch',
    vein: 'enchanted_vein',
    costs: [
      { resource: 'Arabian Vein', amount: 1850000000000000000 },
      { resource: 'Carriagum Bar', amount: 7.55e37 },
      { resource: 'Crystal-Rose Bar', amount: 6.05e37 },
    ],
  },
  {
    index: 20,
    sourceId: 'CandylandVeinResearch',
    vein: 'candyland_vein',
    costs: [
      { resource: 'Enchanted Vein', amount: 3550000000000000000 },
      { resource: 'Jellystone Bar', amount: 5.05e40 },
      { resource: 'Lollipopite Bar', amount: 3.05e40 },
    ],
  },
] as const satisfies readonly VeinResearch[];

/**
 * Research "Vein Spawn Rate 2x": cost per vein, in table order, as Construct states it
 * (User:Painezor/Veins/data has other gem costs).
 */
export const veinSpawnResearch = [
  {
    index: 0,
    sourceId: 'StoneVein2x',
    vein: 'stone_vein',
    costs: [
      { resource: 'Gems', amount: 100 },
      { resource: 'Copper Bar', amount: 7500000 },
      { resource: 'Mithril Bar', amount: 7500000 },
    ],
  },
  {
    index: 1,
    sourceId: 'MagmaVein2x',
    vein: 'magma_vein',
    costs: [
      { resource: 'Gems', amount: 120 },
      { resource: 'Amethyst Bar', amount: 11250000 },
      { resource: 'Topaz Bar', amount: 11250000 },
    ],
  },
  {
    index: 2,
    sourceId: 'VirtualVein2x',
    vein: 'virtual_vein',
    costs: [
      { resource: 'Gems', amount: 140 },
      { resource: 'VR-Tin Bar', amount: 16850000 },
      { resource: 'VR-Amethyst Bar', amount: 16850000 },
    ],
  },
  {
    index: 3,
    sourceId: 'SpaceVein2x',
    vein: 'space_vein',
    costs: [
      { resource: 'Gems', amount: 160 },
      { resource: 'Lunarium Bar', amount: 25250000 },
      { resource: 'Earth-C-137 Bar', amount: 25250000 },
    ],
  },
  {
    index: 4,
    sourceId: 'CloudVein2x',
    vein: 'cloud_vein',
    costs: [
      { resource: 'Gems', amount: 180 },
      { resource: 'Halium Bar', amount: 37950000 },
      { resource: 'Blasphemite Bar', amount: 37950000 },
    ],
  },
  {
    index: 5,
    sourceId: 'AtomicVein2x',
    vein: 'atomic_vein',
    costs: [
      { resource: 'Gems', amount: 200 },
      { resource: 'Enemite Bar', amount: 56850000 },
      { resource: 'Beepboopium Bar', amount: 56850000 },
    ],
  },
  {
    index: 6,
    sourceId: 'DeepseaVein2x',
    vein: 'deepsea_vein',
    costs: [
      { resource: 'Gems', amount: 500 },
      { resource: 'Glacialite Bar', amount: 85250000 },
      { resource: 'Twinklestone Bar', amount: 85250000 },
    ],
  },
  {
    index: 7,
    sourceId: 'BeachVein2x',
    vein: 'beach_vein',
    costs: [
      { resource: 'Gems', amount: 600 },
      { resource: 'Thunderstone Bar', amount: 128500000 },
      { resource: 'Crabrock Bar', amount: 128500000 },
    ],
  },
  {
    index: 8,
    sourceId: 'ValleyVein2x',
    vein: 'valley_vein',
    costs: [
      { resource: 'Gems', amount: 700 },
      { resource: 'Icebloom Bar', amount: 195500000 },
      { resource: 'Pinguinus Bar', amount: 195500000 },
    ],
  },
  {
    index: 9,
    sourceId: 'JungleVein2x',
    vein: 'jungle_vein',
    costs: [
      { resource: 'Gems', amount: 800 },
      { resource: 'Rafflenium Bar', amount: 2900000000 },
      { resource: 'Carnivorian Bar', amount: 2900000000 },
    ],
  },
  {
    index: 10,
    sourceId: 'VolcanoVein2x',
    vein: 'volcano_vein',
    costs: [
      { resource: 'Gems', amount: 900 },
      { resource: 'Cyrogem Bar', amount: 8750000000 },
      { resource: 'Pinnaclite Bar', amount: 8750000000 },
    ],
  },
  {
    index: 11,
    sourceId: 'JurassicVein2x',
    vein: 'jurassic_vein',
    costs: [
      { resource: 'Gems', amount: 1500 },
      { resource: 'Impactium Bar', amount: 25500000000000 },
      { resource: 'Tricerastone Bar', amount: 25500000000000 },
    ],
  },
  {
    index: 12,
    sourceId: 'RomanVein2x',
    vein: 'roman_vein',
    costs: [
      { resource: 'Gems', amount: 1600 },
      { resource: 'Phalanxite Bar', amount: 125500000000000 },
      { resource: 'Guardium Bar', amount: 125500000000000 },
    ],
  },
  {
    index: 13,
    sourceId: 'IndustrialVein2x',
    vein: 'industrial_vein',
    costs: [
      { resource: 'Gems', amount: 1700 },
      { resource: 'Steamstone Bar', amount: 350500000000000 },
      { resource: 'Equinine Bar', amount: 350500000000000 },
    ],
  },
  {
    index: 14,
    sourceId: 'WarfrontVein2x',
    vein: 'warfront_vein',
    costs: [
      { resource: 'Gems', amount: 1800 },
      { resource: 'Manhattite Bar', amount: 25500000000000000 },
      { resource: 'Rationium Bar', amount: 25500000000000000 },
    ],
  },
  {
    index: 15,
    sourceId: 'NeonVein2x',
    vein: 'neon_vein',
    costs: [
      { resource: 'Gems', amount: 1900 },
      { resource: 'Ransomite Bar', amount: 325500000000000000 },
      { resource: 'MVPD-1988 Bar', amount: 325500000000000000 },
    ],
  },
  {
    index: 16,
    sourceId: 'WonderlandVein2x',
    vein: 'wonderland_vein',
    costs: [
      { resource: 'Gems', amount: 100000 },
      { resource: 'Pishalvite Bar', amount: 1.26e29 },
      { resource: 'Teatimium Bar', amount: 1.16e29 },
    ],
  },
  {
    index: 17,
    sourceId: 'PirateVein2x',
    vein: 'pirate_vein',
    costs: [
      { resource: 'Gems', amount: 200000 },
      { resource: 'Mateyum Bar', amount: 4.05e31 },
      { resource: 'Hookite Bar', amount: 4e31 },
    ],
  },
  {
    index: 18,
    sourceId: 'ArabianVein2x',
    vein: 'arabian_vein',
    costs: [
      { resource: 'Gems', amount: 300000 },
      { resource: 'Sinbadium Bar', amount: 9.51e32 },
      { resource: 'Turbanite Bar', amount: 9.01e32 },
    ],
  },
  {
    index: 19,
    sourceId: 'EnchantedVein2x',
    vein: 'enchanted_vein',
    costs: [
      { resource: 'Gems', amount: 400000 },
      { resource: 'Frogstone Bar', amount: 9.5e38 },
      { resource: 'Slipperite Bar', amount: 9e38 },
    ],
  },
  {
    index: 20,
    sourceId: 'CandylandVein2x',
    vein: 'candyland_vein',
    costs: [
      { resource: 'Gems', amount: 500000 },
      { resource: 'Mintium Bar', amount: 9.5e41 },
      { resource: 'Neopolium Bar', amount: 9e41 },
    ],
  },
] as const satisfies readonly VeinResearch[];

/** Monuments: the cost of unlocking Worlds 2–4. */
export const monuments = [
  {
    world: 2,
    costs: [
      { resource: 'Gems', amount: 2000 },
      { resource: 'Stone Vein', amount: 2000 },
      { resource: 'Magma Vein', amount: 2000 },
      { resource: 'Virtual Vein', amount: 2000 },
    ],
  },
  {
    world: 3,
    costs: [
      { resource: 'Gems', amount: 7500 },
      { resource: 'Valley Vein', amount: 750000 },
      { resource: 'Jungle Vein', amount: 750000 },
      { resource: 'Volcano Vein', amount: 750000 },
    ],
  },
  {
    world: 4,
    costs: [
      { resource: 'Gems', amount: 1000000 },
      { resource: 'Industrial Vein', amount: 1000000000000000 },
      { resource: 'Warfront Vein', amount: 1000000000000000 },
      { resource: 'Neon Vein', amount: 1000000000000000 },
    ],
  },
] as const satisfies readonly Monument[];

/** Obelisk level that unlocks Construct. */
export const constructUnlockObelisk = 19 as const satisfies number;
