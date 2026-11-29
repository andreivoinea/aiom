import { Schema } from 'effect';

/**
 * Set on an effect line whose bonus is also an `itemUpgrades` entry ("X raises item Y's effect"),
 * which owns it (D34 (2)): stat aggregation counts it there and skips this line.
 */
export const itemUpgrade = Schema.optionalKey(Schema.Literal(true));
