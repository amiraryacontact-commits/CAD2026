import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'mənbə/**']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      // Prevent non-English characters in code
      'no-irregular-whitespace': 'error',
    },
    plugins: {
      'custom-rules': {
        rules: {
          'no-non-english': {
            create(context) {
              // Regex to detect non-ASCII characters (Cyrillic, Azerbaijani special chars, etc.)
              const nonEnglishRegex = /[^\u0020-\u007E\s]/;

              return {
                Literal(node) {
                  if (typeof node.value === 'string' && nonEnglishRegex.test(node.value)) {
                    context.report({
                      node,
                      message: 'Non-English characters detected in string literal. Please use English only in code.',
                    });
                  }
                },
                Identifier(node) {
                  if (nonEnglishRegex.test(node.name)) {
                    context.report({
                      node,
                      message: 'Non-English characters detected in identifier. Please use English only for variable/function names.',
                    });
                  }
                },
                TemplateElement(node) {
                  if (nonEnglishRegex.test(node.value.raw)) {
                    context.report({
                      node,
                      message: 'Non-English characters detected in template literal. Please use English only.',
                    });
                  }
                },
              };
            },
          },
        },
      },
    },
  },
])
