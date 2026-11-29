import pkg from '../package.json' with { type: 'json' };

export const ENGINE_VERSION = pkg.version;

export * from './core/notation';
export * from './core/round';
export * from './core/cost';
export * from './core/piecewise';
export * from './core/stat';
export * from './core/requirement';

export {
  ExportParseError,
  ExportStats,
  excelSerialToIso,
  MAX_EXPORT_LENGTH,
  parseExport,
  type ParsedExport,
} from './profile/export';
export type { Issue } from './profile/issues';
export {
  applyImport,
  clearManualStat,
  clearStoredValue,
  decodeProfile,
  type EffectiveStat,
  effectiveStats,
  emptyProfile,
  loadProfile,
  type LoadedProfile,
  ManualStatError,
  type Profile,
  ProfileDecodeError,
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
  type StatOrigin,
} from '@aiom/data';
