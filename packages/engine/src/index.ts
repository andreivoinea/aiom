import pkg from '../package.json' with { type: 'json' };

export const ENGINE_VERSION = pkg.version;

export * from './core/notation';
export * from './core/round';
export * from './core/cost';
export * from './core/piecewise';
export * from './core/stat';
export * from './core/requirement';
export * from './obelisk/base-stats';
export * from './prestige/progression';
export * from './prestige/artifacts';
export * from './contracts/upgrades';
