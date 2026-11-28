import js from '@eslint/js';
import solid from 'eslint-plugin-solid/configs/v2';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

const direction = 'Dependency direction is web -> engine -> data.';

// Packages import each other by name (@aiom/*), never by a relative path into another
// package's files, e.g. `../../engine/src/index` or `../../../packages/data/package.json`.
const relativeIntoPackage = {
  regex: String.raw`^(?:\.\./)+(?:(?:apps|packages)/)?[^./][^/]*/(?:src|package\.json)(?:/|$)`,
  message: 'Import other workspace packages by name (@aiom/*).',
};
const importsWeb = { group: ['@aiom/web', '@aiom/web/*'], message: direction };
const importsEngine = {
  group: ['@aiom/engine', '@aiom/engine/*'],
  message: direction,
};

// packages/* run in Node and the browser: no UI framework, no Firebase, never web.
// DOM globals are blocked by their tsconfig `lib` (no "DOM").
const packagePatterns = [
  relativeIntoPackage,
  importsWeb,
  {
    group: ['solid-js', 'solid-js/*', '@solidjs/*'],
    message: 'packages/* must stay framework-independent.',
  },
  {
    group: ['firebase', 'firebase/*', '@firebase/*'],
    message: 'Firebase belongs in apps/web.',
  },
];

const restrictImports = (...patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
});

export default defineConfig(
  globalIgnores([
    '**/dist/',
    '**/coverage/',
    '**/playwright-report/',
    '**/test-results/',
  ]),
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    ...solid,
  },
  // A later block replaces this rule's options, so each block lists all patterns for its files.
  { files: ['apps/**'], rules: restrictImports(relativeIntoPackage) },
  { files: ['packages/**'], rules: restrictImports(...packagePatterns) },
  {
    files: ['packages/data/**'],
    rules: restrictImports(...packagePatterns, importsEngine),
  },
);
