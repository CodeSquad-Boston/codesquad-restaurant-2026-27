// One-time GitHub setup for the two environments. Instructors run this once, AFTER the starter is pushed to main.
//
//   node scripts/setup-repo.mjs --repo CodeSquad-Boston/codesquad-restaurant-2026-27 --dry-run
//   node scripts/setup-repo.mjs --repo CodeSquad-Boston/codesquad-restaurant-2026-27
//
// What it does (safe to re-run; it updates what's already there):
//   1. creates the `qa` branch from `main` and makes `qa` the default branch (PRs target it, and
//      "Closes #12" only closes issues when a PR merges into the default branch)
//   2. squash merges for features, merge commits for releases, branches deleted after merge
//   3. a ruleset on `qa` and one on `main`: PR required, 1 approval, stale approvals dismissed,
//      CI ("test" job) must pass, no force-pushes, no deleting the branch. Repo admins may merge a PR
//      without the approval (for emergencies) but can't push straight to either branch.
//   4. GitHub environments "qa" (deploys only from qa) and "production" (deploys only from main)
//
// Needs: gh CLI signed in as an org owner or repo admin.
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const repo = args.includes('--repo') ? args[args.indexOf('--repo') + 1] : undefined;
const dryRun = args.includes('--dry-run');
if (!repo || !repo.includes('/')) {
  console.error('Usage: node scripts/setup-repo.mjs --repo owner/name [--dry-run]');
  process.exit(1);
}

const CI_CHECK = 'test'; // the job name in .github/workflows/ci.yml
const REPO_ADMIN_ROLE_ID = 5; // GitHub's built-in "Admin" repository role

function api(method, path, body) {
  const a = ['api', '-X', method, path, '-H', 'Accept: application/vnd.github+json'];
  if (body) a.push('--input', '-');
  const out = execFileSync('gh', a, { encoding: 'utf8', input: body ? JSON.stringify(body) : undefined, stdio: ['pipe', 'pipe', 'pipe'] });
  return out.trim() ? JSON.parse(out) : null;
}
const tryApi = (...a) => { try { return api(...a); } catch (err) { return { error: String(err.stderr || err.message) }; } };
const step = (msg) => console.log(`${dryRun ? 'would ' : ''}${msg}`);

function explain(error) {
  if (/Upgrade to GitHub (Pro|Team)|make this repository public/i.test(error)) {
    return 'GitHub only allows branch rules on PRIVATE repos with a paid plan (Team). Make the repo public, upgrade the org, or ask GitHub Education about a free Team plan for schools.';
  }
  if (/Not Found|404/.test(error)) return "Not found. Check the repo name and that your gh account is an admin of it.";
  if (/403|Resource not accessible/.test(error)) return 'Forbidden. Your gh account needs admin rights on this repo (or the org blocks the GitHub CLI app).';
  return error.split('\n')[0];
}

// ---------- 0. Look before changing anything ----------
const info = api('GET', `repos/${repo}`);
console.log(`Repo: ${info.full_name} · ${info.private ? 'private' : 'public'} · default branch: ${info.default_branch}`);
const pkg = tryApi('GET', `repos/${repo}/contents/package.json?ref=main`);
if (pkg?.error) {
  console.error('\nStop: main has no package.json yet. Push the starter code to main first, then run this again.');
  process.exit(1);
}

// ---------- 1. qa branch + default branch ----------
const qaRef = tryApi('GET', `repos/${repo}/git/ref/heads/qa`);
if (qaRef?.error) {
  const mainSha = api('GET', `repos/${repo}/git/ref/heads/main`).object.sha;
  step(`create branch qa from main (${mainSha.slice(0, 7)})`);
  if (!dryRun) api('POST', `repos/${repo}/git/refs`, { ref: 'refs/heads/qa', sha: mainSha });
} else {
  console.log('qa branch already exists');
}

// ---------- 2. Repo merge settings ----------
step('set default branch to qa, allow squash + merge commits, delete branches after merge');
if (!dryRun) {
  api('PATCH', `repos/${repo}`, {
    default_branch: 'qa',
    allow_squash_merge: true,
    allow_merge_commit: true,
    allow_rebase_merge: false,
    delete_branch_on_merge: true,
    squash_merge_commit_title: 'PR_TITLE',
    squash_merge_commit_message: 'PR_BODY',
  });
}

// ---------- 3. Rulesets ----------
function ruleset(branch, mergeMethod, label) {
  return {
    name: `${branch}: 1 approval + green CI`,
    target: 'branch',
    enforcement: 'active',
    conditions: { ref_name: { include: [`refs/heads/${branch}`], exclude: [] } },
    bypass_actors: [{ actor_id: REPO_ADMIN_ROLE_ID, actor_type: 'RepositoryRole', bypass_mode: 'pull_request' }],
    rules: [
      { type: 'deletion' },
      { type: 'non_fast_forward' },
      {
        type: 'pull_request',
        parameters: {
          required_approving_review_count: 1,
          dismiss_stale_reviews_on_push: true,
          require_code_owner_review: false,
          require_last_push_approval: false,
          required_review_thread_resolution: false,
          allowed_merge_methods: [mergeMethod],
        },
      },
      {
        type: 'required_status_checks',
        parameters: { strict_required_status_checks_policy: false, required_status_checks: [{ context: CI_CHECK }] },
      },
    ],
    _label: label,
  };
}

const mergeMethodName = (m) => (m === 'merge' ? 'merge commits' : 'squash merges');
const existing = tryApi('GET', `repos/${repo}/rulesets`);
let rulesFailed = false;
for (const rs of [ruleset('qa', 'squash', 'QA'), ruleset('main', 'merge', 'production')]) {
  const { _label, ...body } = rs;
  const found = Array.isArray(existing) ? existing.find((r) => r.name === body.name) : null;
  step(`${found ? 'update' : 'create'} ruleset "${body.name}" (${_label}: PR + 1 approval + "${CI_CHECK}" check, ${mergeMethodName(body.rules[2].parameters.allowed_merge_methods[0])} only)`);
  if (dryRun) continue;
  const send = (b) => (found ? tryApi('PUT', `repos/${repo}/rulesets/${found.id}`, b) : tryApi('POST', `repos/${repo}/rulesets`, b));
  let res = send(body);
  if (res?.error && /allowed_merge_methods/.test(res.error)) {
    // Older API versions don't know allowed_merge_methods: keep everything else.
    delete body.rules[2].parameters.allowed_merge_methods;
    res = send(body);
  }
  if (res?.error) { rulesFailed = true; console.error(`  ✗ ${explain(res.error)}`); }
}

// ---------- 4. Environments ----------
for (const [env, branch] of [['qa', 'qa'], ['production', 'main']]) {
  step(`create environment "${env}" that only deploys from ${branch}`);
  if (dryRun) continue;
  const res = tryApi('PUT', `repos/${repo}/environments/${env}`, {
    deployment_branch_policy: { protected_branches: false, custom_branch_policies: true },
  });
  if (res?.error) { console.warn(`  ! environment ${env}: ${explain(res.error)}`); continue; }
  const policies = tryApi('GET', `repos/${repo}/environments/${env}/deployment-branch-policies`);
  if (!policies?.branch_policies?.some((p) => p.name === branch)) {
    tryApi('POST', `repos/${repo}/environments/${env}/deployment-branch-policies`, { name: branch, type: 'branch' });
  }
}

console.log(rulesFailed
  ? '\nDone, but the branch rules were NOT applied (see above). Everything else is set.'
  : `\n${dryRun ? 'Dry run finished. Nothing was changed.' : 'Done. qa and main now need a PR with 1 approval and green CI.'}`);
