import { skillTreeNodes } from '@aiom/engine';
import { describe, expect, it } from 'vitest';
import manifest from '../../../public/game/manifest.json' with { type: 'json' };
import { gameArt } from '../../icons/gameArt';
import { skillArt } from './skillArt';

const artFiles = new Map<string, string>(Object.entries(gameArt));
const artFile = (id: string) => artFiles.get(skillArt(id));

describe('skillArt', () => {
  it('has shipped game art for every skill, and a Lucide icon for an unknown one', () => {
    const shipped = new Set(manifest.files.map(({ file }) => file));
    expect(skillTreeNodes).toHaveLength(70);
    expect(
      skillTreeNodes.filter(({ id }) => !shipped.has(artFile(id) ?? '')),
    ).toEqual([]);
    expect(skillArt('no_such_skill')).toBe('chevrons-up');
  });

  it('maps skills to their own files (User:Painezor/sandbox2 rev 32024)', () => {
    expect(artFile('lucky_strikes')).toBe('Lucky_Strikes.png');
    expect(artFile('bigger_blasts')).toBe('Bigger_Blasts.png');
    // File names that differ from the skill's name.
    expect(artFile('free_thats_a_great_price')).toBe(
      "Free_That's_a_Great_Price!.png",
    );
    expect(artFile('take_it_back_now_yall')).toBe('Take_It_Back_Now_Yall.png');
    expect(artFile('avada_keda')).toBe('Avada_Keda-.png');
  });
});
