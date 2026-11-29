import { Schema } from 'effect';
import { expect, it } from 'vitest';
import { WikiSource, wikiSource } from './source';

const decode = Schema.decodeUnknownSync(WikiSource);

it('builds a permalink to the cited revision', () => {
  expect(decode(wikiSource('Archaeology', 32882, '2.2.23'))).toEqual({
    page: 'Archaeology',
    revid: 32882,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=32882',
    fetched: '2026-11-28',
    gameVersion: '2.2.23',
  });
});

it('rejects a permalink to another revision', () => {
  const source = {
    ...wikiSource('Archaeology', 32882, null),
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=30870',
  };
  expect(() => decode(source)).toThrow(/oldid=32882/);
});

it('rejects a game version or fetch date in another format', () => {
  const source = wikiSource('Archaeology', 32882, '2.2.23');
  expect(() => decode({ ...source, gameVersion: '2.2' })).toThrow();
  expect(() => decode({ ...source, gameVersion: '' })).toThrow();
  expect(() => decode({ ...source, fetched: '28.11.2026' })).toThrow();
});
