/**
 * Jest environment setup.
 *
 * Authority: 11_TEST_STRATEGY.md section 2 — what each automated level proves.
 *
 * Native modules have no implementation under the Jest environment, so the packages
 * that wrap one are replaced with the mock their own maintainers ship. That keeps the
 * substitute honest: it is the behaviour the library documents for tests, not a
 * hand-written approximation that could drift from the real module.
 *
 * NOTHING HERE MOCKS DINEROQUEST CODE. A test that needs a service-layer stub
 * declares it itself, so that reading a test tells you what it replaced.
 */

// KNOWN OUTPUT NOISE, not a failure. Asynchronous provider updates print "The
// current testing environment is not configured to support act(...)" under this
// combination of React 19, jest-expo, and the react-test-renderer copy the preset
// pulls in. Setting IS_REACT_ACT_ENVIRONMENT here does not reach that nested
// reconciler, so no such line is left behind pretending to. The suites pass and exit
// zero; the updates themselves are wrapped by @testing-library's waitFor. The
// provider separately guards against updates after unmount, which is a real concern
// rather than a cosmetic one: see the `mounted` ref in AuthSessionProvider.

// AsyncStorage backs the language preference, the onboarding marker, the
// account-state owner marker, and the Supabase auth client's session storage
// (06_ARCHITECTURE.md section 19 rule 8). This is the mock the package publishes.
jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// expo-network reports observed connectivity (DQ-STATE-105, DQ-STATE-107). The
// default here is "connected", because that is the condition under which the code
// paths being tested are supposed to run; a test that cares about the offline block
// overrides it explicitly.
jest.mock('expo-network', () => ({
  useNetworkState: () => ({ isConnected: true, isInternetReachable: true }),
}));
