/** The game's number abbreviations: Options/Notation (no `{{Version}}` tag, D9). */
export const notationSources = [
  {
    page: 'Options/Notation',
    revid: 22722,
    permalink: 'https://shminer.miraheze.org/w/index.php?oldid=22722',
    fetched: '2026-11-28',
    gameVersion: null,
  },
] as const;

/** Suffixes in order; suffix `i` stands for 1e(3·(i+1)). k = 1e3 … nvdc = 1e60. */
export const notationSuffixes = [
  'k',
  'm',
  'b',
  't',
  'q',
  'qi',
  'sx',
  'sp',
  'oc',
  'no',
  'dc',
  'udc',
  'ddc',
  'tdc',
  'qadc',
  'qidc',
  'sxdc',
  'spdc',
  'ocdc',
  'nvdc',
] as const;
