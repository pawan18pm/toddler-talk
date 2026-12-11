// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // Server functions run on Deno (Supabase), not in the app: Supabase bundles and checks them on deploy.
    ignores: ['dist/*', 'supabase/functions/**/index.ts'],
  },
]);
