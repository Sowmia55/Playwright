module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint', 'playwright'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:playwright/recommended',
  ],
  env: {
    node: true,
    es2022: true,
  },
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  ignorePatterns: ['node_modules/', 'playwright-report/', 'test-results/'],
  overrides: [
    {
      files: ['tests/**/*.{js,ts}', 'pages/**/*.js'],
      rules: {
        '@typescript-eslint/no-unused-vars': [
          'warn',
          { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
        ],
        '@typescript-eslint/no-var-requires': 'off',
        'no-undef': 'off',
        'playwright/expect-expect': 'warn',
        'playwright/no-focused-test': 'warn',
        'playwright/no-skipped-test': 'warn',
        'playwright/no-page-pause': 'warn',
        'playwright/prefer-locator': 'warn',
        'playwright/valid-title': 'off',
      },
    },
  ],
};
