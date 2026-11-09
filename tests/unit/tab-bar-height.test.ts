/**
 * The tab bar grows with the learner's text size (`DQ-AI-027`): at the largest Android
 * font scale the fixed default height let the label run into the gesture bar.
 */
// expo-router route modules are plain modules; importing the helper does not render.
jest.mock('expo-router', () => ({ Redirect: () => null, Tabs: Object.assign(() => null, { Screen: () => null }) }));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { tabBarHeight } = require('../../app/(tabs)/_layout') as { tabBarHeight: (fontScale: number, bottom: number) => number };

it('keeps at least the default height at normal text', () => {
  expect(tabBarHeight(1, 0)).toBeGreaterThanOrEqual(49);
});

it('grows with the text size and always adds the bottom inset', () => {
  expect(tabBarHeight(2, 0)).toBeGreaterThan(tabBarHeight(1, 0));
  expect(tabBarHeight(2, 24) - tabBarHeight(2, 0)).toBe(24);
});

it('leaves room for one label line at the largest scale (12 pt x 2.0 x 1.3 line height)', () => {
  expect(tabBarHeight(2, 0)).toBeGreaterThanOrEqual(6 + 24 + 2 + 32 + 6);
});
