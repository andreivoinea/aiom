import { Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { WikiSource } from '../schema/source';
import { statDefinitions } from './definitions';
import { statKeys } from './keys';
import {
  statMenuSources,
  statMenus,
  statSummaryKeys,
  statTabKeys,
  statTabs,
} from './menus';

const menuOf = (id: string) =>
  statDefinitions.find((stat) => stat.id === id)?.menu;

describe('stat menus', () => {
  it('lists the tabs in the order "Stats" rev 32987 lists them, after the summary', () => {
    expect(statMenus).toEqual([
      'Summary',
      'Pickaxe',
      'Bombs',
      'Drones',
      'Ore',
      'Crafting',
      'Obelisk',
      'Prestige',
      'Lootbugs',
      'Lootfrogs',
      'Chests',
      'Contracts',
      'Veins',
      'Stars',
      'Fishing',
      'Arcanist',
      'Misc',
    ]);
  });

  it('places every key once, and only known keys', () => {
    const known = new Set([
      ...statKeys.map((key) => key.key),
      ...statDefinitions.map((stat) => stat.id),
    ]);
    const placed = [
      ...statSummaryKeys,
      ...statTabs.flatMap((tab) => statTabKeys[tab]),
    ];
    expect(placed.filter((key) => !known.has(key))).toEqual([]);
    expect(new Set(placed).size).toBe(placed.length);
  });

  it("gives each stat its page's tab", () => {
    // Stats/Pickaxe rev 29802, Stats/Obelisk rev 27721 (Bonus Obelisk Fight Length), Stats/Stars
    // rev 30612 (Cosmic Candy Eaten), Stats/Arcanist rev 30619 (Blind Wizard Exchange Chance).
    expect(menuOf('pickaxe_damage')).toBe('Pickaxe');
    expect(menuOf('obelisk_timer_add')).toBe('Obelisk');
    expect(menuOf('candy_eaten')).toBe('Stars');
    expect(menuOf('blind_wizard_chance')).toBe('Arcanist');
    expect(statTabKeys.Pickaxe).toHaveLength(11);
    // Stats/Misc rev 30553: Pet Quest Requirement Reduction, after Pet Level Cap.
    expect(statTabKeys.Misc.slice(4, 6)).toEqual([
      'pet_level_cap',
      'pet_quest_requirement_multi',
    ]);
  });

  it('records its sources, the key matching page included', () => {
    expect(() =>
      Schema.decodeUnknownSync(Schema.Array(WikiSource))(statMenuSources),
    ).not.toThrow();
    expect(statMenuSources.map((source) => source.page)).toContain(
      'User:Painezor/Stats',
    );
  });

  it('puts progress and inputs in the summary and leaves unlisted stats unplaced', () => {
    expect(menuOf('obelisk_level')).toBe('Summary');
    expect(menuOf('artifact_t1_pickaxe_damage')).toBe('Summary');
    // "Stats" rev 32987, Bombs (Unlisted): not on any tab.
    expect(menuOf('bomb_of_plenty_multi')).toBeUndefined();
  });
});
