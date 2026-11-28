# @aiom/engine

Framework-independent game logic. No Solid, DOM or Firebase.

## Stats export importer and profile

The game copies its stats as JSON (code `EXPORTSTATS`, or the button at the bottom of the Stats
menu): `{ "version": "v2.2.20", "time": <days since 1899-12-30>, "stats": { ... } }`.

```ts
import { Effect } from 'effect';
import {
  applyImport,
  emptyProfile,
  parseExport,
  setManualStat,
} from '@aiom/engine';

const program = Effect.gen(function* () {
  const data = yield* parseExport(pastedText); // ExportParseError on bad input
  let profile = applyImport(emptyProfile(new Date()), data, new Date());
  profile = yield* setManualStat(profile, 'player_level', 250, new Date()); // ManualStatError
  return profile;
});
```

| export                                      | what it does                                                                                                                                                                     |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `parseExport(text)`                         | JSON text → `ExportData`. Keys are lowercased. Known keys are typed and optional; unknown keys are kept. Fails with `ExportParseError { message, issues: [{ path, message }] }`. |
| `unknownExportKeys(data)`                   | Keys this version does not know (`stats.<key>`): the import warnings.                                                                                                            |
| `emptyProfile(now)`                         | New `Profile`.                                                                                                                                                                   |
| `applyImport(profile, data, now)`           | Sets `profile.export` (`importedAt`, `gameVersion`, `exportedAt`, `data`, `unknownKeys`). Replaces the previous import, keeps `manual`.                                          |
| `setManualStat(profile, id, value, now)`    | Sets a `source: 'manual'` stat. Fails with `ManualStatError` for unknown ids, export stats, wrong kind or out-of-range values.                                                   |
| `decodeProfile(input)`                      | Validates persisted data (Firestore, localStorage). Fails with `ProfileDecodeError`.                                                                                             |
| `statDefinitions`, `manualStatDefinitions`  | Stat registry: `{ id, label, category, kind, min?, max?, source, exportKey?, description? }`.                                                                                    |
| `ExportData`, `Profile`, `ManualValue`, ... | Effect schemas; the same names are the TypeScript types.                                                                                                                         |

- `Profile` is plain JSON (`schemaVersion: 1`). Store it as-is.
- Export stat ids equal their export key, so `profile.export?.data.stats.pickaxe_damage` and
  `statDefinitions` share ids. Manual stats live in `profile.manual[id]`.
- Array fields (`pet_array`, `drones_suit_level_array`, ...) and their index meanings are
  documented in `packages/data/src/stats/export-stats.ts`.
