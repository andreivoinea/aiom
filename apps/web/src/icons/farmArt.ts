import { type GameArtName, isGameArt } from './gameArt';

const art = (name: string): GameArtName | undefined =>
  isGameArt(name) ? name : undefined;

// Game art of what a floor gives, and of the drones, by id in `@aiom/data`; undefined for an id
// without.
export const oreArt = (id: string) => art(`game:ore-${id}`);
export const barArt = (id: string) => art(`game:bar-${id}`);
export const veinArt = (id: string) => art(`game:vein-${id}`);
export const droneArt = (id: string) => art(`game:drone-${id}`);
