import pkg from '../package.json' with { type: 'json' };

export const ENGINE_VERSION = pkg.version;

export {
  ExportData,
  ExportParseError,
  ExportStats,
  parseExport,
  unknownExportKeys,
} from './profile/export';
export type { Issue } from './profile/issues';
export {
  applyImport,
  decodeProfile,
  emptyProfile,
  ManualStatError,
  ManualValue,
  Profile,
  ProfileDecodeError,
  setManualStat,
} from './profile/profile';
// Re-exported so the web app reads the registry next to the profile API.
export {
  manualStatDefinitions,
  statCategories,
  statDefinitions,
  type StatCategory,
  type StatDefinition,
  type StatKind,
  type StatSource,
} from '@aiom/data';
