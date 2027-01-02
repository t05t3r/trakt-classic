import { defineConfig } from 'oxlint';

// An override replaces the rule's options, so each one repeats this pattern.
const PARAGLIDE_MESSAGES = {
  regex: '(^|/)paraglide/messages(?:\\.js|/.*)?$',
  message: "Import messages with `import * as m from '#lib/features/i18n/messages.ts'`.",
};

// Its code brings Zod 3 along, which our own client and schemas keep out of the bundle.
const SDK_CODE = {
  regex: '^@trakt/api$',
  allowTypeImports: true,
  message: 'Import only types from the SDK: `import type { … } from`.',
};

// Every file sits in a feature's or a component group's folder, where one `..` stays in the layer.
const DEEP_RELATIVE = {
  regex: '(^|/)\\.\\./(.*/)?\\.\\.(/|$)',
  message: 'Always use aliases over deep relative paths: import through `#lib/`.',
};

export default defineConfig({
  plugins: ['typescript'],
  jsPlugins: ['./tools/oxlint/lazyImports.ts'],
  categories: { correctness: 'error' },
  options: { reportUnusedDisableDirectives: 'error' },
  env: { builtin: true, browser: true, node: true },
  ignorePatterns: ['.agents/', 'build/', 'dist/', 'tmp/', 'src/lib/paraglide/'],
  rules: {
    'no-array-constructor': 'error',
    'no-case-declarations': 'error',
    'no-empty': 'error',
    'no-fallthrough': 'error',
    'no-prototype-builtins': 'error',
    'no-regex-spaces': 'error',
    'no-restricted-imports': [
      'error',
      {
        patterns: [PARAGLIDE_MESSAGES, SDK_CODE],
      },
    ],
    'no-unexpected-multiline': 'error',
    'no-unused-vars': [
      'error',
      {
        args: 'all',
        argsIgnorePattern: '^_',
        caughtErrors: 'all',
        caughtErrorsIgnorePattern: '^_',
        destructuredArrayIgnorePattern: '^_',
        ignoreRestSiblings: true,
      },
    ],
    'no-useless-assignment': 'error',
    'no-var': 'error',
    'prefer-const': 'error',
    'prefer-rest-params': 'error',
    'prefer-spread': 'error',
    'preserve-caught-error': 'error',
    'typescript/ban-ts-comment': 'error',
    'typescript/no-empty-object-type': 'error',
    'typescript/no-explicit-any': 'error',
    'typescript/no-namespace': 'error',
    'typescript/no-require-imports': 'error',
    'typescript/no-unnecessary-type-constraint': 'error',
    'typescript/no-unsafe-function-type': 'error',
  },
  overrides: [
    {
      files: ['**/*.{js,cjs}'],
      rules: { 'no-undef': 'error' },
    },
    {
      files: ['src/**/*.{ts,svelte}'],
      excludeFiles: ['src/**/*.{spec,test}.ts'],
      rules: { 'lazy-imports/literal-module': 'error' },
    },
    {
      files: ['src/lib/features/**'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              PARAGLIDE_MESSAGES,
              SDK_CODE,
              DEEP_RELATIVE,
              {
                regex: '^#lib/sections/',
                message:
                  'Features never import sections: take the markup as a Snippet the route or section fills.',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['src/lib/components/**'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              PARAGLIDE_MESSAGES,
              SDK_CODE,
              DEEP_RELATIVE,
              {
                group: ['#lib/features/**', '!#lib/features/i18n/messages.ts'],
                message:
                  'Components never import features: take the output as a Snippet or as data.',
              },
            ],
          },
        ],
      },
    },
    {
      files: ['src/lib/features/i18n/messages.ts'],
      rules: { 'no-restricted-imports': 'off' },
    },
  ],
});
