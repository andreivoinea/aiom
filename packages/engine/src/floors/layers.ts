import type { MultiplierLayer } from '@aiom/data';

/** Per layer id: its chance in percentage points and, optionally, its multiplier stat value. */
export type LayerStats = Readonly<
  Record<string, { readonly chance: number; readonly multiplier?: number }>
>;

/** The layer's multiplier stat, else its base. Like the base, it must be finite and > 0. */
function multiplierOf(layer: MultiplierLayer, stats: LayerStats): number {
  const multiplier = stats[layer.id]?.multiplier ?? layer.baseMultiplier;
  if (!Number.isFinite(multiplier) || multiplier <= 0) {
    throw new RangeError(`${layer.id} multiplier must be finite and > 0`);
  }
  return multiplier;
}

/**
 * Rejects unknown ids, a duplicate layer, a layer whose `requires` is not in `layers` (e.g. a
 * filtered list) and a `requires` cycle, which no root reaches.
 */
function assertKnown(
  layers: readonly MultiplierLayer[],
  ids: Iterable<string>,
): void {
  const requiresOf = new Map<string, string | undefined>();
  for (const { id, requires } of layers) {
    if (requiresOf.has(id)) throw new RangeError(`duplicate layer ${id}`);
    requiresOf.set(id, requires);
  }
  for (const id of ids) {
    if (!requiresOf.has(id)) throw new RangeError(`unknown layer ${id}`);
  }
  for (const { id, requires } of layers) {
    if (requires !== undefined && !requiresOf.has(requires)) {
      throw new RangeError(`${id} needs layer ${requires}, which is missing`);
    }
    const chain = new Set([id]);
    for (let at = requires; at !== undefined; at = requiresOf.get(at)) {
      if (chain.has(at)) {
        throw new RangeError(`${id} requires a cycle through ${at}`);
      }
      chain.add(at);
    }
  }
}

/**
 * Gain multiplier of a floor (or vein) that rolled the `rolled` layers: the product of their
 * multipliers, e.g. Golden 5× and Rainbow 50× give 250× (Floors "Floor Types"). A layer whose
 * `requires` did not roll cannot have rolled, so that throws.
 */
export function layeredMultiplier(
  layers: readonly MultiplierLayer[],
  rolled: ReadonlySet<string>,
  stats: LayerStats = {},
): number {
  assertKnown(layers, rolled);
  return layers
    .filter((layer) => rolled.has(layer.id))
    .reduce((product, layer) => {
      if (layer.requires !== undefined && !rolled.has(layer.requires)) {
        throw new RangeError(
          `${layer.id} needs ${layer.requires} to have rolled`,
        );
      }
      return product * multiplierOf(layer, stats);
    }, 1);
}

/**
 * Average gain multiplier over many floors (or veins). A layer with chance p and multiplier m,
 * whose dependants average D, averages 1 + p·(m·D − 1); independent layers multiply. Chances
 * are capped at 100%.
 */
export function expectedLayeredMultiplier(
  layers: readonly MultiplierLayer[],
  stats: LayerStats,
): number {
  assertKnown(layers, Object.keys(stats));
  const average = (layer: MultiplierLayer): number => {
    const chance = stats[layer.id]?.chance ?? 0;
    if (!Number.isFinite(chance) || chance < 0) {
      throw new RangeError(`${layer.id} chance must be finite and >= 0`);
    }
    const dependants = layers
      .filter((l) => l.requires === layer.id)
      .reduce((product, l) => product * average(l), 1);
    const p = Math.min(chance / 100, 1);
    return 1 + p * (multiplierOf(layer, stats) * dependants - 1);
  };
  return layers
    .filter((layer) => layer.requires === undefined)
    .reduce((product, layer) => product * average(layer), 1);
}

/**
 * Average multiplier of rolls made in order, each only after the one before it succeeded: a golden
 * Void Portal can become a rainbow one, and that a galactic one (Drones "Void Drone Mechanics").
 */
export function chainedMultiplier(
  rolls: readonly { readonly chance: number; readonly multiplier: number }[],
): number {
  return rolls.reduceRight(
    (next, { chance, multiplier }) =>
      1 + Math.min(chance / 100, 1) * (multiplier * next - 1),
    1,
  );
}
