/**
 * The game's rounding: `floor(x + 0.5)` (Module:Ore, Module:Costs, Module:CostTable).
 * Not `Math.round`, which differs for some doubles just below .5 (e.g. 0.49999999999999994).
 */
export function roundHalfUp(value: number): number {
  return Math.floor(value + 0.5);
}
