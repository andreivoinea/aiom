# @aiom/engine

Framework-independent game logic. No Solid, DOM or Firebase.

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
| `applyImport(profile, parsed, now)`      | Sets `profile.export.text` to `parsed.text` and `importedAt` to `now`. Keeps `manual` and other fields of the stored export.                                                               |
| `setManualStat(profile, id, value, now)` | Sets any known stat that the stored export has no usable value for. Checks kind/min/max. Replaces a quarantined value of the id. Fails with `ManualStatError`.                             |
| `clearManualStat(profile, id, now)`      | Removes a stored manual value (shadowed, invalid, quarantined or unknown ids too).                                                                                                         |
| `decodeProfile(input)`                   | Persisted JSON (Firestore, localStorage) → `LoadedProfile`, with manual values sorted (see below). Fails with `ProfileDecodeError` only on a broken profile shape.                         |
| `loadProfile(profile)`                   | `Profile` → `LoadedProfile { stored, export, issues }`: the stored export parsed with this version, and stored values it cannot use.                                                       |
| `effectiveStats(loaded)`                 | Every known stat by id: `{ source: 'export', value, shadowed? }`, `{ source: 'manual', value }` or `{ source: 'missing' }`.                                                                |
| `statDefinitions`, ...                   | Stat registry from `@aiom/data`, re-exported: `{ id, label, category, kind, min?, max?, source, exportKey?, description? }`.                                                               |

- **Store only `Profile`**:
  `{ schemaVersion: 1, export?: { text, importedAt }, manual, quarantinedManual?, updatedAt }`.
  Its own fields hold strings, finite numbers, booleans and maps, so it saves to Firestore or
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
