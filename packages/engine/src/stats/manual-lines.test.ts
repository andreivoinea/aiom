import { manualStatDefinitions } from '@aiom/data';
import { Effect, Schema } from 'effect';
import { describe, expect, it } from 'vitest';
import { ExportStats, parseExport } from '../profile/export';
import ownerExport from '../profile/fixtures/owner-v2.2.52.json' with { type: 'json' };
import { artifactLines } from './artifact-lines';
import { skinLines } from './skin-lines';
import { storeLines } from './store-lines';

const owner = Effect.runSync(parseExport(JSON.stringify(ownerExport))).stats;
const readers = [storeLines, skinLines, artifactLines];
const linesOf = (stats: ExportStats) => readers.flatMap((read) => read(stats));
/** The owner's export with every manual stat entered: flags on, numbers at their max or 1. */
const entered = Schema.decodeUnknownSync(ExportStats)({
  ...owner,
  ...Object.fromEntries(
    manualStatDefinitions.map((d) => [
      d.id,
      d.kind === 'boolean' ? true : (d.max ?? 1),
    ]),
  ),
});
const isExportRead = (source: string) => source.startsWith('gem_upgrade_');

describe('manual inputs of the Store, Skins and Prestige readers', () => {
  it('tags no source whose input the player has not entered, nor one read from the export', () => {
    const lines = linesOf(owner);
    expect(lines.filter((line) => line.manual !== undefined)).toEqual([]);
    const gem = lines.filter((line) => isExportRead(line.source));
    expect(gem.length).toBeGreaterThan(0);
    expect(gem.every((line) => line.level !== undefined)).toBe(true);
    expect(
      linesOf(entered).filter(
        (line) => isExportRead(line.source) && line.manual !== undefined,
      ),
    ).toEqual([]);
  });

  it('tags every entered source with a manual stat that exists', () => {
    const ids = new Set(manualStatDefinitions.map((d) => d.id));
    for (const line of linesOf(entered)) {
      if (isExportRead(line.source)) continue;
      expect([line.source, ids.has(line.manual ?? '')]).toEqual([
        line.source,
        true,
      ]);
    }
  });

  it('reads every Store manual stat and every artifact level', () => {
    const read = new Set(linesOf(entered).map((line) => line.manual));
    const inputs = manualStatDefinitions.filter(
      (d) => d.category === 'Store' || d.id.startsWith('artifact_'),
    );
    expect(inputs.filter((d) => !read.has(d.id)).map((d) => d.id)).toEqual([]);
  });
});
