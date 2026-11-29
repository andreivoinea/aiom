import pkg from '../package.json' with { type: 'json' };

export const ENGINE_VERSION = pkg.version;

export {
  ExportParseError,
  ExportStats,
  excelSerialToIso,
  parseExport,
  type ParsedExport,
} from './profile/export';
export type { Issue } from './profile/issues';
export {
  applyImport,
  clearManualStat,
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
  type StatSource,
} from '@aiom/data';
