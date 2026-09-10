import type { ExpoConfig } from 'expo/config';

/**
 * DineroQuest Expo application configuration.
 *
 * Authority:
 *  - Identifiers and environments: 12_RELEASE_AND_OPERATIONS.md section 1.
 *  - Environment separation and public variables: 06_ARCHITECTURE.md section 13.
 *  - Slice 01 boundary: DQ-DEC-006.
 *
 * NOTE ON VERIFICATION: the bundle identifier, Android package, slug, and scheme
 * below are recorded in 12_RELEASE_AND_OPERATIONS.md as INTENDED. No Apple,
 * Google, or Expo/EAS account registration has been verified (OWNER_ACTIONS
 * OA-002). Their presence here does not prove any identifier is registered.
 *
 * NOT CONFIGURED IN STEP 1, deliberately: EAS build profiles, update channels,
 * store credentials, analytics, and crash reporting. Those are release concerns
 * outside the Slice 01 boundary.
 */

const APP_ENV = process.env.EXPO_PUBLIC_APP_ENV ?? 'development';
const IS_PRODUCTION = APP_ENV === 'production';

// 06 section 13.6: environment identity must be visible in non-production builds.
const nameForEnv = IS_PRODUCTION ? 'DineroQuest' : `DineroQuest (${APP_ENV})`;

const config: ExpoConfig = {
  name: nameForEnv,
  slug: 'dineroquest',
  scheme: 'dineroquest',
  version: '0.0.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: 'com.hectoralexisdavila.dineroquest',
    supportsTablet: false,
  },
  android: {
    package: 'com.hectoralexisdavila.dineroquest',
  },
  plugins: ['expo-router', 'expo-status-bar'],
  experiments: {
    typedRoutes: true,
  },
};

export default config;
