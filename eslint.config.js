import js from '@eslint/js';
import solid from 'eslint-plugin-solid/configs/v2';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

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
  {
    // packages/* run in Node and the browser: no UI framework, no Firebase.
    // DOM globals are blocked by their tsconfig `lib` (no "DOM").
    files: ['packages/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['solid-js', 'solid-js/*', '@solidjs/*'],
              message: 'packages/* must stay framework-independent.',
            },
            {
              group: ['firebase', 'firebase/*', '@firebase/*'],
              message: 'Firebase belongs in apps/web.',
            },
          ],
        },
      ],
    },
  },
);
