/**
 * Jest configuration for DineroQuest.
 *
 * Test levels and what each proves are defined by 11_TEST_STRATEGY.md section 2.
 * This configuration covers the automated levels only: Unit, Integration, and
 * component tests. Database and RLS suites run against Postgres and arrive with
 * the migrations they cover (Step 2). Device, Two-account, Accessibility,
 * Localization, Content review, and Privacy review require a named human and
 * physical hardware; no configuration here can produce that evidence.
 */
module.exports = {
  preset: 'jest-expo',
  roots: ['<rootDir>/tests', '<rootDir>/src'],
  setupFiles: ['<rootDir>/jest.setup.js'],
  testMatch: ['**/*.test.ts', '**/*.test.tsx'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  clearMocks: true,
  cacheDirectory: '<rootDir>/.jest-cache',
};
