/**
 * Babel configuration for the DineroQuest Expo application.
 * Stack fixed by 06_ARCHITECTURE.md section 3 (React Native via Expo, Expo Router).
 */
module.exports = function babelConfig(api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'react' }]],
  };
};
