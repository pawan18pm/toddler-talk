// Runs src/backup/sync.local.test.ts against the local Supabase in Docker.
// Plain Node (no jest-expo), so network calls behave as on a server.
// Usage is in that test file's header.
module.exports = {
  rootDir: '.',
  testEnvironment: 'node',
  transform: { '\\.[jt]sx?$': ['babel-jest', { presets: ['babel-preset-expo'] }] },
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  testMatch: ['**/src/backup/sync.local.test.ts'],
};
