/**
 * The Supabase CLI is pinned (`DQ-DEC-024`): every command the project tells a developer or
 * a script to run names version 2.119.0, because a bare `npx supabase` resolves to the
 * newest release and a new major can change the local images under an existing database.
 *
 * Scope: `package.json` scripts, `README.md`, and `scripts/`. The owner's QA instructions
 * (`DEVICE_QA_CHECKLIST.md`) run in the QA checkout, which is reconciled after Part 11.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(__dirname, '..', '..');
const PINNED = '2.119.0';

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

const SOURCES = [join(ROOT, 'package.json'), join(ROOT, 'README.md'), ...filesUnder(join(ROOT, 'scripts'))];

/** Commands, not prose: `npx` followed by optional flags and then `supabase`. */
const INVOCATION = /npx(?:\s+--?[\w-]+)*\s+supabase(@[\w.]+)?(?=\s)/g;

it.each(SOURCES.map((path) => [path.slice(ROOT.length + 1), path]))('%s names the pinned CLI version', (_name, path) => {
  const text = readFileSync(path, 'utf8');
  const versions = [...text.matchAll(INVOCATION)]
    .filter((match) => !/`npx supabase`/.test(text.slice(Math.max(0, match.index - 1), match.index + match[0].length + 1)))
    .map((match) => match[1] ?? '(unpinned)');
  for (const version of versions) expect(version).toBe(`@${PINNED}`);
});

it('pins the isolated-database script to the same version', () => {
  expect(readFileSync(join(ROOT, 'scripts', 'dev', 'isolated-db.mjs'), 'utf8')).toContain(`supabase@${PINNED}`);
});
