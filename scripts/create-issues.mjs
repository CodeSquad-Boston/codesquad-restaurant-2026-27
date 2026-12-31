// Turns docs/backlog.csv into GitHub Issues (one per story) and, optionally, cards on a GitHub Project board.
//
//   1. Install the GitHub CLI, then:  gh auth login   and   gh auth refresh -s project
//   2. Preview:  npm run issues -- --repo CodeSquad-Boston/codesquad-restaurant-2026-27 --project 3 --dry-run
//   3. Looks right? Run the same command without --dry-run.
//
// --project <number>  also adds every issue to that project and sets Status, Squad, Sprint, Points, Mock-up
//                     and Story ID. Missing custom fields are created for you. Owner = the repo's owner,
//                     or pass --owner <org>.
//
// Safe to re-run: issues whose story ID is already in a title are not created again, and cards already
// on the board are left alone (so a re-run after a rate limit only does what's left).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const flag = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const repo = flag('--repo');
const projectNumber = flag('--project');
const owner = flag('--owner') ?? repo?.split('/')[0];
const dryRun = args.includes('--dry-run');
if (!repo || !repo.includes('/')) {
  console.error('Usage: npm run issues -- --repo owner/name [--project <number>] [--owner <org>] [--dry-run]');
  process.exit(1);
}

// Minimal CSV parser (handles quoted fields with commas and quotes)
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = ''; }
    else field += ch;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows;
  return body.filter((r) => r.length === header.length).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]])));
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const gh = (...a) => execFileSync('gh', a, { encoding: 'utf8' }).trim();
const ghJson = (...a) => JSON.parse(gh(...a, '--format', 'json'));

// GitHub limits how fast you can create things. Space out every write and retry a failed one.
async function write(label, fn) {
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      const out = fn();
      await sleep(800);
      return out;
    } catch (err) {
      if (attempt === 4) throw err;
      const wait = 30_000 * attempt; // secondary rate limits clear within a minute or two
      console.warn(`  retry ${label} in ${wait / 1000}s (${String(err.stderr || err.message).trim().split('\n')[0]})`);
      await sleep(wait);
    }
  }
}

const stories = parseCsv(readFileSync(new URL('../docs/backlog.csv', import.meta.url), 'utf8'));
const labels = [
  ['FOH', 'd7263d', 'Front of House: diner app'],
  ['BOH', 'e8a317', 'Back of House: kitchen app'],
  ['RWD', 'f2b705', 'Squad Rewards'],
  ['PLT', '6b7280', 'Platform Guild'],
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`sprint-${n}`, 'c5def5', `Sprint ${n}`]),
  ['story', '0e8a16', 'User story'],
];

// The project's custom fields. Status already exists on every project; rename its options in the UI.
const PROJECT_FIELDS = [
  { name: 'Squad', type: 'SINGLE_SELECT', options: ['FOH', 'BOH', 'RWD', 'PLT'] },
  { name: 'Sprint', type: 'SINGLE_SELECT', options: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `Sprint ${n}`) },
  { name: 'Points', type: 'NUMBER' },
  { name: 'Mock-up', type: 'TEXT' },
  { name: 'Story ID', type: 'TEXT' },
];
// Sprint 1 cards start in Ready, everything else in Backlog. Falls back to GitHub's default "Todo".
const startingStatus = (s) => (s.sprint === '1' ? ['Ready', 'Backlog', 'Todo'] : ['Backlog', 'Todo']);

// ---------- 1. Issues ----------
if (!dryRun) {
  for (const [name, color, description] of labels) {
    try { gh('label', 'create', name, '--repo', repo, '--color', color, '--description', description, '--force'); } catch { /* exists */ }
  }
}
const existingIssues = dryRun
  ? []
  : JSON.parse(gh('issue', 'list', '--repo', repo, '--state', 'all', '--limit', '500', '--json', 'title,url'));
const issueUrl = {}; // story id -> issue URL
for (const issue of existingIssues) {
  const id = issue.title.match(/^\[([A-Z]{3}-\d{2})\]/)?.[1];
  if (id) issueUrl[id] = issue.url;
}

let created = 0;
for (const s of stories) {
  const title = `[${s.id}] ${s.title}`;
  if (issueUrl[s.id]) { console.log(`skip     ${title}`); continue; }
  const body = [
    `**User story**\n${s.story}`,
    `**Acceptance criteria**\n${s.acceptance.split(';').map((a) => `- [ ] ${a.trim()}`).join('\n')}`,
    `**Mock-up:** ${s.mockup || 'n/a'} · **Points:** ${s.points} · **Sprint:** ${s.sprint}`,
    `**Depends on:** ${s.depends_on || 'nothing'}`,
    `**You'll practice:** ${s.skills}`,
  ].join('\n\n');
  if (dryRun) { console.log(`would create  ${title}`); continue; }
  issueUrl[s.id] = await write(s.id, () =>
    gh('issue', 'create', '--repo', repo, '--title', title, '--body', body, '--label', `${s.squad},sprint-${s.sprint},story`),
  );
  created += 1;
  console.log(`created  ${title}`);
}
if (!dryRun) console.log(`\nIssues: ${created} created, ${stories.length - created} already existed.`);

// ---------- 2. Project board ----------
if (projectNumber) {
  console.log(`\nProject: ${owner} #${projectNumber}`);
  if (dryRun) {
    console.log(`would make sure these fields exist: Status, ${PROJECT_FIELDS.map((f) => f.name).join(', ')}`);
    for (const s of stories) {
      console.log(`would add  [${s.id}]  Status=${startingStatus(s)[0]}  Squad=${s.squad}  Sprint=Sprint ${s.sprint}  Points=${s.points}  Mock-up=${s.mockup || '-'}`);
    }
    process.exit(0);
  }

  const projectId = ghJson('project', 'view', projectNumber, '--owner', owner).id;
  let fields = ghJson('project', 'field-list', projectNumber, '--owner', owner, '--limit', '100').fields;
  for (const f of PROJECT_FIELDS) {
    if (fields.some((x) => x.name === f.name)) continue;
    const extra = f.options ? ['--single-select-options', f.options.join(',')] : [];
    await write(`field ${f.name}`, () =>
      gh('project', 'field-create', projectNumber, '--owner', owner, '--name', f.name, '--data-type', f.type, ...extra),
    );
    console.log(`field    created "${f.name}"`);
  }
  fields = ghJson('project', 'field-list', projectNumber, '--owner', owner, '--limit', '100').fields;
  const field = (name) => fields.find((x) => x.name === name);
  const option = (fieldName, names) => {
    const opts = field(fieldName)?.options ?? [];
    for (const n of names) {
      const hit = opts.find((o) => o.name.toLowerCase() === n.toLowerCase());
      if (hit) return hit.id;
    }
    return null;
  };

  // Cards already on the board, and which of them had all their fields set by an earlier run.
  const onBoard = new Map(
    ghJson('project', 'item-list', projectNumber, '--owner', owner, '--limit', '1000').items
      .filter((item) => item.content?.url)
      .map((item) => [item.content.url, item.id]),
  );
  const progressFile = new URL(`./.project-${owner}-${projectNumber}.json`, import.meta.url);
  const done = new Set(existsSync(progressFile) ? JSON.parse(readFileSync(progressFile, 'utf8')) : []);
  const markDone = (id) => { done.add(id); writeFileSync(progressFile, JSON.stringify([...done], null, 2)); };

  let added = 0;
  for (const s of stories) {
    const url = issueUrl[s.id];
    if (!url) { console.warn(`missing  [${s.id}] has no issue, skipped`); continue; }
    if (onBoard.has(url) && done.has(s.id)) { console.log(`on board [${s.id}]`); continue; }

    // A card added by an interrupted run is on the board but its fields may be blank: fill them again.
    const itemId = onBoard.get(url) ?? (await write(`add ${s.id}`, () =>
      ghJson('project', 'item-add', projectNumber, '--owner', owner, '--url', url))).id;
    const edit = (label, fieldName, valueArgs) =>
      write(`${s.id} ${label}`, () =>
        gh('project', 'item-edit', '--id', itemId, '--project-id', projectId, '--field-id', field(fieldName).id, ...valueArgs),
      );

    const statusId = option('Status', startingStatus(s));
    if (statusId) await edit('status', 'Status', ['--single-select-option-id', statusId]);
    await edit('squad', 'Squad', ['--single-select-option-id', option('Squad', [s.squad])]);
    await edit('sprint', 'Sprint', ['--single-select-option-id', option('Sprint', [`Sprint ${s.sprint}`])]);
    await edit('points', 'Points', ['--number', s.points]);
    await edit('story id', 'Story ID', ['--text', s.id]);
    if (s.mockup) await edit('mock-up', 'Mock-up', ['--text', s.mockup]);
    markDone(s.id);
    added += 1;
    console.log(`${onBoard.has(url) ? 'filled ' : 'added  '}  [${s.id}] ${s.title}`);
  }
  console.log(`\nBoard: ${added} cards added or filled in, ${stories.length - added} were already done.`);
  if (!option('Status', ['Backlog'])) {
    console.log('Tip: rename the Status options to Backlog, Ready, In progress, In review, Done, then re-run to place new cards.');
  }
}
