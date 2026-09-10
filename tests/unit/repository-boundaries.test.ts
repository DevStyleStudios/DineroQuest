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
    expect(existsSync(join(ROOT, '.env'))).toBe(false);
  });
});

describe('Slice 01 scope boundary in source trees', () => {
  // DQ-DEC-006: no refill, XP, stored timezone, or streak belongs in Slice 01.
  const forbidden: Array<[string, RegExp]> = [
    ['refill / allowance restore (DQ-CAP-027 deferred)', /restore_mistake_allowance|restoreMistakeAllowance|mistake_allowance_remaining/i],
    ['XP schema or logic (excluded from Slice 01)', /\bxp_awarded\b|\bawardXp\b|\bprofiles?\.xp\b/i],
    ['stored time zone (DQ-CAP-045 deferred)', /\btimezone\b\s*[:=]|\btime_zone\b\s*[:=]/i],
    ['streak persistence (DQ-CAP-028 outside Slice 01)', /current_streak|longest_streak|last_activity_date|activity_days/i],
    ['deferred gamification (DQ-CAP-025/029/031)', /\bbadges?\b|user_badges|leaderboard|current_level/i],
  ];

  const files = SOURCE_DIRS.flatMap(collectFiles);

  it.each(forbidden)('contains no %s', (_label, pattern) => {
    const offenders = files.filter((file) => pattern.test(readFileSync(file, 'utf8')));
    expect(offenders).toEqual([]);
  });
});

describe('release artifacts are absent in Slice 01', () => {
  it('has no EAS configuration', () => {
    // Release configuration is outside the Slice 01 boundary.
    expect(existsSync(join(ROOT, 'eas.json'))).toBe(false);
  });
});
