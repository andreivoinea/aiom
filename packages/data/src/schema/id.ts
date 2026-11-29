import { Schema } from 'effect';

/** Stable lowercase snake_case id of a game entity, e.g. `vr_error` for `VR-ERROR`. */
export const EntityId = Schema.String.check(
  Schema.isPattern(/^[a-z0-9]+(?:_[a-z0-9]+)*$/),
);
export type EntityId = typeof EntityId.Type;
