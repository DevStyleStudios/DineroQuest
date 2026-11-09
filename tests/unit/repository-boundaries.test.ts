import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * Repository-boundary guards for controlled Slice 01.
 *
 * These assert repository configuration facts, not product behaviour. Passing
 * proves only what is stated in each test name. Per 11_TEST_STRATEGY.md section
 * 3.2, this is not evidence of any capability, device, accessibility, privacy,
 * database, RLS, two-account, beta, or release verification.
 *
 * Boundary authority: DQ-DEC-006; 06_ARCHITECTURE.md sections 5, 13 and 19.
 */

const ROOT = resolve(__dirname, '..', '..');

/** Source trees that must obey the Slice 01 scope boundary. */
const SOURCE_DIRS = ['app', 'src', 'supabase'];

function collectFiles(dir: string): string[] {
  const absolute = join(ROOT, dir);
  if (!existsSync(absolute)) return [];
  const out: string[] = [];
  const walk = (current: string): void => {
    for (const entry of readdirSync(current)) {
      const full = join(current, entry);
      if (statSync(full).isDirectory()) {
        walk(full);
      } else if (/\.(ts|tsx|js|jsx|sql)$/.test(entry)) {
        out.push(full);
      }
    }
  };
  walk(absolute);
  return out;
}

describe('environment files declare names without values', () => {
  const envExample = readFileSync(join(ROOT, '.env.example'), 'utf8');

  it('assigns no value to any declared variable', () => {
    const populated = envExample
      .split(/\r?\n/)
      .filter((line) => /^[A-Z][A-Z0-9_]*=.+$/.test(line));
    expect(populated).toEqual([]);
  });

  it('does not name the service-role key anywhere', () => {
    // 06_ARCHITECTURE.md section 13.4: never in any repository file.
    expect(envExample).not.toContain('SUPABASE_SERVICE_ROLE_KEY=');
  });

  it('has no committed .env file', () => {
    // A local `.env` is expected (README, Environment); section 13.5 forbids
    // committing it, so assert on what git tracks, not on what is on disk.
    const tracked = execFileSync('git', ['ls-files', '--', '.env'], { cwd: ROOT, encoding: 'utf8' });
    expect(tracked.trim()).toBe('');
  });
});

/**
 * Strip everything that is prose rather than executable code, so the scan below
 * catches an IMPLEMENTATION of an excluded concept and not a comment recording
 * its deliberate absence, nor a test asserting the object does not exist.
 *
 * Documenting the boundary in the migration that omits a column is how the
 * boundary stays auditable. Banning the words outright would push that
 * documentation out of the repository, which is the opposite of the intent.
 *
 * Limitation: this is a lexical strip, not a parser. A SQL string literal
 * containing a double hyphen would be truncated. No scanned file has one.
 */
function stripNonExecutable(source: string, file: string): string {
  let out = source.replace(/\/\*[\s\S]*?\*\//g, ' ');
  if (/\.sql$/.test(file)) {
    out = out.replace(/--.*/g, ' ');
    // A real implementation names a column as a bare identifier. A pgTAP
    // assertion or an error message names it inside a quoted string. Stripping
    // SQL string literals keeps the scan pointed at code.
    // Limitation: dynamic SQL built inside a string literal is not scanned.
    out = out.replace(/'(?:[^']|'')*'/g, ' ');
  } else {
    out = out.replace(/(^|[^:])\/\/.*/g, '$1 ');
  }
  // A pgTAP assertion that an object does NOT exist is the opposite of an
  // implementation, so it is allowed to name the object.
  return out
    .split(/\r?\n/)
    .filter((line) => !/\bhasnt_(table|column|function|view|index)\b/.test(line))
    .join('\n');
}

describe('Slice 01 scope boundary in source trees', () => {
  // DQ-DEC-006: no refill, stored timezone, or streak belongs in the build. XP left this list
  // under DQ-DEC-022/023 (beta-critical; awarded only by complete_lesson_attempt, tested in
  // supabase/tests/06_xp.test.sql); a client-side or amount-taking award is still forbidden.
  const forbidden: Array<[string, RegExp]> = [
    ['refill / allowance restore (DQ-CAP-027 deferred)', /restore_mistake_allowance|restoreMistakeAllowance|mistake_allowance_remaining/i],
    ['client-side XP award (DQ-CAP-024 criterion 2)', /\bawardXp\b|\baward_xp\b|\bset_xp\b/i],
    ['stored time zone (DQ-CAP-045 deferred)', /\btimezone\b\s*[:=]|\btime_zone\b\s*[:=]/i],
    ['streak persistence (DQ-CAP-028 outside Slice 01)', /current_streak|longest_streak|last_activity_date|activity_days/i],
    ['deferred gamification (DQ-CAP-025/029/031)', /\bbadges?\b|user_badges|leaderboard|current_level/i],
  ];

  const files = SOURCE_DIRS.flatMap(collectFiles);

  it.each(forbidden)('contains no %s', (_label, pattern) => {
    const offenders = files.filter((file) =>
      pattern.test(stripNonExecutable(readFileSync(file, 'utf8'), file)),
    );
    expect(offenders).toEqual([]);
  });
});

describe('release artifacts are absent in Slice 01', () => {
  it('has no EAS configuration', () => {
    // Release configuration is outside the Slice 01 boundary.
    expect(existsSync(join(ROOT, 'eas.json'))).toBe(false);
  });
});

describe('the local Supabase artifacts stay inside the Slice 01 boundary', () => {
  const migrationDir = join(ROOT, 'supabase', 'migrations');
  const migrations = existsSync(migrationDir)
    ? readdirSync(migrationDir).filter((f) => f.endsWith('.sql'))
    : [];

  it('names every migration YYYYMMDDNNNN_description.sql', () => {
    // 07_DATABASE_AND_PRIVACY.md section 12.2.
    const misnamed = migrations.filter((f) => !/^\d{12}_[a-z0-9_]+\.sql$/.test(f));
    expect(misnamed).toEqual([]);
  });

  it('enables and forces RLS in the same migration that creates a table', () => {
    // 07_DATABASE_AND_PRIVACY.md section 12.12.
    const offenders: string[] = [];
    for (const file of migrations) {
      const sql = readFileSync(join(migrationDir, file), 'utf8');
      const created = [...sql.matchAll(/create table public\.(\w+)/g)].map((m) => m[1]);
      for (const table of created) {
        const enabled = sql.includes(`alter table public.${table} enable row level security`);
        const forced = sql.includes(`alter table public.${table} force row level security`);
        if (!enabled || !forced) offenders.push(`${file}:${table}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('declares every controlled operation SECURITY DEFINER with a pinned search_path', () => {
    // 07_DATABASE_AND_PRIVACY.md section 8 preamble.
    const sql = migrations
      .map((f) => readFileSync(join(migrationDir, f), 'utf8'))
      .join('\n');
    const definers = (sql.match(/security definer/g) ?? []).length;
    const pinned = (sql.match(/set search_path = ''/g) ?? []).length;
    expect(definers).toBeGreaterThan(0);
    expect(pinned).toBeGreaterThanOrEqual(definers);
  });

  it('seeds exactly one unit and one lesson (DQ-DEC-006: no empty or fake units)', () => {
    const seed = readFileSync(join(ROOT, 'supabase', 'seed.sql'), 'utf8');
    expect((seed.match(/insert into public\.units/g) ?? []).length).toBe(1);
    expect((seed.match(/insert into public\.lessons/g) ?? []).length).toBe(1);
  });
});
