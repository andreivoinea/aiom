# @aiom/engine

Framework-independent game logic. Runs in Node and the browser.

## Core API (`src/core/`)

Numbers are plain `number` (float64). Schemas are `effect/Schema`; decode data with
`Schema.decodeUnknownSync(CostSpec)(json)`. The schemas are defined in `@aiom/data`
(`src/schema/`) and re-exported here, except cost specs: `@aiom/data` exports `CostSpecShape`,
which checks only the structure, and the engine's `CostSpec` adds the check that every generated
cost is finite and at least 0. Decode cost data with the engine's `CostSpec`, in tests of data
files too; those tests live in `packages/engine`, because `packages/data` must not import the
engine. Both share the TS type `CostSpec`.

| Module        | Exports                                                                   | Purpose                                                                                                                                                 |
| ------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `notation`    | `parseNumber`, `formatNumber`, `Notation`, `SUFFIXES`                     | Game suffixes `k` … `nvdc` (1e60; table in `@aiom/data`) and scientific. `formatNumber(12475)` → `12.5k`.                                               |
| `round`       | `roundHalfUp`                                                             | The game's `floor(x + 0.5)`.                                                                                                                            |
| `cost`        | `CostSpec`, `costTable`, `costAt`, `cumulativeCost`, `maxAffordableLevel` | Upgrade cost series: exponential / linear / formula scaling, per-resource bases, cost / resource / scaling overrides, `startingLevelOffset`, `maxCost`. |
| `piecewise`   | `parsePiecewise`, `piecewiseAt`, `Piecewise`                              | The wiki's `i:v`, `i:a:b`, `i:a:r:o`, `i:` index encoding (card costs and odds).                                                                        |
| `stat`        | `StatEffect`, `StatSource`, `effectAt`, `statTotal`                       | Stat sources (add / multiply / set) and their total: `(base + Σ add) × Π groups (1 + Σ bonus) × Π ungrouped`, first `set` wins.                         |
| `stat-key`    | `resolveStat`, `keyedSource`, `ResolvedStat`                              | Stat labels → `@aiom/data` registry keys: scoped aliases, then global ones, then per-entity families. `keyedSource` files a source by key.              |
| `requirement` | `Requirement`, `requirementMet`                                           | Criteria keyed by menu + id (`=` `!=` `>` `>=` `<` `<=`, `75%` → 75) folded with `AND` / `OR` / `XOR`.                                                  |

### Cost rounding

Every `CostSpec` states its `rounding`, because the wiki uses two rules that give different
numbers at higher levels:

- `floor` / `round`: compound the unrounded value, round only the output (Module:CostTable).
- `raw`: no rounding (CostTable archaeology / time tables).
- `round-each-step`: round after every step and continue from the rounded value (Module:Costs).

Levels in a spec are the levels the wiki shows. A row's cost is the price of buying that level
from the one below. `cumulativeCost(spec, from, to)` sums levels `from + 1 … to`.

### Stat model

`stat` follows the Module:StatSource code (rev 32016), not the work-in-progress model in its
/doc and the Module:Cards / Module:Fishing callers (per-level gain lists, a `post` op). Callers
resolve gain-list tiers into a `StatSource` themselves. Effects also take `times`, the wiki's
`x` operator (`x1` at level 100 → ×100), which resolves to an ungrouped `multiply`. Its level
is a count, so a count of 0 gives ×0; callers omit the effects of things the player does not own.
A negative level or count gives no source.

Data keeps stat labels as the wiki writes them (D30). `resolveStat(label, scope)` maps one to its
key in the `@aiom/data` registry, where `scope` is the data package it comes from: a scoped alias
wins (`Damage` is `archaeology_damage` in `archaeology`, `event_attack_damage` in `events`), and
an alias may carry a `per` suffix or a transform (`inverse`, `minutes`, `negate`, D34). A
per-entity label resolves with its `entity`: `Copper Ore Gain` names it, and a card's bare
`Bomb Recharge Bonus Chance` takes its card's as the third argument
(`resolveStat(label, 'cards', card.entity)`). Aggregate by key: `keyedSource(effect, level, scope)`
gives the source under its key, with the transform applied, skips lines flagged `itemUpgrade`
(D34 (2)) and throws on a per-entity label. Bar Upgrade Cost: Challenges at level 3
and Contracts at level 12 give `statTotal('bar_upgrade_cost_reduction', 1, …)` = 0.85 × 0.40 =
0.34, the example export's value.

## Stats export importer and profile

The game copies its stats as JSON (code `EXPORTSTATS`, or the button at the bottom of the Stats
menu): `{ "version": "v2.2.20", "time": <days since 1899-12-30>, "stats": { ... } }`.

```ts
import { Effect } from 'effect';
import {
  applyImport,
  decodeProfile,
  effectiveStats,
  loadProfile,
  parseExport,
  setManualStat,
} from '@aiom/engine';

const program = Effect.gen(function* () {
  const loaded = yield* decodeProfile(savedJson); // ProfileDecodeError: never save over it
  const parsed = yield* parseExport(pastedText); // ExportParseError: only a broken outer shape
  // Show parsed.version, parsed.exportedAt, parsed.warnings and parsed.unknownKeys first.
  // An export older than the stored one is allowed; the UI asks the user to confirm it:
  const older = loaded.export !== undefined && parsed.time < loaded.export.time;
  let profile = applyImport(loaded.stored, parsed, new Date());
  profile = yield* setManualStat(profile, 'player_level', 250, new Date()); // ManualStatError
  return { older, profile, stats: effectiveStats(loadProfile(profile)) };
});
```

Functions that can fail return an `Effect`; the others are plain functions. None of them needs
services, so `Effect.runSync` / `Effect.runSyncExit` runs them. `@aiom/web` needs `effect` as its
own dependency to do that (it is in our stack).

| export                                   | what it does                                                                                                                                                                               |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `parseExport(text)`                      | Text → `ParsedExport { text, version, time, exportedAt, stats, unknownKeys, warnings }`. Keys are lowercased; a BOM and surrounding whitespace are ignored. Fails only on the outer shape. |
| `excelSerialToIso(serial)`               | Export `time` → ISO timestamp (read as UTC).                                                                                                                                               |
| `emptyProfile(now)`                      | New `Profile`.                                                                                                                                                                             |
| `applyImport(profile, parsed, now)`      | Sets `profile.export.text` to `parsed.text` and `importedAt` to `now`, kept strictly later than the stored export's. Keeps `manual` and other fields of the stored export.                 |
| `setManualStat(profile, id, value, now)` | Sets any known stat that the stored export has no usable value for. Checks kind/min/max. Replaces a quarantined value of the id. Fails with `ManualStatError`.                             |
| `clearManualStat(profile, id, now)`      | Removes a stored manual value (shadowed, invalid, quarantined or unknown ids too).                                                                                                         |
| `decodeProfile(input)`                   | Persisted JSON (Firestore, localStorage) → `LoadedProfile`, with manual values sorted (see below). Fails with `ProfileDecodeError` only on a broken profile shape.                         |
| `loadProfile(profile)`                   | `Profile` → `LoadedProfile { stored, export, issues }`: the stored export parsed with this version, and stored values it cannot use.                                                       |
| `effectiveStats(loaded)`                 | Every known stat by id: `{ source: 'export', value, shadowed? }`, `{ source: 'manual', value }` or `{ source: 'missing' }`.                                                                |
| `statDefinitions`, ...                   | Stat registry from `@aiom/data`, re-exported: `{ id, label, category, kind, min?, max?, source, exportKey?, description? }`.                                                               |

- **Store only `Profile`**:
  `{ schemaVersion: 1, export?: { text, importedAt, activeBuffs? }, manual, quarantinedManual?, updatedAt }`.
  Its own fields hold strings, finite numbers, booleans, lists and maps, so it saves to Firestore or
  JSON as-is and loads back the same (fields from a newer AIOM version are kept unchecked);
  export text over 250,000 characters is rejected so the document stays under Firestore's 1 MiB
  limit. Everything else (`ParsedExport`, `issues`, effective stats) is derived on load with the
  current registry.
- **Nothing usable is dropped.** Unknown export keys and unusable values stay in `export.text`.
  A saved manual value that is a number, boolean or string stays in `manual`, invalid or not
  (`issues`: `manual.<id>`). This version keeps `manual` to those three types, so any other value
  moves to `quarantinedManual` as JSON text (`quarantinedManual.<id>`); it is kept through load,
  edit and save and never used. If `quarantinedManual.<id>` already holds other text, both are
  kept: the new one as the first `<id>~2`, `~3`, ... that no saved value uses, with a
  `manual.<id>` issue. Text that `<id>` or one of its copies already holds is kept once. A saved
  quarantined value that is not a string is kept as its JSON text, with a
  `quarantinedManual.<id>` issue.
  Only a value JSON cannot store exactly (`Infinity`, `NaN`, also inside an array) is dropped,
  with an issue saying so. Unknown manual ids are kept. One bad value never hides the others or
  the export. Fields written by a newer AIOM version are kept through load, edit and save. The
  `Profile` type leaves them out; they stay on the decoded object, so edit it with a spread as
  the functions above do.
- **`manual` values stay numbers, booleans or strings in every version.** This version moves a
  structured value under `manual.<id>`, also one a newer version wrote, to `quarantinedManual`
  on its next save, and the newer version no longer finds it in `manual`. Put structured data in
  a new top-level field: older versions keep those.
- **Effective value**: the stored export's value when it has a usable one, otherwise a valid
  manual value. An export value must be of the stat's kind (e.g. an integer); one outside the
  stat's min/max is still used, with a warning, because the export is the game's own data and
  our bounds come from the wiki. A manual value must pass both (typo guard). A manual value the
  export hides is returned as `shadowed`, so the UI can offer `clearManualStat`.
- Array fields (`pet_array`, `drones_suit_level_array`, ...) are not stats. Read them from
  `loaded.export?.stats`. Their index meanings are documented in
  `packages/data/src/stats/export-stats.ts`.
