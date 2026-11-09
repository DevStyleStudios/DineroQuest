/**
 * Slice 01 end-to-end runner for the Android emulator (Maestro).
 *
 * Authority: `11_TEST_STRATEGY.md` section 2.1 ("Simulator and emulator runs are
 * useful for development and prove nothing for the record") and section 3.1 (the
 * evidence record); `06_ARCHITECTURE.md` section 5 (`tests/e2e/`). The tool choice is
 * a PROPOSED decision pending owner approval (`DECISION_LOG.md`, `DQ-DEC-008`).
 *
 * What it does, in order:
 *   1. Preflight: an emulator is attached and booted, Expo Go is installed, Metro
 *      answers on its port (`E2E_METRO_PORT`, default 8081), the local Supabase API
 *      answers, and the API, the database container, and the gateway container all
 *      belong to ONE stack (beta, `DQ-DEC-023` item 8: a run pointed at the beta stack
 *      must never clean or pause the owner's QA stack). Nothing is started or installed
 *      here; a missing prerequisite is reported and the run stops.
 *   2. For each device condition (language, largest text, dark mode, reduced motion,
 *      and one combination), applies the condition over `adb`, runs the flows in
 *      `tests/e2e/maestro/flows/`, optionally runs the accessibility tour with a view
 *      hierarchy check after every step, and restores the device settings.
 *   3. Cross-checks the database for the uncertain-outcome, two-account, and re-ask
 *      flows. One write: before flow 11 it sets the scratch account B's energy to 0
 *      with the next unit due in three minutes (`DQ-DEC-015` test plan); it never
 *      touches any other account.
 *   4. Deletes every scratch account (`e2e%@example.test`) and asserts that the
 *      number of other accounts — the owner's — did not change. `supabase db reset`
 *      is never used.
 *   5. Writes `e2e-evidence/<run>/manifest.json` and `report.md` (git-ignored, with
 *      the screenshots), and with `--report <path>` a copy of the report to commit.
 *
 * Nothing leaves the machine: Maestro's analytics and update check are disabled
 * through its environment variables, and only local services are contacted.
 *
 * Usage:
 *   node scripts/e2e/android.mjs                      baseline Spanish, core flows
 *   node scripts/e2e/android.mjs --matrix             every condition, with the tour
 *   node scripts/e2e/android.mjs --conditions dark,largest-text --flows 02,04
 *   node scripts/e2e/android.mjs --matrix --report docs/supporting/E2E_ANDROID_EMULATOR_REPORT.md
 *
 * Against the isolated beta stack (beta worktree; never the owner's QA stack):
 *   E2E_DB_CONTAINER=supabase_db_dineroquest-beta E2E_GATEWAY_CONTAINER=supabase_kong_dineroquest-beta
 *   E2E_METRO_PORT=8082, and `.env` pointing at the beta API (port 55321) with the beta anon key.
 */

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const MAESTRO_DIR = join(ROOT, 'tests', 'e2e', 'maestro');
const LESSON_ID = 'budgeting-101';
const SCRATCH_PATTERN = 'e2e%@example.test';
const LARGEST_FONT_SCALE = '2.0';
const MIN_TARGET_DP = 48;

// ---------------------------------------------------------------------------
// Tools
// ---------------------------------------------------------------------------

function firstExisting(candidates) {
  return candidates.find((candidate) => candidate && existsSync(candidate)) ?? null;
}

const LOCALAPPDATA = process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local');
const ANDROID_HOME =
  firstExisting([process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, join(LOCALAPPDATA, 'Android', 'Sdk')]) ?? '';
const ADB = firstExisting([join(ANDROID_HOME, 'platform-tools', 'adb.exe'), join(ANDROID_HOME, 'platform-tools', 'adb')]) ?? 'adb';
const JAVA_HOME =
  firstExisting([process.env.JAVA_HOME, 'C:\\Program Files\\Android\\Android Studio\\jbr']) ?? process.env.JAVA_HOME ?? '';
// Maestro is started through Java directly rather than through its .bat wrapper, so
// arguments never pass through cmd.exe quoting. The launch line is the wrapper's own.
const MAESTRO_HOME =
  firstExisting([process.env.MAESTRO_HOME, join(homedir(), '.maestro', 'maestro')]) ?? join(homedir(), '.maestro', 'maestro');
const JAVA = firstExisting([join(JAVA_HOME, 'bin', 'java.exe'), join(JAVA_HOME, 'bin', 'java')]) ?? 'java';
// Maestro copies the installed app's APK (Expo Go, about 200 MB) into Java's temp
// directory on each launch and never deletes it; with the system temp directory that
// filled the C: drive (`DQ-AI-014`). Its temp directory is therefore this git-ignored
// folder beside the evidence, emptied after every Maestro run.
const MAESTRO_TMP = join(ROOT, 'e2e-evidence', '.maestro-tmp');
mkdirSync(MAESTRO_TMP, { recursive: true });
function maestroCommand(maestroArgs) {
  return [
    JAVA,
    ['--enable-native-access=ALL-UNNAMED', `-Djava.io.tmpdir=${MAESTRO_TMP}`, '-classpath', join(MAESTRO_HOME, 'lib', '*'), 'maestro.cli.AppKt', ...maestroArgs],
  ];
}
function clearMaestroTmp() {
  rmSync(MAESTRO_TMP, { recursive: true, force: true });
  mkdirSync(MAESTRO_TMP, { recursive: true });
}
const DOCKER =
  firstExisting([
    process.env.DOCKER_BIN,
    join(LOCALAPPDATA, 'Programs', 'DockerDesktop', 'resources', 'bin', 'docker.exe'),
    'C:\\Program Files\\Docker\\Docker\\resources\\bin\\docker.exe',
  ]) ?? 'docker';
const DB_CONTAINER = process.env.E2E_DB_CONTAINER ?? 'supabase_db_dineroquest';
const GATEWAY_CONTAINER = process.env.E2E_GATEWAY_CONTAINER ?? 'supabase_kong_dineroquest';

const MAESTRO_ENV = {
  ...process.env,
  JAVA_HOME,
  PATH: [join(JAVA_HOME, 'bin'), join(ANDROID_HOME, 'platform-tools'), process.env.PATH].join(
    process.platform === 'win32' ? ';' : ':',
  ),
  MAESTRO_CLI_NO_ANALYTICS: '1',
  MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED: 'true',
  MAESTRO_DISABLE_UPDATE_CHECK: 'true',
};

function adb(...args) {
  return execFileSync(ADB, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function sql(query) {
  return execFileSync(DOCKER, ['exec', DB_CONTAINER, 'psql', '-U', 'postgres', '-tA', '-F', '|', '-c', query], {
    encoding: 'utf8',
  }).trim();
}

function sqlLiteral(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

// ---------------------------------------------------------------------------
// Arguments and configuration
// ---------------------------------------------------------------------------

const args = process.argv.slice(2);
function option(name) {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : undefined;
}
const MATRIX = args.includes('--matrix');
const TOUR = MATRIX || args.includes('--tour');
const REPORT_PATH = option('report');

function readDotEnv() {
  const path = join(ROOT, '.env');
  if (!existsSync(path)) return {};
  return Object.fromEntries(
    readFileSync(path, 'utf8')
      .split(/\r?\n/)
      .filter((line) => /^[A-Z0-9_]+=/.test(line))
      .map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1).trim()]),
  );
}
const DOT_ENV = readDotEnv();
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? DOT_ENV.EXPO_PUBLIC_SUPABASE_URL ?? '';
// Metro is reached through `adb reverse` on 127.0.0.1, not over the network. Airplane
// mode (flow 7) then cuts only the app's real network — the Supabase API on the LAN
// address in `.env`, the same one the iPhone uses — while Expo Go keeps its link to
// Metro and never raises its "Cannot connect to Expo CLI" overlay. `.env` is not
// changed. `E2E_APP_URL` overrides the project URL.
const METRO_PORT = Number(process.env.E2E_METRO_PORT ?? 8081);
const APP_URL = process.env.E2E_APP_URL ?? `exp://127.0.0.1:${METRO_PORT}`;

const CONDITIONS = {
  'baseline-es': { lang: 'es', label: 'Baseline, Spanish' },
  'baseline-en': { lang: 'en', label: 'Baseline, English' },
  'largest-text': { lang: 'es', fontScale: LARGEST_FONT_SCALE, label: `Largest text (font_scale ${LARGEST_FONT_SCALE}), Spanish` },
  dark: { lang: 'es', dark: true, label: 'Dark mode, Spanish' },
  'reduced-motion': { lang: 'es', reducedMotion: true, label: 'Reduced motion (animation scales 0), Spanish' },
  'dark-largest-es': {
    lang: 'es',
    dark: true,
    fontScale: LARGEST_FONT_SCALE,
    label: `Dark mode + largest text (${LARGEST_FONT_SCALE}), Spanish`,
  },
};

// Flows 10 and 11 follow flow 9 because flow 9 checks that account B has not completed.
// Flow 12 (beta account surfaces) runs last: it renames account A and signs it out.
const FULL_FLOWS = ['01', '02', '04', '03', '05', '06', '07', '08', '09', '10', '11', '12'];
const CORE_FLOWS = ['02', '04', '05', '06', '07', '10', '11', '12'];

const selectedConditions = (option('conditions') ?? (MATRIX ? Object.keys(CONDITIONS).join(',') : 'baseline-es')).split(',');
const flowFilter = option('flows')?.split(',') ?? null;

function flowsFor(condition) {
  const base = condition.startsWith('baseline') ? FULL_FLOWS : CORE_FLOWS;
  return flowFilter === null ? base : base.filter((flow) => flowFilter.includes(flow));
}

// ---------------------------------------------------------------------------
// Copy: flows assert against the app's own strings, escaped for Maestro's regex
// ---------------------------------------------------------------------------

const { resolveCopy, copyBundles, fillCopy } = await import(pathToImport(join(ROOT, 'src', 'i18n', 'copy.ts')));

function pathToImport(path) {
  return `file:///${path.replace(/\\/g, '/')}`;
}

function regexEscape(text) {
  return text.replace(/[\\^$.|?*+()[\]{}]/g, '\\$&');
}

/**
 * Copy strings go to Maestro as `MAESTRO_T_*` environment variables, which Maestro
 * exposes to flows by name. The process environment carries Unicode intact on
 * Windows, where a command-line argument would pass through the ANSI code page.
 */
function copyEnv(lang) {
  const keys = {
    T_BOUNDARY: 'scr003.boundary',
    T_REQUIRED: 'validation.required',
    T_INVALID_EMAIL: 'validation.invalidEmail',
    T_PASSWORD_SHORT: 'validation.passwordTooShort',
    T_FIRST_TIME: 'state.040.firstTime',
    T_STATUS_RECOMMENDED: 'scr009.status.recommended',
    T_STATUS_COMPLETED: 'scr009.status.completed',
    T_NO_SELECTION: 'state.043.noSelection',
    T_CORRECT: 'scr012.correct',
    T_INCORRECT: 'scr012.incorrect',
    T_RULE: 'scr010.rule',
    T_REASKED: 'scr011.reasked',
    // Polish Pass 03 (`DQ-DEC-021` D3): the revealed option's spoken name.
    T_OPTION_CORRECT: 'a11y.optionCorrect',
    // Polish Pass 01 (`COPY_DECK.md` v1.1): visible energy and review copy.
    T_OUT_TITLE: 'energy.emptyTitle',
    T_REFILLED: 'energy.refilledMessage',
    T_REVIEW_TITLE: 'review.title',
    T_REVIEW_TAG: 'review.tag',
    T_COMPLETE_TITLE: 'scr014.title',
    T_EXIT_TITLE: 'scr013.title',
    T_OFFLINE_LESSON: 'state.108.offlineLesson',
    // Beta WP4 (`DQ-DEC-024`): account surfaces, flow 12.
    T_XP_NOTE: 'profile.xpNote',
    T_SETTINGS_TITLE: 'settings.title',
  };
  const env = Object.fromEntries(Object.entries(keys).map(([name, key]) => [`MAESTRO_${name}`, regexEscape(resolveCopy(lang, key))]));
  const other = lang === 'es' ? 'en' : 'es';
  env.MAESTRO_T_SETTINGS_TITLE_OTHER = regexEscape(resolveCopy(other, 'settings.title'));
  // One completed lesson: 10 XP (`DQ-DEC-023`), as the spoken phrase on Learn and Profile.
  // The question counter, exactly ("Pregunta 2 de 3"). A bare ".*2.*3.*" also matched the
  // status-bar clock ("2:53 PM"), which Maestro reads too (DQ-AI-027).
  for (const n of [1, 2, 3]) {
    env[`MAESTRO_T_QUESTION_${n}`] = regexEscape(fillCopy(resolveCopy(lang, 'scr011.progress'), { current: n, total: 3 }));
  }
  env.MAESTRO_T_XP_HAVE_10 = regexEscape(fillCopy(resolveCopy(lang, 'profile.xpTotalA11y'), { xp: 10 }));
  // Polish Pass 01: the correct-answer heading rotates through the approved praise
  // lines (`praiseCopyKey`), so a correct result matches any of them.
  const praise = ['scr012.correct', 'praise.2', 'praise.3', 'praise.4', 'praise.5', 'praise.reviewed'];
  env.MAESTRO_T_PRAISE = `(${praise.map((key) => regexEscape(resolveCopy(lang, key))).join('|')})`;
  return env;
}

// ---------------------------------------------------------------------------
// Device conditions
// ---------------------------------------------------------------------------

function readDeviceSettings() {
  return {
    fontScale: adb('shell', 'settings', 'get', 'system', 'font_scale'),
    night: adb('shell', 'cmd', 'uimode', 'night'),
    animator: adb('shell', 'settings', 'get', 'global', 'animator_duration_scale'),
    transition: adb('shell', 'settings', 'get', 'global', 'transition_animation_scale'),
    window: adb('shell', 'settings', 'get', 'global', 'window_animation_scale'),
  };
}

function setAnimationScales(value) {
  for (const key of ['animator_duration_scale', 'transition_animation_scale', 'window_animation_scale']) {
    adb('shell', 'settings', 'put', 'global', key, value);
  }
}

function applyCondition(condition) {
  adb('shell', 'settings', 'put', 'system', 'font_scale', condition.fontScale ?? '1.0');
  adb('shell', 'cmd', 'uimode', 'night', condition.dark ? 'yes' : 'no');
  setAnimationScales(condition.reducedMotion ? '0' : '1');
}

function restoreDeviceSettings(saved) {
  const valueOr = (value, fallback) => (value === 'null' || value === '' ? fallback : value);
  adb('shell', 'settings', 'put', 'system', 'font_scale', valueOr(saved.fontScale, '1.0'));
  adb('shell', 'cmd', 'uimode', 'night', /yes/.test(saved.night) ? 'yes' : /auto/.test(saved.night) ? 'auto' : 'no');
  adb('shell', 'settings', 'put', 'global', 'animator_duration_scale', valueOr(saved.animator, '1'));
  adb('shell', 'settings', 'put', 'global', 'transition_animation_scale', valueOr(saved.transition, '1'));
  adb('shell', 'settings', 'put', 'global', 'window_animation_scale', valueOr(saved.window, '1'));
  // Airplane mode is set by the offline flow; never leave the emulator offline.
  spawnSync(ADB, ['shell', 'cmd', 'connectivity', 'airplane-mode', 'disable']);
}

// ---------------------------------------------------------------------------
// Maestro
// ---------------------------------------------------------------------------

/**
 * Maestro's own connection to the adb server occasionally fails before a flow starts
 * (a socket error while it installs its on-device driver). That is tooling, not the
 * app, so such a run is repeated once and the repeat is recorded. An app failure is
 * never retried.
 */
const INFRASTRUCTURE_FAILURE = /AdbServerDadb|java\.net\.ConnectException|Connection refused|installMaestroServerApp/;

function runMaestro(flowFile, env, outputDir) {
  // Every flow starts online: a flow that failed while in airplane mode must not
  // take the next one down with it (Expo Go needs Metro to open the project).
  spawnSync(ADB, ['shell', 'cmd', 'connectivity', 'airplane-mode', 'disable']);
  const first = runMaestroOnce(flowFile, env, outputDir);
  if (first.passed || !(INFRASTRUCTURE_FAILURE.test(first.log) || clearStateTimedOut(outputDir))) return strip(first);
  spawnSync(ADB, ['wait-for-device']);
  const second = runMaestroOnce(flowFile, env, join(outputDir, 'retry'));
  return { ...strip(second), retriedAfterInfrastructureError: true };
}

/**
 * Maestro's driver connection can time out on `clearState`, the first step of every
 * fresh launch, before the app is opened. Maestro reports that only in the run's
 * `commands.json` ("Connection timed out: connect"), not on the console, so it is read
 * from there. Nothing in the app has run at that point, so repeating the flow is safe.
 */
function clearStateTimedOut(outputDir) {
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name === 'commands.json') files.push(path);
    }
  };
  walk(outputDir);
  return files.some((file) => {
    try {
      return JSON.parse(readFileSync(file, 'utf8')).some(
        (step) =>
          step.command?.clearStateCommand !== undefined &&
          step.metadata?.status === 'FAILED' &&
          /Connection timed out/.test(step.metadata?.error?.message ?? ''),
      );
    } catch {
      return false;
    }
  });
}

function strip(result) {
  const { log: _log, ...rest } = result;
  return rest;
}

function runMaestroOnce(flowFile, env, outputDir) {
  mkdirSync(outputDir, { recursive: true });
  clearMaestroTmp();
  const processEnv = { ...MAESTRO_ENV };
  const envArgs = [];
  for (const [key, value] of Object.entries(env)) {
    if (key.startsWith('MAESTRO_')) processEnv[key] = value;
    else envArgs.push('-e', `${key}=${value}`);
  }
  const started = Date.now();
  const [command, commandArgs] = maestroCommand([
    'test',
    flowFile,
    '--test-output-dir',
    outputDir,
    '--format',
    'junit',
    '--output',
    join(outputDir, 'report.xml'),
    ...envArgs,
  ]);
  const result = spawnSync(command, commandArgs, {
    cwd: MAESTRO_DIR,
    env: processEnv,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  clearMaestroTmp();
  const log = `${result.stdout ?? ''}${result.stderr ?? ''}`;
  writeFileSync(join(outputDir, 'maestro-output.txt'), log);
  // Maestro's summary line is "[Failed] <name> (<duration>) (<reason>)".
  const failedLine = log.split(/\r?\n/).find((line) => line.startsWith('[Failed]'));
  const failure =
    failedLine?.replace(/^\[Failed\] .*? \((?:\d+m )?\d+s\) \(/, '').replace(/\)\s*$/, '') ??
    log.match(/Assertion is false: .*/)?.[0] ??
    (log.match(INFRASTRUCTURE_FAILURE) ? 'Maestro could not reach the adb server' : null);
  return {
    passed: result.status === 0,
    seconds: Math.round((Date.now() - started) / 1000),
    failure: result.status === 0 ? null : failure,
    log,
  };
}

function screenshotsUnder(dir) {
  if (!existsSync(dir)) return [];
  const found = [];
  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.png')) found.push(relative(ROOT, full).replace(/\\/g, '/'));
    }
  };
  walk(dir);
  return found;
}

// ---------------------------------------------------------------------------
// Accessibility checks on a view-hierarchy dump
// ---------------------------------------------------------------------------

const ENGLISH_ONLY = new Set(
  Object.keys(copyBundles.en)
    .filter((key) => copyBundles.en[key] !== copyBundles.es[key])
    .map((key) => copyBundles.en[key])
    .filter((text) => text !== 'English'),
);

/**
 * `uiautomator dump` is occasionally killed on the emulator (exit 137), and the adb
 * daemon occasionally stops answering; both aborted whole matrix runs on 2026-10-01
 * (`DQ-AI-016`/`017`). That is tooling, not the app, so the dump is tried three times,
 * restarting the adb server between tries. A screen whose dump still fails throws as
 * before.
 */
function adbRecover() {
  spawnSync(ADB, ['start-server']);
  spawnSync(ADB, ['wait-for-device']);
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 3000);
}

/** A screen capture (raw, or PNG with `-p`), retried like `dumpHierarchy` if the adb daemon drops. */
function screencap(...flags) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      return execFileSync(ADB, ['exec-out', 'screencap', ...flags], { maxBuffer: 64 * 1024 * 1024 });
    } catch (error) {
      lastError = error;
      adbRecover();
    }
  }
  throw lastError;
}

function dumpHierarchy() {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      // A plain `uiautomator dump` path argument; the Git-Bash path rewrite does not
      // apply because arguments are passed without a shell.
      adb('shell', 'uiautomator', 'dump', '/sdcard/dq-e2e-ui.xml');
      return adb('shell', 'cat', '/sdcard/dq-e2e-ui.xml');
    } catch (error) {
      lastError = error;
      adbRecover();
    }
  }
  throw lastError;
}

function parseNodes(xml) {
  const nodes = [];
  for (const match of xml.matchAll(/<node ([^>]*?)\/?>/g)) {
    const attributes = Object.fromEntries([...match[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], decodeXml(m[2])]));
    const bounds = attributes.bounds?.match(/\[(\d+),(\d+)\]\[(\d+),(\d+)\]/);
    if (!bounds) continue;
    const [x1, y1, x2, y2] = bounds.slice(1).map(Number);
    nodes.push({ ...attributes, x1, y1, x2, y2 });
  }
  return nodes;
}

function decodeXml(text) {
  return text.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

function describe(node) {
  return node['resource-id'] || node['content-desc'] || node.text || node.class;
}

function checkScreen(screenName, xml, { density, width, height, lang }) {
  const dp = (px) => px / (density / 160);
  const nodes = parseNodes(xml).filter((node) => node.package === 'host.exp.exponent');
  // Expo Go's own floating tools button is Expo Go chrome, not DineroQuest.
  const appNodes = nodes.filter((node) => node['content-desc'] !== 'Tools' && !/^host\.exp\.exponent:id\//.test(node['resource-id'] ?? ''));
  const clickable = appNodes.filter((node) => node.clickable === 'true' && node.enabled !== 'false');
  const issues = { targets: [], labels: [], language: [], clipping: [] };

  // uiautomator reports the VISIBLE bounds of an element. One partly scrolled under
  // the fixed header or footer (or off screen) looks short without being small, so
  // its size is not judged. Its full size is judged on the screens where it is fully
  // visible.
  // At the largest text sizes the header and footer scroll with the content
  // (`screen-chrome-inline`); then only the screen edges bound the viewport.
  const chromeInline = appNodes.some((node) => node['resource-id'] === 'screen-chrome-inline');
  const edge = (id, side) => (chromeInline ? undefined : appNodes.find((node) => node['resource-id'] === id)?.[side]);
  // The app's own measured region (`screen-available-region`) excludes the status bar,
  // the navigation bar, and the keyboard; the fixed header and footer narrow it further.
  // The measured edges are the header's and footer's CONTENT; their own padding
  // (`Screen`: header 12 dp below, footer 16 dp above, plus a hairline) also covers
  // the scroll region, so it is added back, converted to pixels.
  const region = appNodes.find((node) => node['resource-id'] === 'screen-available-region');
  const px = (dpValue) => Math.round(dpValue * (density / 160));
  const headerBottom = edge('screen-header-content', 'y2');
  const footerTop = edge('screen-footer-content', 'y1');
  const viewportTop = Math.max(region?.y1 ?? 0, headerBottom === undefined ? 0 : headerBottom + px(12) + 1);
  const viewportBottom = Math.min(region?.y2 ?? height, footerTop === undefined ? height : footerTop - px(16) - 1);
  const inFixedChrome = (node) =>
    (edge('screen-footer-content', 'y1') !== undefined && node.y1 >= viewportBottom - 2) ||
    (edge('screen-header-content', 'y2') !== undefined && node.y2 <= viewportTop + 2);
  const clippedByViewport = (node) =>
    !inFixedChrome(node) && (node.y1 <= viewportTop + 2 || node.y2 >= viewportBottom - 2);

  for (const node of clickable) {
    const w = dp(node.x2 - node.x1);
    const h = dp(node.y2 - node.y1);
    const onScreen = node.y1 > 0 && node.y2 < height && node.x1 >= 0 && node.x2 <= width;
    if (onScreen && !clippedByViewport(node) && (w < MIN_TARGET_DP || h < MIN_TARGET_DP)) {
      issues.targets.push(`${describe(node)}: ${w.toFixed(0)}×${h.toFixed(0)} dp`);
    }
    const ownLabel = (node['content-desc'] || node.text || '').trim();
    if (ownLabel.length === 0 && node.class !== 'android.widget.EditText') {
      issues.labels.push(`${describe(node)}: no accessible label`);
    }
  }
  if (lang === 'es') {
    for (const node of appNodes) {
      for (const value of [node.text, node['content-desc']]) {
        if (value && ENGLISH_ONLY.has(value)) issues.language.push(`${describe(node)}: English text "${value}" in Spanish mode`);
      }
    }
  }
  for (const node of appNodes.filter((n) => (n.text ?? '').length > 0)) {
    if (node.x2 > width + 1 || node.x1 < -1) issues.clipping.push(`${describe(node)}: text extends past the screen edge`);
    // Text scrolled wholly out of view is reported with collapsed or inverted bounds;
    // only a zero-height text inside the visible region is a suspect.
    const insideViewport = node.y1 > viewportTop + 2 && node.y1 < viewportBottom - 2;
    if (node.y2 - node.y1 <= 1 && node.y2 >= node.y1 && insideViewport) {
      issues.clipping.push(`${describe(node)}: text has no height`);
    }
  }
  // Non-colour meaning on result surfaces (DQ-STATE-191): a heading and a glyph.
  const texts = nodes.map((node) => node.text ?? '');
  const nonColour = {
    'feedback-incorrect': () => texts.includes(resolveCopy(lang, 'scr012.incorrect')) && texts.includes('✗'),
    // Polish Pass 01: the correct heading rotates through the approved praise lines.
    'feedback-correct': () =>
      ['scr012.correct', 'praise.2', 'praise.3', 'praise.4', 'praise.5', 'praise.reviewed'].some((key) =>
        texts.includes(resolveCopy(lang, key)),
      ) && texts.includes('✓'),
    // DQ-STATE-198: a re-asked question says so in words, not only by its position.
    reasked: () =>
      nodes.some((node) => `${node.text ?? ''} ${node['content-desc'] ?? ''}`.includes(resolveCopy(lang, 'scr011.reasked'))),
    // Polish Pass 01: the check is drawn by the feedback mark (resource-id complete-mark), not a text glyph.
    complete: () =>
      texts.includes(resolveCopy(lang, 'scr014.title')) &&
      (texts.includes('✓') || nodes.some((node) => node['resource-id'] === 'complete-mark')),
  };
  const key = Object.keys(nonColour).find((name) => screenName.replace(/^\d+-/, '') === name);
  const nonColourOk = key === undefined ? null : nonColour[key]();
  // Polish Pass 02 (`DQ-DEC-019` (4)): where the energy chip is drawn, for the
  // same-place check across the path, the lesson start, and the question.
  const chipNode = appNodes.find((node) => /^(path|lesson-start|question)-energy$/.test(node['resource-id'] ?? ''));
  const chip = chipNode === undefined ? null : { x1: chipNode.x1, x2: chipNode.x2, y1: chipNode.y1, y2: chipNode.y2 };
  return { screen: screenName, clickable: clickable.length, issues, nonColourOk, chip, chromeInline };
}

// ---------------------------------------------------------------------------
// Rendered colours (DQ-DEC-009, DQ-DEC-014): the tokens reach the screen at their values
// ---------------------------------------------------------------------------

const { palettes } = await import(pathToImport(join(ROOT, 'src', 'theme', 'tokens.ts')));

/**
 * Values that are no longer any token in that appearance, so must be drawn nowhere.
 * Light: `#1E8F67` was the primary green until `DQ-DEC-009` and the success green
 * until `DQ-DEC-014`; `#EAB308` was the uncertain border until `DQ-DEC-009`. The old
 * boundaries (`#E5E0D8` light, `#48453E` dark) are not retired: since `DQ-DEC-014`
 * they are `color.border.divider`, so they are expected.
 */
const RETIRED = { light: ['#1E8F67', '#EAB308'], dark: [] };

/**
 * A drawn border or fill is a straight run of one colour; anti-aliased text and edges
 * blend the page with a darker colour and can land, pixel by pixel, on any value in
 * between — including a replaced token. Only horizontal runs at least this long count.
 * On the emulator (density 420) a 1 dp border's edges run hundreds of pixels, while
 * blend pixels matching a token were found only as single pixels.
 */
const MIN_RUN_PX = 16;

/**
 * Counts the pixels of the current screen, in horizontal runs of at least
 * `MIN_RUN_PX`, that match each colour within one step per channel. `screencap`
 * without `-p` writes a small header and then RGBA_8888 rows; the header's length
 * differs across Android versions, so it is taken from the buffer size.
 */
function colourCensus(colours) {
  const buffer = screencap();
  const width = buffer.readUInt32LE(0);
  const height = buffer.readUInt32LE(4);
  const offset = buffer.length - width * height * 4;
  const targets = Object.entries(colours).map(([name, hex]) => [name, [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))]);
  const counts = Object.fromEntries(targets.map(([name]) => [name, 0]));
  for (const [name, [r, g, b]] of targets) {
    for (let y = 0; y < height; y += 1) {
      let run = 0;
      for (let x = 0; x <= width; x += 1) {
        const i = offset + (y * width + x) * 4;
        const match = x < width && Math.abs(buffer[i] - r) <= 1 && Math.abs(buffer[i + 1] - g) <= 1 && Math.abs(buffer[i + 2] - b) <= 1;
        if (match) {
          run += 1;
        } else {
          if (run >= MIN_RUN_PX) counts[name] += run;
          run = 0;
        }
      }
    }
  }
  return counts;
}

/** The tokens a tour screen can draw, and every retired value, for one appearance. */
function tokenCensus(scheme) {
  const p = palettes[scheme];
  const colours = {
    actionPrimary: p.actionPrimary,
    borderDefault: p.borderDefault,
    borderDivider: p.borderDivider,
    actionSecondary: p.actionSecondary,
  };
  for (const hex of RETIRED[scheme]) colours[`retired ${hex}`] = hex;
  return colourCensus(colours);
}

function retiredPixels(colours) {
  return Object.entries(colours).filter(([name, count]) => name.startsWith('retired ') && count > 0);
}

/**
 * Across a tour: the primary, the control boundary, and the divider are each drawn on
 * some screen, and no retired value is drawn on any screen.
 */
/**
 * Polish Pass 02 (`DQ-DEC-019` (4)): the energy chip is in the same place on the path,
 * the lesson start, and the question — the same right edge and the same vertical centre,
 * within 2 px. Not compared where the chrome joined the scroll content at the largest
 * text sizes (`DQ-DEC-010`), where the top bar scrolls by design.
 */
function chipPlacement(tour) {
  const names = ['07-path', '08-lesson-start', '09-question'];
  const steps = names.map((name) => tour.find((step) => step.reached && step.screen === name));
  const missing = names.filter((name, i) => steps[i] === undefined || steps[i].chip === null);
  if (missing.length > 0) return { passed: false, detail: `chip not found on ${missing.join(', ')}` };
  const inline = steps.filter((step) => step.chromeInline).map((step) => step.screen);
  const where = steps.map((step) => `${step.screen}: right ${step.chip.x2}, centre ${(step.chip.y1 + step.chip.y2) / 2}`).join('; ');
  if (inline.length > 0) return { passed: true, detail: `not compared: chrome inline on ${inline.join(', ')} (${where})` };
  const [ref] = steps;
  const centre = (c) => (c.y1 + c.y2) / 2;
  const off = steps.filter((step) => Math.abs(step.chip.x2 - ref.chip.x2) > 2 || Math.abs(centre(step.chip) - centre(ref.chip)) > 2);
  return { passed: off.length === 0, detail: where };
}

function checkTourColours(tour, scheme) {
  const p = palettes[scheme];
  const reached = tour.filter((step) => step.reached && step.colours);
  const problems = [];
  for (const [token, label] of [
    ['actionPrimary', 'primary fill'],
    ['borderDefault', 'control boundary'],
    ['borderDivider', 'divider'],
  ]) {
    if (!reached.some((step) => step.colours[token] > 0)) problems.push(`no screen drew the ${label} ${p[token]}`);
  }
  for (const step of reached) {
    for (const [name, count] of retiredPixels(step.colours)) problems.push(`${step.screen}: ${count} px of the ${name} value`);
  }
  return problems;
}

function runTour(conditionName, condition, runDir, accounts) {
  const tourFiles = readdirSync(join(MAESTRO_DIR, 'tour')).filter((f) => f.endsWith('.yaml')).sort();
  const density = Number(adb('shell', 'wm', 'density').match(/(\d+)\s*$/)?.[1] ?? '420');
  const [width, height] = (adb('shell', 'wm', 'size').match(/(\d+)x(\d+)/) ?? [0, '1080', '2400']).slice(1).map(Number);
  const env = {
    APP_URL,
    LANG: condition.lang,
    NAME: 'E2E Tour',
    EMAIL: accounts.tour,
    PASSWORD: accounts.password,
    ...copyEnv(condition.lang),
  };
  const results = [];
  for (const file of tourFiles) {
    const name = file.replace(/\.yaml$/, '');
    const outputDir = join(runDir, conditionName, 'tour', name);
    const run = runMaestro(join('tour', file), env, outputDir);
    if (!run.passed) {
      results.push({ screen: name, reached: false, failure: run.failure });
      break;
    }
    const xml = dumpHierarchy();
    writeFileSync(join(outputDir, 'hierarchy.xml'), xml);
    const shot = join(outputDir, `${name}.png`);
    writeFileSync(shot, screencap('-p'));
    const colours = tokenCensus(condition.dark ? 'dark' : 'light');
    results.push({ ...checkScreen(name, xml, { density, width, height, lang: condition.lang }), reached: true, colours, screenshot: relative(ROOT, shot).replace(/\\/g, '/') });
  }
  return results;
}

// ---------------------------------------------------------------------------
// Database cross-checks (read-only), and scratch cleanup
// ---------------------------------------------------------------------------

function duplicateAnswers(email) {
  return Number(
    // DQ-DEC-015: a question may be answered more than once, once per round.
    sql(`select count(*) from (select a.attempt_id, a.question_id, a.round from public.attempt_answers a
      join public.lesson_attempts t on t.id = a.attempt_id join auth.users u on u.id = t.user_id
      where u.email = ${sqlLiteral(email)} group by 1, 2, 3 having count(*) > 1) d`),
  );
}

function answersFor(email) {
  return Number(
    sql(`select count(*) from public.attempt_answers a join public.lesson_attempts t on t.id = a.attempt_id
      join auth.users u on u.id = t.user_id where u.email = ${sqlLiteral(email)}`),
  );
}

function attemptsFor(email) {
  return Number(
    sql(`select count(*) from public.lesson_attempts t join auth.users u on u.id = t.user_id
      where u.email = ${sqlLiteral(email)} and t.lesson_id = ${sqlLiteral(LESSON_ID)}`),
  );
}

/** The one write: a scratch account out of energy, next unit due in three minutes. */
function emptyEnergy(email) {
  if (!email.startsWith('e2e+') || !email.endsWith('@example.test')) throw new Error('emptyEnergy: scratch accounts only');
  sql(`insert into public.learner_energy (user_id, balance, computed_at)
    select u.id, 0, now() - interval '27 minutes' from auth.users u where u.email = ${sqlLiteral(email)}
    on conflict (user_id) do update set balance = 0, computed_at = excluded.computed_at`);
  return sql(`select e.balance from public.learner_energy e join auth.users u on u.id = e.user_id where u.email = ${sqlLiteral(email)}`);
}

function completionFor(email) {
  return sql(`select coalesce(bool_or(p.is_completed), false) from public.lesson_progress p
    join auth.users u on u.id = p.user_id where u.email = ${sqlLiteral(email)} and p.lesson_id = ${sqlLiteral(LESSON_ID)}`) === 't';
}

function rowsOwnedBy(email) {
  return sql(`select (select count(*) from public.lesson_attempts t join auth.users u on u.id = t.user_id where u.email = ${sqlLiteral(email)})
    || '/' || (select count(*) from public.lesson_progress p join auth.users u on u.id = p.user_id where u.email = ${sqlLiteral(email)})`);
}

function accountFacts(email) {
  const [name, language, xp, awarded] = sql(`select p.display_name, p.language, p.xp,
      coalesce((select sum(t.xp_awarded) from public.lesson_attempts t where t.user_id = p.id), 0)
    from public.profiles p join auth.users u on u.id = p.id where u.email = ${sqlLiteral(email)}`).split('|');
  return { name, language, xp: Number(xp), awarded: Number(awarded) };
}

function otherAccountCount() {
  return Number(sql(`select count(*) from auth.users where email not like ${sqlLiteral(SCRATCH_PATTERN)}`));
}

function deleteScratchAccounts() {
  // Cascades to profiles, consent, attempts, answers, and progress
  // (every learner table references profiles, which references auth.users, ON DELETE CASCADE).
  return Number(sql(`with d as (delete from auth.users where email like ${sqlLiteral(SCRATCH_PATTERN)} returning 1) select count(*) from d`));
}

// ---------------------------------------------------------------------------
// Preflight
// ---------------------------------------------------------------------------

async function preflight() {
  const problems = [];
  let device = null;
  try {
    const devices = adb('devices').split(/\r?\n/).slice(1).filter((line) => /\tdevice$/.test(line));
    if (devices.length === 0) problems.push('No Android device or emulator is attached (adb devices).');
    else if (adb('shell', 'getprop', 'sys.boot_completed') !== '1') problems.push('The emulator has not finished booting.');
    else {
      device = {
        serial: devices[0].split('\t')[0],
        model: adb('shell', 'getprop', 'ro.product.model'),
        avd: adb('shell', 'getprop', 'ro.boot.qemu.avd_name') || adb('emu', 'avd', 'name').split(/\r?\n/)[0],
        release: adb('shell', 'getprop', 'ro.build.version.release'),
        sdk: adb('shell', 'getprop', 'ro.build.version.sdk'),
        density: adb('shell', 'wm', 'density'),
        expoGo: adb('shell', 'dumpsys', 'package', 'host.exp.exponent').match(/versionName=(\S+)/)?.[1] ?? null,
      };
      if (device.expoGo === null) {
        // An emulator started without saving its snapshot comes back without the
        // Expo Go it had. Reinstall it from the APK the Expo CLI already cached.
        const cacheDir = join(homedir(), '.expo', 'android-apk-cache');
        const apk = existsSync(cacheDir) ? readdirSync(cacheDir).filter((f) => /^Expo-Go-.*\.apk$/.test(f)).sort().pop() : undefined;
        if (apk !== undefined) {
          adb('install', '-r', join(cacheDir, apk));
          device.expoGo = adb('shell', 'dumpsys', 'package', 'host.exp.exponent').match(/versionName=(\S+)/)?.[1] ?? null;
          device.expoGoInstalledByRunner = apk;
        }
      }
      if (device.expoGo === null) problems.push('Expo Go is not installed on the emulator (start Metro and press "a" once).');
      if (!process.env.E2E_APP_URL) adb('reverse', `tcp:${METRO_PORT}`, `tcp:${METRO_PORT}`);
    }
  } catch (error) {
    problems.push(`adb failed: ${error.message}`);
  }
  try {
    const status = await (await fetch(`http://localhost:${METRO_PORT}/status`)).text();
    if (!/running/.test(status)) problems.push(`Metro did not report "packager-status:running" on :${METRO_PORT}.`);
  } catch {
    problems.push(`Metro is not running on :${METRO_PORT} (npx expo start --port ${METRO_PORT}).`);
  }
  // One stack only. The runner deletes scratch accounts in DB_CONTAINER and flow 8 pauses
  // GATEWAY_CONTAINER, while the app talks to SUPABASE_URL: if these name different stacks,
  // a run would clean or pause a stack the app is not using (the owner's QA stack).
  try {
    const dbProject = DB_CONTAINER.replace(/^supabase_db_/, '');
    const gatewayProject = GATEWAY_CONTAINER.replace(/^supabase_kong_/, '');
    if (dbProject !== gatewayProject) {
      problems.push(`E2E_DB_CONTAINER (${DB_CONTAINER}) and E2E_GATEWAY_CONTAINER (${GATEWAY_CONTAINER}) are different stacks.`);
    }
    const apiPort = new URL(SUPABASE_URL).port;
    const published = execFileSync(DOCKER, ['port', GATEWAY_CONTAINER, '8000/tcp'], { encoding: 'utf8' });
    const gatewayPorts = [...published.matchAll(/:(\d+)\s*$/gm)].map((match) => match[1]);
    if (!gatewayPorts.includes(apiPort)) {
      problems.push(
        `EXPO_PUBLIC_SUPABASE_URL uses port ${apiPort || '(none)'}, but ${GATEWAY_CONTAINER} publishes ${gatewayPorts.join(', ') || 'nothing'}: the app and the runner would use different stacks.`,
      );
    }
  } catch (error) {
    problems.push(`Could not confirm the API and containers are one stack: ${error.message}`);
  }
  try {
    const health = await fetch(`${SUPABASE_URL}/auth/v1/health`);
    if (!health.ok) problems.push(`Supabase auth health returned ${health.status}.`);
  } catch {
    problems.push(`The local Supabase API is not reachable at ${SUPABASE_URL || '(EXPO_PUBLIC_SUPABASE_URL unset)'}.`);
  }
  try {
    sql('select 1');
  } catch {
    problems.push(`The database container ${DB_CONTAINER} is not reachable through ${DOCKER}.`);
  }
  if (!existsSync(join(MAESTRO_HOME, 'lib'))) problems.push(`Maestro not found at ${MAESTRO_HOME} (see README, "End-to-end tests").`);
  if (!existsSync(JAVA)) problems.push(`Java 17+ not found at ${JAVA} (set JAVA_HOME).`);
  return { problems, device };
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

function git(...gitArgs) {
  return execFileSync('git', gitArgs, { cwd: ROOT, encoding: 'utf8' }).trim();
}

const { problems, device } = await preflight();
if (problems.length > 0) {
  console.error('E2E preflight failed:\n- ' + problems.join('\n- '));
  process.exit(2);
}

const runId = new Date().toISOString().replace(/[:.]/g, '-').replace('T', '_').slice(0, 19);
const runDir = join(ROOT, 'e2e-evidence', runId);
mkdirSync(runDir, { recursive: true });
const ownerAccountsBefore = otherAccountCount();
const savedSettings = readDeviceSettings();
const expoVersion = JSON.parse(readFileSync(join(ROOT, 'node_modules', 'expo', 'package.json'), 'utf8')).version;
const maestroVersion = spawnSync(...maestroCommand(['--version']), { env: MAESTRO_ENV, encoding: 'utf8' })
  .stdout.trim()
  .split(/\r?\n/)
  .pop();

const manifest = {
  runId,
  startedAt: new Date().toISOString(),
  commit: git('rev-parse', '--short', 'HEAD'),
  workingTreeClean: git('status', '--porcelain').length === 0,
  verificationType: 'emulator-verified, not physical-device-verified (11_TEST_STRATEGY.md section 2.1)',
  build: 'Expo Go + Metro dev server (no EAS profile)',
  environment: 'development — local Supabase',
  expoSdk: expoVersion,
  maestro: maestroVersion,
  device,
  appUrl: APP_URL,
  conditions: [],
  checks: [],
  cleanup: null,
};

const password = 'e2e-password-1';
let exitCode = 0;
try {
  for (const conditionName of selectedConditions) {
    const condition = CONDITIONS[conditionName];
    if (!condition) throw new Error(`Unknown condition "${conditionName}"`);
    applyCondition(condition);
    const tag = `${runId.slice(5, 19).replace(/[-_]/g, '')}-${conditionName}`;
    const accounts = {
      a: `e2e+${tag}-a@example.test`,
      b: `e2e+${tag}-b@example.test`,
      tour: `e2e+${tag}-tour@example.test`,
      password,
    };
    const record = { name: conditionName, label: condition.label, language: condition.lang, accounts: [accounts.a, accounts.b], flows: [], tour: null };
    console.log(`\n== ${condition.label}`);

    for (const flow of flowsFor(conditionName)) {
      const baseEnv = { APP_URL, LANG: condition.lang, PASSWORD: password, ...copyEnv(condition.lang) };
      const flowEnv =
        flow === '05' || flow === '06' || flow === '07' || flow === '08' || flow === '10' || flow === '11'
          ? { ...baseEnv, NAME: 'E2E B', EMAIL: accounts.b }
          : flow === '09'
            ? { ...baseEnv, EMAIL_A: accounts.a, EMAIL_B: accounts.b }
            : flow === '12'
              ? { ...baseEnv, NAME: 'E2E A', EMAIL: accounts.a, OTHER_LANG: condition.lang === 'es' ? 'en' : 'es' }
              : { ...baseEnv, NAME: 'E2E A', EMAIL: accounts.a };
      const files = readdirSync(join(MAESTRO_DIR, 'flows')).filter((f) => f.startsWith(flow)).sort();

      if (flow === '08') {
        // Deterministic uncertain outcome: the gateway is paused between parts A and B
        // and always resumed, even when part B fails.
        const outDir = join(runDir, conditionName, 'flow-08');
        const answersBefore = answersFor(accounts.b);
        const partA = runMaestro(join('flows', files[0]), flowEnv, join(outDir, 'a'));
        let partB = { passed: false, seconds: 0, failure: 'not run: part A failed' };
        let partC = { passed: false, seconds: 0, failure: 'not run' };
        if (partA.passed) {
          execFileSync(DOCKER, ['pause', GATEWAY_CONTAINER]);
          try {
            partB = runMaestro(join('flows', files[1]), flowEnv, join(outDir, 'b'));
            // The uncertain status is still on screen while the gateway is paused: its
            // border is the one place `color.action.secondary` is drawn (DQ-DEC-009).
            if (partB.passed && !condition.dark) {
              const colours = tokenCensus('light');
              const ok = colours.actionSecondary > 0 && colours['retired #EAB308'] === 0;
              manifest.checks.push({
                condition: conditionName,
                check: `uncertain-status border renders at ${palettes.light.actionSecondary} (DQ-DEC-009)`,
                passed: ok,
                detail: `${colours.actionSecondary} px at ${palettes.light.actionSecondary}; ${colours['retired #EAB308']} px at the retired #EAB308`,
              });
              if (!ok) exitCode = 1;
            }
          } finally {
            execFileSync(DOCKER, ['unpause', GATEWAY_CONTAINER]);
          }
          partC = runMaestro(join('flows', files[2]), flowEnv, join(outDir, 'c'));
        }
        const duplicates = duplicateAnswers(accounts.b);
        const answersAfter = answersFor(accounts.b);
        const dbOk = duplicates === 0 && answersAfter === answersBefore + 1;
        manifest.checks.push({
          condition: conditionName,
          check: 'uncertain outcome recorded exactly once',
          passed: dbOk,
          detail: `answers ${answersBefore} -> ${answersAfter}; duplicate (attempt, question, round): ${duplicates}`,
        });
        const passed = partA.passed && partB.passed && partC.passed && dbOk;
        const failure = [partA.failure, partB.failure, partC.failure].filter(Boolean).join(' / ') || (dbOk ? null : 'database check failed');
        record.flows.push({ flow: '08', passed, seconds: partA.seconds + partB.seconds + partC.seconds, failure, screenshots: screenshotsUnder(outDir) });
        console.log(`  08 ${passed ? 'PASS' : 'FAIL'}${failure ? ` — ${failure}` : ''}`);
        if (!passed) exitCode = 1;
        continue;
      }

      if (flow === '11') {
        const set = emptyEnergy(accounts.b);
        manifest.checks.push({
          condition: conditionName,
          check: 'flow 11 setup: account B energy set to 0 by SQL (scratch account only)',
          passed: set === '0',
          detail: `balance ${set}`,
        });
        if (set !== '0') exitCode = 1;
      }

      const outDir = join(runDir, conditionName, `flow-${flow}`);
      const result = runMaestro(join('flows', files[0]), flowEnv, outDir);
      record.flows.push({ flow, ...result, screenshots: screenshotsUnder(outDir) });
      console.log(`  ${flow} ${result.passed ? 'PASS' : 'FAIL'}${result.failure ? ` — ${result.failure}` : ''}`);
      if (!result.passed) exitCode = 1;

      if (flow === '10') {
        // DQ-DEC-015: the missed question was answered again in the SAME attempt, and
        // each (question, round) was recorded once.
        const completed = completionFor(accounts.b);
        const attempts = attemptsFor(accounts.b);
        const duplicates = duplicateAnswers(accounts.b);
        const ok = completed && attempts === 1 && duplicates === 0;
        manifest.checks.push({
          condition: conditionName,
          check: 're-ask: B completed in one attempt; each (question, round) recorded once',
          passed: ok,
          detail: `completed=${completed}; attempts=${attempts}; duplicate (attempt, question, round): ${duplicates}`,
        });
        if (!ok) exitCode = 1;
      }

      if (flow === '12') {
        // The rename reached the profile row; XP is exactly one first-completion award.
        const account = accountFacts(accounts.a);
        const ok = account.name === 'E2E A Renamed' && account.language === condition.lang && account.xp === 10 && account.awarded === 10;
        manifest.checks.push({
          condition: conditionName,
          check: 'account: name saved, language restored, XP total 10 = sum of awards',
          passed: ok,
          detail: `name="${account.name}"; language=${account.language}; xp=${account.xp}; sum(xp_awarded)=${account.awarded}`,
        });
        if (!ok) exitCode = 1;
      }

      if (flow === '09') {
        const aCompleted = completionFor(accounts.a);
        const bCompleted = completionFor(accounts.b);
        const ok = aCompleted && !bCompleted;
        manifest.checks.push({
          condition: conditionName,
          check: 'two accounts: A completed, B not; each owns only its own rows',
          passed: ok,
          detail: `A completed=${aCompleted}, attempts/progress=${rowsOwnedBy(accounts.a)}; B completed=${bCompleted}, attempts/progress=${rowsOwnedBy(accounts.b)}`,
        });
        if (!ok) exitCode = 1;
      }
    }

    if (TOUR) {
      record.tour = runTour(conditionName, condition, runDir, accounts);
      const reached = record.tour.filter((step) => step.reached).length;
      console.log(`  tour ${reached}/${record.tour.length} screens checked`);
      {
        const scheme = condition.dark ? 'dark' : 'light';
        const problems = checkTourColours(record.tour, scheme);
        manifest.checks.push({
          condition: conditionName,
          check: `${scheme} tokens render at their DQ-DEC-009/014 values; retired values absent`,
          passed: problems.length === 0,
          detail: problems.length === 0 ? `${reached} screens sampled` : problems.join('; '),
        });
        if (problems.length > 0) exitCode = 1;
      }
      {
        const check = chipPlacement(record.tour);
        manifest.checks.push({ condition: conditionName, check: 'energy chip in the same place on path, lesson start, question (DQ-DEC-019)', ...check });
        if (!check.passed) exitCode = 1;
      }
    }
    manifest.conditions.push(record);
  }
} catch (error) {
  // A crash (for example, the emulator going offline) is recorded, and cleanup below
  // still runs.
  manifest.aborted = String(error?.message ?? error);
  exitCode = 1;
  console.error(error);
} finally {
  // Every cleanup step runs even if an earlier one fails: the scratch accounts must
  // be deleted whatever happened to the device.
  const attempt = (label, step) => {
    try {
      return step();
    } catch (error) {
      const firstLine = String(error?.message ?? error).split(/\r?\n/)[0];
      manifest.cleanupErrors = [...(manifest.cleanupErrors ?? []), `${label}: ${firstLine}`];
      return null;
    }
  };
  attempt('restore device settings', () => restoreDeviceSettings(savedSettings));
  const deleted = attempt('delete scratch accounts', deleteScratchAccounts);
  const ownerAccountsAfter = attempt('count other accounts', otherAccountCount);
  manifest.cleanup = {
    scratchAccountsDeleted: deleted,
    otherAccountsBefore: ownerAccountsBefore,
    otherAccountsAfter: ownerAccountsAfter,
    ownerAccountsUntouched: ownerAccountsBefore === ownerAccountsAfter,
    deviceSettingsRestored: attempt('read device settings', readDeviceSettings),
  };
  manifest.finishedAt = new Date().toISOString();
  writeFileSync(join(runDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  const report = renderReport(manifest);
  writeFileSync(join(runDir, 'report.md'), report);
  if (REPORT_PATH) writeFileSync(resolve(ROOT, REPORT_PATH), report);
  console.log(`\nEvidence: ${relative(ROOT, runDir)}`);
}
process.exit(exitCode);

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

function renderReport(m) {
  const lines = [];
  const flowIds = [...new Set(m.conditions.flatMap((c) => c.flows.map((f) => f.flow)))].sort();
  lines.push(`# Android emulator E2E run ${m.runId}`, '');
  lines.push('**Verification type:** emulator-verified, **not** physical-device-verified. `11_TEST_STRATEGY.md` section 2.1: an emulator run proves nothing for the record; it is development evidence only.', '');
  lines.push('## Manifest (`11_TEST_STRATEGY.md` section 3.1 fields)', '', '| Field | Value |', '| --- | --- |');
  lines.push(`| Commit | \`${m.commit}\`${m.workingTreeClean ? '' : ' (working tree not clean)'} |`);
  lines.push(`| Build identifier and EAS profile | ${m.build}; Expo SDK ${m.expoSdk}; Expo Go ${m.device?.expoGo ?? '?'} |`);
  lines.push(`| Environment | ${m.environment}; app URL \`${m.appUrl}\` |`);
  lines.push(`| Platform and OS | Android ${m.device?.release} (API ${m.device?.sdk}) |`);
  lines.push(`| Device | Emulator \`${m.device?.avd}\` (${m.device?.model}), ${m.device?.density} — not a physical device |`);
  lines.push(`| Account state | new scratch accounts per condition (\`${SCRATCH_PATTERN}\`), deleted after the run |`);
  lines.push(`| Tooling | Maestro ${m.maestro} |`);
  lines.push(`| Date | ${m.startedAt} – ${m.finishedAt} |`);
  lines.push('| Recorded by | automated run started by Claude Code — not a named human |', '');
  lines.push('## Flows × conditions', '', `| Flow | ${m.conditions.map((c) => c.label).join(' | ')} |`, `| --- |${m.conditions.map(() => ' --- |').join('')}`);
  for (const flow of flowIds) {
    const cells = m.conditions.map((c) => {
      const f = c.flows.find((x) => x.flow === flow);
      return f === undefined ? '—' : f.passed ? `pass (${f.seconds}s)` : `**fail** — ${(f.failure ?? '').replace(/\|/g, '/')}`;
    });
    lines.push(`| ${flow} | ${cells.join(' | ')} |`);
  }
  lines.push('', '## Cross-checks (database and rendered colour)', '', '| Condition | Check | Result | Detail |', '| --- | --- | --- | --- |');
  for (const c of m.checks) lines.push(`| ${c.condition} | ${c.check} | ${c.passed ? 'pass' : '**fail**'} | ${c.detail} |`);
  const tours = m.conditions.filter((c) => c.tour !== null);
  if (tours.length > 0) {
    lines.push('', '## Accessibility checks (view hierarchy)', '');
    lines.push(`Touch targets: every enabled clickable DineroQuest element fully on screen, at least ${MIN_TARGET_DP}×${MIN_TARGET_DP} dp. Labels: every clickable element has a text or content description. Language: no English-only string in Spanish mode. Clipping: text past the screen edge or with no height (a heuristic; uiautomator does not expose ellipsis). Non-colour: result surfaces carry a text heading and a glyph. Expo Go's floating tools button is excluded as Expo Go chrome.`, '');
    for (const c of tours) {
      lines.push(`### ${c.label}`, '', '| Screen | Clickable | Targets < 48 dp | Unlabelled | Language | Clipping suspects | Non-colour |', '| --- | --- | --- | --- | --- | --- | --- |');
      for (const s of c.tour) {
        if (!s.reached) {
          lines.push(`| ${s.screen} | **not reached** — ${(s.failure ?? '').replace(/\|/g, '/')} | | | | | |`);
          continue;
        }
        const list = (items) => (items.length === 0 ? 'none' : items.join('; ').replace(/\|/g, '/'));
        lines.push(`| ${s.screen} | ${s.clickable} | ${list(s.issues.targets)} | ${list(s.issues.labels)} | ${list(s.issues.language)} | ${list(s.issues.clipping)} | ${s.nonColourOk === null ? '—' : s.nonColourOk ? 'text + glyph' : '**missing**'} |`);
      }
      lines.push('');
    }
  }
  const colourTours = tours.filter((c) => c.tour.some((s) => s.colours));
  if (colourTours.length > 0) {
    lines.push('## Rendered tokens (`DQ-DEC-009`, `DQ-DEC-014`)', '');
    lines.push(`Pixels of each tour screen, in horizontal runs of at least ${MIN_RUN_PX} px (a drawn border or fill, not anti-aliasing), within one step per channel of each token value in that appearance, and of every retired value (light: ${RETIRED.light.map((h) => `\`${h}\``).join(', ')}; dark: none). The old boundaries are now \`color.border.divider\`, so they are expected.`, '');
    for (const c of colourTours) {
      const scheme = c.tour.some((s) => s.colours && Object.keys(s.colours).some((k) => k.startsWith('retired '))) ? 'light' : 'dark';
      const p = palettes[scheme];
      lines.push(`### ${c.label}`, '', `| Screen | Primary \`${p.actionPrimary}\` | Boundary \`${p.borderDefault}\` | Divider \`${p.borderDivider}\` | Uncertain \`${p.actionSecondary}\` | Retired values |`, '| --- | --- | --- | --- | --- | --- |');
      for (const s of c.tour.filter((step) => step.colours)) {
        const k = s.colours;
        const retired = retiredPixels(k).map(([name, count]) => `${name.replace('retired ', '')}: ${count}`).join('; ') || '0';
        lines.push(`| ${s.screen} | ${k.actionPrimary} | ${k.borderDefault} | ${k.borderDivider} | ${k.actionSecondary} | ${retired} |`);
      }
      lines.push('');
    }
  }
  if (m.aborted) lines.push('', `**Run aborted:** ${m.aborted.split(/\r?\n/)[0]}`, '');
  const retried = m.conditions.flatMap((c) => c.flows.filter((f) => f.retriedAfterInfrastructureError).map((f) => `${c.name}/${f.flow}`));
  if (retried.length > 0) lines.push('', `Repeated once after a Maestro–adb connection error (tooling, not the app): ${retried.join(', ')}.`, '');
  lines.push('## Cleanup', '');
  if (m.cleanupErrors) lines.push(`Cleanup errors: ${m.cleanupErrors.join('; ')}`, '');
  lines.push(`Scratch accounts deleted: ${m.cleanup?.scratchAccountsDeleted}. Other accounts before/after: ${m.cleanup?.otherAccountsBefore}/${m.cleanup?.otherAccountsAfter} (${m.cleanup?.ownerAccountsUntouched ? 'unchanged' : '**changed**'}). Device settings restored: \`${JSON.stringify(m.cleanup?.deviceSettingsRestored)}\`.`, '');
  lines.push(`Screenshots, hierarchy dumps, and Maestro logs: \`e2e-evidence/${m.runId}/\` (git-ignored).`, '');
  return lines.join('\n');
}
