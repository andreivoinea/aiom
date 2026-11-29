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
| `notation`    | `parseNumber`, `formatNumber`, `Notation`, `SUFFIXES`                     | Game suffixes `k` … `nvdc` (1e60) and scientific. `formatNumber(12475)` → `12.5k`.                                                                      |
| `round`       | `roundHalfUp`                                                             | The game's `floor(x + 0.5)`.                                                                                                                            |
| `cost`        | `CostSpec`, `costTable`, `costAt`, `cumulativeCost`, `maxAffordableLevel` | Upgrade cost series: exponential / linear / formula scaling, per-resource bases, cost / resource / scaling overrides, `startingLevelOffset`, `maxCost`. |
| `piecewise`   | `parsePiecewise`, `piecewiseAt`, `Piecewise`                              | The wiki's `i:v`, `i:a:b`, `i:a:r:o`, `i:` index encoding (card costs and odds).                                                                        |
| `stat`        | `StatEffect`, `StatSource`, `effectAt`, `statTotal`                       | Stat sources (add / multiply / set) and their total: `(base + Σ add) × Π groups (1 + Σ bonus) × Π ungrouped`, first `set` wins.                         |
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
