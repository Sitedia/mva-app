// Root ESLint configuration for the monorepo:
// Enforces Google TypeScript Style (gts), recommended eslint-plugin-unicorn rules,
// and Next.js / TypeScript rules specified in docs/standards/typescript and docs/standards/nextjs.

import gts from 'gts';
import unicorn from 'eslint-plugin-unicorn';

export default [
  {
    ignores: [
      '**/node_modules/**',
      '**/.next/**',
      '**/dist/**',
      '**/build/**',
      '**/.nx/**',
      '**/next-env.d.ts',
      '**/reports/**',
      '**/test-results/**',
      '**/coverage/**',
    ],
  },
  ...gts,
  unicorn.configs['recommended'],
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx', '**/*.mjs', '**/*.cjs'],
    rules: {
      // TS-21: null is allowed for missing values and JSON compatibility.
      'unicorn/no-null': 'off',

      // TS-22: whole words, with framework-mandated identifiers allowed.
      'unicorn/name-replacements': [
        'error',
        {
          checkFilenames: true,
          allowList: {
            props: true,
            params: true,
            searchParams: true,
            env: true,
            ProcessEnv: true,
            TypographyPropsVariantOverrides: true,
            ref: true,
            req: true,
            res: true,
          },
        },
      ],

      // TS-25: fail fast, keep main execution path flat.
      'no-else-return': ['error', { allowElseIf: false }],
      'max-depth': ['error', 2],

      // TS-30: kebab-case for filenames.
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],

      // TSDoc comments keep their asterisks and their one-line form (AGENTS.md: a file starts with a short TSDoc).
      'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
      'unicorn/single-line-block-comment-style': 'off',

      // An operation exports its input schema next to its imports, where a junior reader looks for it (CODE-01).
      'unicorn/prefer-export-from': 'off',

      // The names of the operations are the names of the domain, such as get-article (standards profile, TS-20).
      'unicorn/no-non-function-verb-prefix': 'off',

      // A client of an external service is created once, on its first call (CODE-03).
      'unicorn/no-top-level-assignment-in-function': 'off',

      // The iterator helpers aren't in the ES2023 library of TypeScript that the projects target.
      'unicorn/prefer-iterator-to-array': 'off',

      // A last optional parameter, with a plain default, stays a parameter (golden rule 2: plain functions).
      'unicorn/prefer-options-parameter': 'off',

      // Prettier handles number literal formatting.
      'unicorn/number-literal-case': 'off',
      'unicorn/numeric-separators-style': [
        'error',
        { hexadecimal: { onlyIfContainsSeparator: true } },
      ],
    },
  },
  {
    // The TypeScript plugin of gts applies to TypeScript files only. Each file is typed by the nearest
    // tsconfig.json of its project, instead of the root one that gts names.
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parserOptions: { project: null, projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      // Prevent unused variables except rest siblings.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { ignoreRestSiblings: true, argsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', '**/*.spec.tsx'],
    rules: {
      'unicorn/prefer-https': 'off',
    },
  },
];
