import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

// A narrower `files` block replaces the rule's options, so each block repeats this pattern.
const PARAGLIDE_MESSAGES = {
  'regex': '(^|/)paraglide/messages(?:\\.js|/.*)?$',
  'message':
    "Import messages with `import * as m from '$lib/features/i18n/messages.ts'`.",
};

// Every file sits in a feature's or a component group's folder, where one `..` stays in the layer.
const DEEP_RELATIVE = {
  'regex': '(^|/)\\.\\./(.*/)?\\.\\.(/|$)',
  'message':
    'Always use aliases over deep relative paths: import through `$lib/`.',
};

export default ts.config(
  js.configs.recommended,
  ...ts.configs.recommended,
  ...svelte.configs['flat/recommended'],
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  {
    files: ['**/*.svelte'],

    languageOptions: {
      parserOptions: {
        parser: ts.parser,
      },
    },
    rules: {
      // TypeScript reports undefined names; typescript-eslint turns this rule off for .ts the same way.
      'no-undef': 'off',
    },
  },
  {
    files: ['**/*.svelte.ts'],
    languageOptions: {
      parser: ts.parser,
    },
  },
  {
    ignores: [
      '.agents/',
      'build/',
      '.svelte-kit/',
      'dist/',
      'node_modules/',
      'tmp/',
      'src/lib/paraglide/',
    ],
  },
  {
    'rules': {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          'args': 'all',
          'argsIgnorePattern': '^_',
          'caughtErrors': 'all',
          'caughtErrorsIgnorePattern': '^_',
          'destructuredArrayIgnorePattern': '^_',
          'ignoreRestSiblings': true,
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          'patterns': [PARAGLIDE_MESSAGES],
        },
      ],
    },
  },
  {
    files: ['src/**/*.ts', 'src/**/*.svelte'],
    ignores: [
      'src/**/*.spec.ts',
      'src/**/*.test.ts',
    ],
    'rules': {
      'no-restricted-syntax': [
        'error',
        {
          'selector':
            'ImportExpression:matches([source.type!="Literal"], [source.value=/\\.(svelte|s?css)$/])',
          'message':
            "Import only a module by its literal path lazily: the reload for a stale chunk can't tell a lazy component's stylesheet from a route's.",
        },
      ],
    },
  },
  {
    files: ['src/lib/features/**'],
    'rules': {
      'no-restricted-imports': [
        'error',
        {
          'patterns': [
            PARAGLIDE_MESSAGES,
            DEEP_RELATIVE,
            {
              'regex': '^\\$lib/sections/',
              'message':
                'Features never import sections: take the markup as a Snippet the route or section fills.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/lib/components/**'],
    'rules': {
      'no-restricted-imports': [
        'error',
        {
          'patterns': [
            PARAGLIDE_MESSAGES,
            DEEP_RELATIVE,
            {
              'regex': '^\\$lib/features/(?!i18n/messages\\.ts$)',
              'message':
                'Components never import features: take the output as a Snippet or as data.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/lib/features/i18n/messages.ts'],
    'rules': {
      'no-restricted-imports': 'off',
    },
  },
  {
    files: ['src/lib/features/navigation/NavigationProvider.svelte'],
    'rules': {
      // page.url is already resolved; resolve() would parse it as a route ID.
      'svelte/no-navigation-without-resolve': ['error', {
        'ignoreReplaceState': true,
      }],
    },
  },
  {
    files: [
      'src/lib/features/comments/commentForms.ts',
      'src/lib/features/view-params/stores/useViewParam.ts',
    ],
    'rules': {
      // A navigation's own URL, or a copy of page.url, is already resolved; resolve() takes a route ID.
      'svelte/no-navigation-without-resolve': ['error', {
        'ignoreGoto': true,
      }],
    },
  },
  {
    files: [
      'src/lib/components/pagination/Pagination.svelte',
      'src/lib/components/pagination/_internal/PaginationStep.svelte',
      'src/lib/features/comments/components/CommentsEmpty.svelte',
    ],
    'rules': {
      // Their hrefs arrive resolved, or copy the page's own URL; resolve() takes a route ID.
      'svelte/no-navigation-without-resolve': ['error', {
        'ignoreLinks': true,
      }],
    },
  },
);
