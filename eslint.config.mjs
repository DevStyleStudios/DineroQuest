import js from '@eslint/js';
import tseslint from 'typescript-eslint';

/**
 * DineroQuest ESLint configuration.
 *
 * The load-bearing rule here is the Supabase client boundary. It is required by
 * 06_ARCHITECTURE.md section 5 rule 2 ("enforced by a lint rule, not by
 * convention") and is a merge-blocking check under 06 section 15 rule 2.
 *
 * 06 section 19.15 prohibits suppressing a lint error to make CI pass.
 */

const SUPABASE_BOUNDARY_MESSAGE =
  'Only src/services/ may import the Supabase client (06_ARCHITECTURE.md section 5 rule 2). ' +
  'Screens, components, and hooks must call a typed service function instead.';

export default tseslint.config(
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      'android/**',
      'ios/**',
      '.expo/**',
      'coverage/**',
      'docs/**',
    ],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  {
    files: ['**/*.{ts,tsx,js,mjs,cjs}'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },

  // Supabase client boundary: everything except src/services/.
  {
    files: ['**/*.{ts,tsx}'],
    ignores: ['src/services/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: '@supabase/supabase-js', message: SUPABASE_BOUNDARY_MESSAGE },
            { name: '@supabase/auth-js', message: SUPABASE_BOUNDARY_MESSAGE },
          ],
          patterns: [
            { group: ['@supabase/*'], message: SUPABASE_BOUNDARY_MESSAGE },
            { group: ['**/lib/supabase', '**/lib/supabase.*'], message: SUPABASE_BOUNDARY_MESSAGE },
          ],
        },
      ],
    },
  },

  // Route files carry routing and layout only (06 section 5 rule 1).
  {
    files: ['app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['@supabase/*'], message: SUPABASE_BOUNDARY_MESSAGE },
            { group: ['**/lib/supabase', '**/lib/supabase.*'], message: SUPABASE_BOUNDARY_MESSAGE },
            {
              group: ['**/services/*', '@/services/*'],
              message:
                'Route files must not call the service layer directly (06_ARCHITECTURE.md section 4 rule 1). Use a feature hook.',
            },
          ],
        },
      ],
    },
  },

  // Node-context tooling files.
  //
  // `jest` is declared because `jest.setup.js` is plain JavaScript, so `no-undef`
  // applies to it (typescript-eslint disables that rule for .ts/.tsx files, which is
  // why the suites under tests/ do not need it). Declaring a global that genuinely
  // exists is not the same as suppressing a rule, which 06_ARCHITECTURE.md section 19
  // rule 15 forbids.
  {
    files: ['*.config.{js,mjs,cjs,ts}', 'jest.setup.js', 'tests/**/*.{ts,tsx}'],
    languageOptions: {
      globals: {
        module: 'writable',
        require: 'readonly',
        process: 'readonly',
        __dirname: 'readonly',
        console: 'readonly',
        jest: 'readonly',
      },
    },
  },

  // Node-run tooling scripts (the E2E runner). These globals exist in Node; declaring
  // them is not suppressing a rule.
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      globals: {
        process: 'readonly',
        console: 'readonly',
        URL: 'readonly',
        fetch: 'readonly',
      },
    },
  },
);
