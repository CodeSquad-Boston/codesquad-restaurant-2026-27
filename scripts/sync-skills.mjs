// Keeps the two copies of our agent skills identical.
//   .agents/skills/   the source of truth (Codex and other agents read this)
//   .claude/skills/   a copy for Claude Code
// Edit .agents/skills, then:  npm run skills:sync
// CI runs:                     npm run skills:check   (fails if the copies differ)
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';

const SOURCE = '.agents/skills';
const COPY = '.claude/skills';
const checkOnly = process.argv.includes('--check');

function listFiles(dir, base = dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? listFiles(full, base) : [path.relative(base, full)];
  });
}

if (checkOnly) {
  const a = listFiles(SOURCE).sort();
  const b = listFiles(COPY).sort();
  const differs =
    a.join('\n') !== b.join('\n') ||
    a.some((f) => readFileSync(path.join(SOURCE, f), 'utf8') !== readFileSync(path.join(COPY, f), 'utf8'));
  if (differs) {
    console.error(`❌ ${COPY} is out of date. Run: npm run skills:sync`);
    process.exit(1);
  }
  console.log(`✅ ${a.length} skill files match`);
} else {
  rmSync(COPY, { recursive: true, force: true });
  cpSync(SOURCE, COPY, { recursive: true });
  console.log(`✅ copied ${listFiles(SOURCE).length} files from ${SOURCE} to ${COPY}`);
}
