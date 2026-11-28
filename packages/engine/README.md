# @aiom/engine

Framework-independent game logic. Runs in Node and the browser.

## Core API (`src/core/`)

Numbers are plain `number` (float64). Schemas are `effect/Schema`; decode data with
`Schema.decodeUnknownSync(CostSpec)(json)`.

| Module     | Exports                                                                   | Purpose                                                                                                                                                 |
| ---------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `notation` | `parseNumber`, `formatNumber`, `Notation`, `SUFFIXES`                     | Game suffixes `k` … `nvdc` (1e60) and scientific. `formatNumber(12475)` → `12.5k`.                                                                      |
| `round`    | `roundHalfUp`                                                             | The game's `floor(x + 0.5)`.                                                                                                                            |
| `cost`     | `CostSpec`, `costTable`, `costAt`, `cumulativeCost`, `maxAffordableLevel` | Upgrade cost series: exponential / linear / formula scaling, per-resource bases, cost / resource / scaling overrides, `startingLevelOffset`, `maxCost`. |

### Cost rounding

Every `CostSpec` states its `rounding`, because the wiki uses two rules that give different
numbers at higher levels:

- `floor` / `round`: compound the unrounded value, round only the output (Module:CostTable).
- `raw`: no rounding (CostTable archaeology / time tables).
- `round-each-step`: round after every step and continue from the rounded value (Module:Costs).

Levels in a spec are the levels the wiki shows. A row's cost is the price of buying that level
from the one below. `cumulativeCost(spec, from, to)` sums levels `from + 1 … to`.
