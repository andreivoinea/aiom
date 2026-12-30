import pkg from '../package.json' with { type: 'json' };

export const ENGINE_VERSION = pkg.version;

export * from './core/notation';
export * from './core/round';
export * from './core/cost';
export * from './core/piecewise';
export * from './core/stat';
export * from './core/stat-key';
export * from './core/requirement';
export * from './core/wiki-line';

export {
  ExportParseError,
  ExportStats,
  excelSerialToIso,
  MAX_EXPORT_LENGTH,
  parseExport,
  type ParsedExport,
} from './profile/export';
export type { Issue } from './profile/issues';
export { type EditableArray, editCap, editKey } from './profile/edits';
export {
  type ArrayView,
  arrayViews,
  type EntryGroup,
  type EntryView,
} from './profile/views';
export {
  applyImport,
  checkActiveBuffs,
  clearEdit,
  clearManualStat,
  clearStoredValue,
  decodeProfile,
  type EffectiveStat,
  EditError,
  effectiveStats,
  emptyProfile,
  isNewerProfile,
  isNewerProfileData,
  loadProfile,
  type LoadedProfile,
  ManualStatError,
  type Profile,
  ProfileDecodeError,
  setEdit,
  setManualStat,
  StatValue,
  type StoredExport,
  type StoredStatField,
} from './profile/profile';
// Re-exported so the web app reads the registry next to the profile API.
export {
  exportStatDefinitions,
  manualStatDefinitions,
  statCategories,
  statDefinitions,
  type StatCategory,
  type StatDefinition,
  type StatKind,
  statKeys,
  type StatMenu,
  statMenus,
  type StatOrigin,
  statSummaryKeys,
  type StatTab,
  statTabKeys,
  statTabs,
} from '@aiom/data';

export * from './ores';
export * from './floors';
export * from './bombs';
export * from './upgrades';
export * from './obelisk/base-stats';
export * from './prestige/progression';
export * from './prestige/artifacts';
export * from './workshop/upgrades';
export * from './contracts/upgrades';
export * from './construct/statues';

// WP-D systems
export * from './drones/drones';
export * from './lootbugs/lootbugs';
export * from './lootbugs/advisor';
export * from './lootbugs/advisor-inputs';
export * from './items/items';
export * from './events/events';
export * from './store/store';
export * from './archaeology/archaeology';
export * from './arcanist/arcanist';
export * from './fishing/fishing';
export * from './stargazing/stargazing';
export * from './stargazing/star-gain';
export * from './stargazing/star-gain-inputs';
export * from './stargazing/star-gain-settings';

export * from './cards';

export * from './pets';

export * from './skill-tree';

export * from './stats';

export * from './buffs/buffs';
