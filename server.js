import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RUNTIME_DIR = path.join(__dirname, '.runtime');
const BASELINE_DIR = path.join(RUNTIME_DIR, 'baseline');
const PROGRESS_FILE = path.join(RUNTIME_DIR, 'bootcamp-progress.json');
const DAY5_STATE_FILE = path.join(RUNTIME_DIR, 'day-05-deployments.json');
const ARTIFACTS_DIR = path.join(__dirname, '.artifacts');
const LIVE_GIT_ROOT = path.join(__dirname, '.sandbox', 'live-git-lab');
const STUDENT_REPO = path.join(LIVE_GIT_ROOT, 'student-repo');

fs.mkdirSync(RUNTIME_DIR, { recursive: true });
fs.mkdirSync(BASELINE_DIR, { recursive: true });

const GIT_AREAS = [
  {
    area: '1. Working Directory',
    location: 'Project files on disk',
    role: 'Where you edit, create, or delete files. Changes here are unstaged until explicitly added.',
    commands: 'git status, git diff, git restore <file>',
  },
  {
    area: '2. Staging Area (Index)',
    location: '.git/index',
    role: 'Draft zone preparing the exact set of file changes that belong together in your next commit.',
    commands: 'git add <file>, git add ., git diff --staged, git restore --staged <file>',
  },
  {
    area: '3. Local Repository',
    location: '.git/objects & refs',
    role: 'Immutable local commit database stored on your machine. Supports full offline history, branching, and diffs.',
    commands: 'git commit -m "...", git log, git branch, git switch, git merge',
  },
  {
    area: '4. Remote Repository',
    location: 'origin (GitHub / GitLab / bare .git)',
    role: 'Shared team server synchronizing branches across developers and triggering automated CI/CD pipelines.',
    commands: 'git remote -v, git fetch origin, git pull origin main, git push -u origin <branch>',
  },
];

const GIT_COMMAND_GROUPS = [
  {
    category: 'Repository Setup & Identity',
    commands: [
      { cmd: 'git init -b main', description: 'Create a new repository in the current folder with main as initial branch.', example: 'git status' },
      { cmd: 'git clone <url>', description: 'Copy an existing remote repository and its full commit graph locally.', example: 'git remote -v' },
      { cmd: 'git config user.name "Name"', description: 'Configure author name attached to commits.', example: 'git config --list --local' },
    ],
  },
  {
    category: 'Inspecting Status, Diffs & Commit History',
    commands: [
      { cmd: 'git status', description: 'Inspect active branch, staged files, unstaged modifications, untracked files, and conflicts.', example: 'git status' },
      { cmd: 'git diff', description: 'Show exact line-by-line unstaged edits in the Working Directory.', example: 'git diff' },
      { cmd: 'git diff --staged', description: 'Show staged changes that will be included in the next commit.', example: 'git diff --staged' },
      { cmd: 'git log --oneline --graph --decorate --all', description: 'Render compact ASCII commit history across all local and remote branches.', example: 'git log --oneline --graph --decorate --all' },
      { cmd: 'git show HEAD', description: 'Display commit author, message, and full patch for the latest commit.', example: 'git show HEAD' },
    ],
  },
  {
    category: 'Staging & Committing Snapshots',
    commands: [
      { cmd: 'git add <file>', description: 'Move a modified, new, or conflict-resolved file into the Staging Area.', example: 'git add src/config.js' },
      { cmd: 'git add .', description: 'Stage all modified and untracked files in the repository.', example: 'git add .' },
      { cmd: 'git commit -m "type: summary"', description: 'Record staged snapshot permanently in local history.', example: 'git commit -m "feat: update service configuration"' },
      { cmd: 'git tag v0.2.0', description: 'Mark the current commit with an immutable release version tag.', example: 'git tag -l' },
    ],
  },
  {
    category: 'Branching, Switching & Merging',
    commands: [
      { cmd: 'git branch -a', description: 'List all local branches and remote-tracking branches.', example: 'git branch -a' },
      { cmd: 'git switch -c <branch>', description: 'Create a new branch and switch to it immediately (or git checkout -b).', example: 'git switch -c feature/retry-policy' },
      { cmd: 'git switch main', description: 'Switch working directory back to the main branch.', example: 'git switch main' },
      { cmd: 'git merge <branch>', description: 'Combine commits from <branch> into your currently active branch.', example: 'git merge feature/retry-policy' },
      { cmd: 'git merge --abort', description: 'Cancel an active conflicted merge and return cleanly to pre-merge state.', example: 'git merge --abort' },
      { cmd: 'git branch -d <branch>', description: 'Delete a feature branch safely once merged.', example: 'git branch -a' },
    ],
  },
  {
    category: 'Remotes & Team Sync (origin)',
    commands: [
      { cmd: 'git remote -v', description: 'Show linked remote URLs for fetch and push operations.', example: 'git remote -v' },
      { cmd: 'git fetch origin', description: 'Download remote commits into origin/* without touching your working files.', example: 'git fetch origin' },
      { cmd: 'git pull origin main', description: 'Fetch new commits from origin/main and merge them into your active branch.', example: 'git pull origin main' },
      { cmd: 'git push -u origin <branch>', description: 'Upload local commits to origin and set upstream tracking.', example: 'git push -u origin main' },
    ],
  },
  {
    category: 'Undoing Changes, Stashing & Recovery',
    commands: [
      { cmd: 'git restore <file>', description: 'Discard unstaged edits in a file back to its last staged/committed version.', example: 'git status -s' },
      { cmd: 'git restore --staged <file>', description: 'Unstage a file from Index while preserving your edits on disk.', example: 'git status -s' },
      { cmd: 'git stash push -m "wip"', description: 'Temporarily shelve uncommitted work so you can switch branches cleanly.', example: 'git stash list' },
      { cmd: 'git stash pop', description: 'Re-apply the latest stashed changes to your working tree.', example: 'git stash list' },
      { cmd: 'git revert HEAD --no-edit', description: 'Safely undo a published commit by creating a new inverse commit.', example: 'git log --oneline -n 5' },
      { cmd: 'git reflog', description: 'Inspect local HEAD movement log to recover accidentally reset commits.', example: 'git reflog -n 10' },
    ],
  },
];

const CONFLICT_GUIDE = {
  summary:
    'Git automatically merges changes across different files or non-overlapping lines. A merge conflict happens only when two branches modify the exact same lines of the same file (or one deletes a file the other edits) after diverging from a shared base commit.',
  markerExample: `<<<<<<< HEAD
export const REQUEST_TIMEOUT_MS = 2500;
export const DEFAULT_TAX_RATE = 0.09;
=======
export const REQUEST_TIMEOUT_MS = 8000;
export const DEFAULT_TAX_RATE = 0.12;
>>>>>>> feature/regional-tax`,
  markerLegend: [
    { marker: '<<<<<<< HEAD', meaning: 'Start of changes on your currently checked-out branch (for example, main).' },
    { marker: '=======', meaning: 'Divider separating your current branch changes above from incoming branch changes below.' },
    { marker: '>>>>>>> feature/...', meaning: 'End of changes coming from the branch being merged in.' },
  ],
  resolutionSteps: [
    'Run `git status` to locate every file marked `both modified` (`UU`).',
    'Open the conflicted file in the editor and decide the final business logic (keep current, keep incoming, or combine both).',
    'Delete all three Git conflict marker lines (`<<<<<<<`, `=======`, and `>>>>>>>`) so the file is valid code again.',
    'Run `git add <file>` — staging the file tells Git you have resolved the conflict.',
    'Run `git commit -m "fix: resolve merge conflict"` to record the merge commit (or run `git merge --abort` beforehand to cancel).',
  ],
};

const DAYS = [
  {
    id: 'day-01',
    dayNumber: 1,
    folder: 'day-01-git-and-version-control',
    phase: 'Git & Version Control',
    title: 'Git Fundamentals, Commands, Live Repo Coding & Merge Conflicts',
    subtitle: 'Master how Git tracks snapshots, branches, remotes, pre-commit gates, and real merge conflicts.',
    whyItMatters:
      'Every automated CI/CD pipeline starts with Git. Before automating tests or deployments, engineers must understand the 4 Git areas (Working Tree, Staging Index, Local Repo, Remote origin), feature branching, collaborating with remotes, and resolving real merge conflicts without losing teammate work.',
    defaultFile: 'COURS_COMPLET_GIT_FR.md',
    gitAreas: GIT_AREAS,
    gitCommandGroups: GIT_COMMAND_GROUPS,
    conflictGuide: CONFLICT_GUIDE,
    keyConcepts: [
      {
        term: 'Snapshots & Cryptographic Hashes (SHA)',
        explanation: 'Every Git commit stores a full tree snapshot identified by a content hash (e.g. c36f92f), guaranteeing tamper-proof history.',
      },
      {
        term: 'Feature Branch Isolation',
        explanation: 'Short-lived branches (`git switch -c feature/...`) isolate work in progress so `main` stays releasable at all times.',
      },
      {
        term: 'Merge Conflicts & Three-Way Merge',
        explanation: 'When two branches edit the same lines since their common ancestor, Git inserts conflict markers and pauses until a human resolves them.',
      },
      {
        term: 'Pre-Commit Quality Gates (.git/hooks/pre-commit)',
        explanation: 'Client-side executable scripts run by Git before creating a commit to block leftover conflict markers, syntax errors, and hardcoded secrets.',
      },
    ],
    exercises: [
      'Read "Git Architecture & Commands" and "Merge Conflicts Explained", then switch to the "Live Git Repo Lab" tab.',
      'In Live Git Repo Lab, edit `src/config.js`, save, and run `git status`, `git diff`, `git add src/config.js`, `git commit -m "feat: tune config"`, and `git push origin main`.',
      'Click "Scenario: Trigger Merge Conflict" — inspect `UU src/config.js`, open `src/config.js` to remove `<<<<<<< / ======= / >>>>>>>`, save, and run `git add src/config.js` + `git commit -m "fix: resolve config conflict"`.',
      'Click "Scenario: Teammate Push to origin" — run `git fetch origin`, `git log --oneline --graph --decorate --all`, and `git pull origin main`.',
    ],
    actions: [
      {
        id: 'pre-commit-check',
        label: 'Contrôle Pre-Commit (Secrets & Syntaxe)',
        description: 'Analyse src/ pour bloquer les marqueurs de conflit, secrets en clair et fautes JS.',
        commandDisplay: 'bash day-01-git-and-version-control/hooks/pre-commit.sh',
        cmd: 'bash',
        args: ['day-01-git-and-version-control/hooks/pre-commit.sh'],
      },
      {
        id: 'git-sandbox-lab',
        label: 'Démo Automatisée Branche & Merge',
        description: 'Exécute un cycle complet init -> hook -> branche -> commit -> merge.',
        commandDisplay: 'bash day-01-git-and-version-control/scripts/git-workflow-lab.sh',
        cmd: 'bash',
        args: ['day-01-git-and-version-control/scripts/git-workflow-lab.sh'],
        marksDayComplete: true,
      },
    ],
  },
  {
    id: 'day-02',
    dayNumber: 2,
    folder: 'day-02-continuous-integration',
    phase: 'Continuous Integration',
    title: 'Continuous Integration — Static Linting & Unit Testing',
    subtitle: 'Eliminate "it works on my machine" with automated verification on every change.',
    whyItMatters:
      'Continuous Integration (CI) means every code push triggers an automated build, static code linter, and unit test suite. If a developer accidentally breaks business rules—like order tax or free-shipping thresholds—CI fails fast and protects the main branch.',
    defaultFile: 'src/orderPricing.js',
    keyConcepts: [
      {
        term: 'Static Analysis (Linting)',
        explanation: 'Inspects source code without executing it to catch syntax errors, unsafe eval(), or leftover debugger statements.',
      },
      {
        term: 'Automated Unit Tests',
        explanation: 'Deterministic tests verifying pure functions (discounts, tax math, invalid inputs) in milliseconds using node:test.',
      },
      {
        term: 'Fail-Fast CI Gate',
        explanation: 'Combines linting and unit testing into a single script where any non-zero exit code stops broken code from merging.',
      },
    ],
    exercises: [
      'Run "Full Day 2 CI Gate" to execute both the static linter and the unit test suite.',
      'Open src/orderPricing.js, change FREE_SHIPPING_THRESHOLD from 100 to 500 (or add `debugger;`), save, and run the CI Gate to see which exact assertion fails.',
      'Fix the regression (or click Reset) and re-run the CI Gate until all tests pass.',
    ],
    actions: [
      {
        id: 'run-ci-gate',
        label: 'Lancer le Portail CI Complet (4 étapes)',
        description: 'Exécute Linter -> Tests Unitaires -> Tests Intégration API -> Couverture (>= 80%).',
        commandDisplay: 'bash day-02-continuous-integration/scripts/ci-gate.sh',
        cmd: 'bash',
        args: ['day-02-continuous-integration/scripts/ci-gate.sh'],
        marksDayComplete: true,
      },
      {
        id: 'run-linter',
        label: '1. Analyse Statique (Linter)',
        description: 'Vérifie la syntaxe et interdit debugger, eval() et var.',
        commandDisplay: 'node day-02-continuous-integration/scripts/lint.js',
        cmd: process.execPath,
        args: ['day-02-continuous-integration/scripts/lint.js'],
      },
      {
        id: 'run-unit-tests',
        label: '2. Tests Unitaires (orderPricing)',
        description: 'Vérifie les calculs de remise, TVA, port gratuit et erreurs.',
        commandDisplay: 'node --test day-02-continuous-integration/tests/orderPricing.test.js',
        cmd: process.execPath,
        args: ['--test', 'day-02-continuous-integration/tests/orderPricing.test.js'],
      },
      {
        id: 'run-integration-tests',
        label: "3. Tests d'Intégration (API HTTP)",
        description: 'Démarre apiServer.js et teste POST /api/quote et GET /healthz.',
        commandDisplay: 'node --test day-02-continuous-integration/tests/api.integration.test.js',
        cmd: process.execPath,
        args: ['--test', 'day-02-continuous-integration/tests/api.integration.test.js'],
      },
      {
        id: 'run-coverage',
        label: '4. Mesure de Couverture (>= 80%)',
        description: 'Calcule le % réel de lignes/branches couvertes par la suite de tests.',
        commandDisplay: 'node day-02-continuous-integration/scripts/coverage-check.js',
        cmd: process.execPath,
        args: ['day-02-continuous-integration/scripts/coverage-check.js'],
      },
    ],
  },
  {
    id: 'day-03',
    dayNumber: 3,
    folder: 'day-03-build-and-artifacts',
    phase: 'Build & Containers',
    title: 'Build Automation, Immutable Artifacts & Container Security',
    subtitle: 'Package verified code once with cryptographic checksums and hardened Dockerfiles.',
    whyItMatters:
      'Once tests pass, DevOps teams never copy raw developer folders onto servers. Instead, CI packages an immutable versioned artifact (a container image or signed tarball) with a cryptographic SHA-256 digest and provenance manifest so Staging and Production run the exact same bytes.',
    defaultFile: 'Dockerfile',
    keyConcepts: [
      {
        term: 'Build Once, Deploy Anywhere',
        explanation: 'A single versioned artifact is promoted across environments via environment variables rather than rebuilding code.',
      },
      {
        term: 'Container Hardening',
        explanation: 'Production Dockerfiles pin image versions (never :latest), drop root via USER, include HEALTHCHECK, and exclude .env via .dockerignore.',
      },
      {
        term: 'SHA-256 Provenance',
        explanation: 'Cryptographic hashes guarantee an artifact was not corrupted or tampered with between build and deployment.',
      },
    ],
    exercises: [
      'Run "Audit Dockerfile Security" to verify all 5 container security controls.',
      'Edit Dockerfile and change `FROM node:22.14.0-alpine` to `FROM node:latest`, save, and re-run the audit to see why unpinned base images are rejected.',
      'Restore the pinned tag and run "Build & Verify Release Artifact" to generate a real .tar.gz bundle and build-manifest.json.',
    ],
    actions: [
      {
        id: 'audit-dockerfile',
        label: '1. Auditer la sécurité du Dockerfile (6 règles)',
        description: 'Vérifie tag figé, USER non-root, HEALTHCHECK, CMD JSON, .dockerignore et zéro secret ENV.',
        commandDisplay: 'node day-03-build-and-artifacts/scripts/audit-dockerfile.js',
        cmd: process.execPath,
        args: ['day-03-build-and-artifacts/scripts/audit-dockerfile.js'],
      },
      {
        id: 'build-artifact',
        label: "2. Construire l'Artefact + SBOM + SHA-256",
        description: 'Génère pulse-order-api-1.0.0.tar.gz, sha256sums.txt, build-manifest.json et sbom.json.',
        commandDisplay: 'node day-03-build-and-artifacts/scripts/build-release.js',
        cmd: process.execPath,
        args: ['day-03-build-and-artifacts/scripts/build-release.js'],
        marksDayComplete: true,
      },
      {
        id: 'verify-checksum',
        label: "3. Vérifier l'intégrité SHA-256",
        description: 'Contrôle octet pour octet que l’archive .tar.gz n’a pas été altérée après le build.',
        commandDisplay: 'node day-03-build-and-artifacts/scripts/verify-checksum.js',
        cmd: process.execPath,
        args: ['day-03-build-and-artifacts/scripts/verify-checksum.js'],
      },
    ],
  },
  {
    id: 'day-04',
    dayNumber: 4,
    folder: 'day-04-pipeline-orchestration',
    phase: 'Pipeline Orchestration',
    title: 'Pipelines as Code — Workflows, Stages & Secret Hygiene',
    subtitle: 'Connect Git, CI tests, security scans, and packaging into an automated YAML DAG.',
    whyItMatters:
      'Individual scripts only become a true CI/CD pipeline when orchestrated declaratively in version-controlled YAML (such as GitHub Actions or GitLab CI). Pipelines define triggers, stage dependencies (needs:), secret injection, and fail-fast gates.',
    defaultFile: '.github/workflows/ci-pipeline.yml',
    keyConcepts: [
      {
        term: 'Pipelines as Code',
        explanation: 'Workflow YAML lives inside the repository and evolves via pull requests alongside application code.',
      },
      {
        term: 'Stage Dependencies (DAG)',
        explanation: 'Downstream stages like package-release declare `needs: [unit-tests]` so broken code is never packaged.',
      },
      {
        term: 'Supply-Chain Pinning & Secrets',
        explanation: 'Third-party actions must be version-pinned (@v4 or SHA), and tokens must come from encrypted secrets (${{ secrets.* }}).',
      },
    ],
    exercises: [
      'Inspect `.github/workflows/ci-pipeline.yml` and `pipeline-spec.yml`, then run "Validate Workflow YAML".',
      'Try changing `actions/checkout@v4` to `actions/checkout@main` in `.github/workflows/ci-pipeline.yml`, save, and run validation to observe supply-chain enforcement.',
      'Run "Execute 4-Stage Pipeline" to run all 4 stages end-to-end and inspect per-stage timings.',
    ],
    actions: [
      {
        id: 'validate-workflow',
        label: 'Valider les fichiers YAML du Pipeline',
        description: 'Analyse la syntaxe, les dépendances needs:, les actions épinglées et les secrets.',
        commandDisplay: 'node day-04-pipeline-orchestration/scripts/validate-pipeline.js',
        cmd: process.execPath,
        args: ['day-04-pipeline-orchestration/scripts/validate-pipeline.js'],
      },
      {
        id: 'execute-pipeline',
        label: 'Exécuter le Pipeline complet en 4 étapes',
        description: 'Enchaîne Pre-Commit -> Tests CI -> Audit Docker -> Build Artefact.',
        commandDisplay: 'node day-04-pipeline-orchestration/scripts/execute-pipeline.js',
        cmd: process.execPath,
        args: ['day-04-pipeline-orchestration/scripts/execute-pipeline.js'],
        marksDayComplete: true,
      },
    ],
  },
  {
    id: 'day-05',
    dayNumber: 5,
    folder: 'day-05-cd-release-and-rollback',
    phase: 'Continuous Deployment',
    title: 'Continuous Deployment, Live Health Probes & Auto-Rollback',
    subtitle: 'Ship releases safely with automated HTTP smoke tests and instant zero-downtime rollback.',
    whyItMatters:
      'Deployment is not the finish line—verification is! Mature Continuous Deployment controllers boot the new release in an isolated slot, probe live `/healthz` and functional endpoints, switch traffic only when healthy, and automatically roll back to the previous release when a regression slips through.',
    defaultFile: 'releases/v2.0.0-canary/server.js',
    keyConcepts: [
      {
        term: 'Readiness & Health Probes (/healthz)',
        explanation: 'Dedicated HTTP endpoints checking critical dependencies (DB, cache, config) before traffic is routed to a new instance.',
      },
      {
        term: 'Post-Deploy Smoke Testing',
        explanation: 'Automated real HTTP requests verifying core API flows (/api/orders) immediately after startup.',
      },
      {
        term: 'Automated Rollback',
        explanation: 'When a canary returns HTTP 500/503, the controller aborts promotion and keeps production on the last verified release.',
      },
    ],
    exercises: [
      'Click "Deploy Release v1.1.0" to boot the live HTTP server, run `/healthz` + `/api/orders` probes, and promote v1.1.0.',
      'Click "Deploy Canary v2.0.0" while `CACHE_WARMED_UP = false` — observe `/healthz` return HTTP 503 and watch automatic rollback preserve v1.1.0!',
      'Edit `releases/v2.0.0-canary/server.js`, change `const CACHE_WARMED_UP = false;` to `true`, save, and deploy Canary v2.0.0 again to promote it to production!',
    ],
    actions: [
      {
        id: 'deploy-v1-0',
        label: 'Déployer la base stable v1.0.0',
        description: 'Démarre le serveur HTTP v1.0.0, teste /healthz et active v1.0.0.',
        commandDisplay: 'node day-05-cd-release-and-rollback/scripts/deploy-controller.js v1.0.0',
        cmd: process.execPath,
        args: ['day-05-cd-release-and-rollback/scripts/deploy-controller.js', 'v1.0.0'],
      },
      {
        id: 'deploy-v1-1',
        label: 'Déployer la version v1.1.0',
        description: 'Promeut la version v1.1.0 après succès des sondes HTTP en direct.',
        commandDisplay: 'node day-05-cd-release-and-rollback/scripts/deploy-controller.js v1.1.0',
        cmd: process.execPath,
        args: ['day-05-cd-release-and-rollback/scripts/deploy-controller.js', 'v1.1.0'],
        marksDayComplete: true,
      },
      {
        id: 'deploy-v2-canary',
        label: 'Déployer la version Canary v2.0.0',
        description: 'Déclenche un Rollback auto si cassée (503), ou promeut v2.0.0 une fois réparée !',
        commandDisplay: 'node day-05-cd-release-and-rollback/scripts/deploy-controller.js v2.0.0-canary',
        cmd: process.execPath,
        args: ['day-05-cd-release-and-rollback/scripts/deploy-controller.js', 'v2.0.0-canary'],
        marksDayComplete: true,
      },
    ],
  },
];

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
      fs.chmodSync(destPath, fs.statSync(srcPath).mode);
    }
  }
}

function syncBaselines() {
  for (const day of DAYS) {
    const srcFolder = path.join(__dirname, day.folder);
    const baselineFolder = path.join(BASELINE_DIR, day.folder);
    if (fs.existsSync(srcFolder)) {
      if (!fs.existsSync(baselineFolder)) {
        copyDirRecursive(srcFolder, baselineFolder);
      } else {
        // Ensure any newly added starter files also exist in baseline
        for (const f of listFilesRecursive(srcFolder)) {
          const bFile = path.join(baselineFolder, f.path);
          if (!fs.existsSync(bFile)) {
            fs.mkdirSync(path.dirname(bFile), { recursive: true });
            const sFile = path.join(srcFolder, f.path);
            fs.copyFileSync(sFile, bFile);
            fs.chmodSync(bFile, fs.statSync(sFile).mode);
          }
        }
      }
    }
  }
}

function listFilesRecursive(baseDir, currentRel = '', ignoreNames = new Set()) {
  const results = [];
  const fullDir = path.join(baseDir, currentRel);
  if (!fs.existsSync(fullDir)) return results;

  const entries = fs.readdirSync(fullDir, { withFileTypes: true }).sort((a, b) => {
    if (a.isDirectory() && !b.isDirectory()) return -1;
    if (!a.isDirectory() && b.isDirectory()) return 1;
    return a.name.localeCompare(b.name);
  });

  for (const entry of entries) {
    if (ignoreNames.has(entry.name)) continue;
    const relPath = currentRel ? path.posix.join(currentRel, entry.name) : entry.name;
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(baseDir, relPath, ignoreNames));
    } else {
      const stat = fs.statSync(path.join(baseDir, relPath));
      results.push({
        path: relPath,
        sizeBytes: stat.size,
      });
    }
  }
  return results;
}

syncBaselines();

function readJsonSafe(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function loadProgress() {
  return readJsonSafe(PROGRESS_FILE, { days: {} });
}

function saveProgress(progress) {
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2));
}

function resolveSafePath(rootDir, relFilePath) {
  if (!relFilePath || typeof relFilePath !== 'string') {
    throw new Error('Missing file path parameter');
  }
  const resolvedRoot = path.resolve(rootDir);
  const resolved = path.resolve(resolvedRoot, relFilePath);
  if (resolved !== resolvedRoot && !resolved.startsWith(resolvedRoot + path.sep)) {
    throw new Error('Path traversal outside workspace directory is forbidden');
  }
  return resolved;
}

function getRuntimeTelemetry() {
  return {
    day2Report: readJsonSafe(path.join(ARTIFACTS_DIR, 'day-02', 'ci-report.json'), null),
    day3Audit: readJsonSafe(path.join(ARTIFACTS_DIR, 'day-03', 'audit-report.json'), null),
    day3Manifest: readJsonSafe(path.join(ARTIFACTS_DIR, 'day-03', 'build-manifest.json'), null),
    day3Sbom: readJsonSafe(path.join(ARTIFACTS_DIR, 'day-03', 'sbom.json'), null),
    day4Report: readJsonSafe(path.join(ARTIFACTS_DIR, 'day-04', 'pipeline-run-report.json'), null),
    day5Deployments: readJsonSafe(DAY5_STATE_FILE, { activeVersion: 'v1.0.0', history: [] }),
  };
}

// ============================================================================
// Live Git Repository Helpers (.sandbox/live-git-lab/student-repo)
// ============================================================================
function ensureLiveGitRepo() {
  if (!fs.existsSync(path.join(STUDENT_REPO, '.git'))) {
    const setupScript = path.join(
      __dirname,
      'day-01-git-and-version-control',
      'scripts',
      'setup-live-repo.sh'
    );
    spawnSync('bash', [setupScript], { cwd: __dirname, encoding: 'utf8' });
  }
}

function runGitCapture(args) {
  const res = spawnSync('git', args, {
    cwd: STUDENT_REPO,
    encoding: 'utf8',
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  });
  return {
    status: res.status ?? 1,
    stdout: (res.stdout || '').trimEnd(),
    stderr: (res.stderr || '').trimEnd(),
  };
}

function classifyPorcelainStatus(xy) {
  if (xy.includes('U') || xy === 'AA' || xy === 'DD') return 'conflict';
  if (xy === '??') return 'untracked';
  const indexStatus = xy[0];
  const workTreeStatus = xy[1];
  if (indexStatus !== ' ' && workTreeStatus !== ' ') return 'staged+unstaged';
  if (indexStatus !== ' ') return 'staged';
  return 'unstaged';
}

function getLiveGitState() {
  ensureLiveGitRepo();

  const branchRes = runGitCapture(['branch', '--show-current']);
  const headShaRes = runGitCapture(['rev-parse', '--short', 'HEAD']);
  const detached = !branchRes.stdout;
  const branch = branchRes.stdout || `(HEAD détaché @ ${headShaRes.stdout || 'HEAD'})`;

  const merging = fs.existsSync(path.join(STUDENT_REPO, '.git', 'MERGE_HEAD'));
  const hookInstalled = fs.existsSync(path.join(STUDENT_REPO, '.git', 'hooks', 'pre-commit'));

  const porcelain = runGitCapture(['status', '--porcelain=v1']);
  const statusItems = porcelain.stdout
    ? porcelain.stdout.split('\n').filter(Boolean).map((line) => {
        const xy = line.slice(0, 2);
        const filePath = line.slice(3).trim();
        return {
          xy,
          path: filePath,
          category: classifyPorcelainStatus(xy),
        };
      })
    : [];

  const branchesOut = runGitCapture(['branch', '-a']).stdout;
  const graphOut = runGitCapture(['log', '--graph', '--oneline', '--decorate', '--all', '-n', '25']).stdout;
  const remotesOut = runGitCapture(['remote', '-v']).stdout;
  const stashOut = runGitCapture(['stash', 'list']).stdout;

  const files = listFilesRecursive(STUDENT_REPO, '', new Set(['.git'])).map((f) => {
    const st = statusItems.find((s) => s.path === f.path);
    const fullPath = path.join(STUDENT_REPO, f.path);
    let hasConflictMarkers = false;
    try {
      const text = fs.readFileSync(fullPath, 'utf8');
      hasConflictMarkers = /^(<<<<<<<|=======|>>>>>>>)/m.test(text);
    } catch {
      // ignore binary
    }
    return {
      ...f,
      gitXY: st ? st.xy : '  ',
      gitCategory: st ? st.category : 'clean',
      hasConflictMarkers,
    };
  });

  return {
    repoPath: '.sandbox/live-git-lab/student-repo',
    branch,
    detached,
    headSha: headShaRes.stdout,
    merging,
    hookInstalled,
    statusItems,
    branches: branchesOut ? branchesOut.split('\n') : [],
    commitGraph: graphOut,
    remotes: remotesOut,
    stashes: stashOut ? stashOut.split('\n') : [],
    files,
  };
}

function tokenizeCommand(input) {
  const tokens = [];
  let current = '';
  let quote = null;
  let escapeNext = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (escapeNext) {
      current += ch;
      escapeNext = false;
      continue;
    }
    if (ch === '\\' && quote !== "'") {
      escapeNext = true;
      continue;
    }
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (/\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
      continue;
    }
    current += ch;
  }

  if (quote) {
    throw new Error(`Unclosed quote (${quote}) in command`);
  }
  if (current.length > 0) {
    tokens.push(current);
  }
  return tokens;
}

function validateInteractiveGitTokens(tokens) {
  if (tokens.length === 0) {
    throw new Error('Enter a git command (for example: git status)');
  }

  const binary = tokens[0];
  if (binary !== 'git') {
    throw new Error('Only `git <subcommand>` commands are permitted in the Live Git Terminal.');
  }

  if (tokens.length < 2) {
    throw new Error('Specify a git subcommand (e.g., git status, git branch -a, git log --oneline).');
  }

  const forbiddenPatterns = [
    /^--exec/i,
    /^--upload-pack/i,
    /^--receive-pack/i,
    /^-c$/i,
    /^--git-dir/i,
    /^--work-tree/i,
  ];

  for (const tok of tokens.slice(1)) {
    if (forbiddenPatterns.some((re) => re.test(tok))) {
      throw new Error(`Flag '${tok}' is restricted in the sandbox runner.`);
    }
    if (tok === '--global' || tok === '--system') {
      throw new Error('Use local repository config (omit --global / --system) inside the lab.');
    }
    if (tok.includes('..') && (tok.includes('/') || tok.includes('\\'))) {
      throw new Error('Parent path traversal (`../`) is forbidden.');
    }
  }

  const sub = tokens[1];
  if (sub === 'clone' || sub === 'daemon' || sub === 'instaweb' || sub === 'gui' || sub === 'citool') {
    throw new Error(`'git ${sub}' is not supported inside an already-cloned working tree.`);
  }
}

// ============================================================================
// Express Routes
// ============================================================================
const app = express();
app.use(express.json({ limit: '512kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    nodeVersion: process.version,
    workspace: __dirname,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/curriculum', (_req, res) => {
  const progress = loadProgress();
  const telemetry = getRuntimeTelemetry();

  const daysPayload = DAYS.map((day) => {
    const dayRoot = path.join(__dirname, day.folder);
    const baselineRoot = path.join(BASELINE_DIR, day.folder);
    const files = listFilesRecursive(dayRoot).map((f) => {
      let modified = false;
      const baseFile = path.join(baselineRoot, f.path);
      if (fs.existsSync(baseFile)) {
        modified =
          fs.readFileSync(path.join(dayRoot, f.path), 'utf8') !==
          fs.readFileSync(baseFile, 'utf8');
      }
      return { ...f, modified };
    });

    return {
      ...day,
      actions: day.actions.map(({ id, label, description, commandDisplay, marksDayComplete }) => ({
        id,
        label,
        description,
        commandDisplay,
        marksDayComplete: Boolean(marksDayComplete),
      })),
      files,
      progress: progress.days[day.id] || { completed: false, runs: 0, lastStatus: 'idle' },
    };
  });

  res.json({
    bootcampTitle: '5-Day DevOps & CI/CD Engineering Bootcamp',
    days: daysPayload,
    telemetry,
  });
});

// Day folder file endpoints
app.get('/api/days/:dayId/file', (req, res) => {
  const day = DAYS.find((d) => d.id === req.params.dayId);
  if (!day) return res.status(404).json({ error: 'Unknown day ID' });

  try {
    const relPath = String(req.query.path || day.defaultFile);
    const resolved = resolveSafePath(path.join(__dirname, day.folder), relPath);
    if (!fs.existsSync(resolved)) {
      return res.status(404).json({ error: `File not found: ${relPath}` });
    }
    const content = fs.readFileSync(resolved, 'utf8');
    const baselineFile = path.join(BASELINE_DIR, day.folder, relPath);
    const modified = fs.existsSync(baselineFile)
      ? fs.readFileSync(baselineFile, 'utf8') !== content
      : false;

    res.json({
      dayId: day.id,
      folder: day.folder,
      path: relPath,
      fullRelativePath: `${day.folder}/${relPath}`,
      modified,
      content,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/days/:dayId/file', (req, res) => {
  const day = DAYS.find((d) => d.id === req.params.dayId);
  if (!day) return res.status(404).json({ error: 'Unknown day ID' });

  try {
    const { path: relPath, content } = req.body || {};
    if (typeof content !== 'string') {
      return res.status(400).json({ error: 'File content must be a string' });
    }
    const resolved = resolveSafePath(path.join(__dirname, day.folder), relPath);
    if (!fs.existsSync(resolved)) {
      return res.status(404).json({ error: 'Only existing lab files can be modified' });
    }
    fs.writeFileSync(resolved, content, 'utf8');

    const baselineFile = path.join(BASELINE_DIR, day.folder, relPath);
    const modified = fs.existsSync(baselineFile)
      ? fs.readFileSync(baselineFile, 'utf8') !== content
      : false;

    res.json({
      saved: true,
      path: relPath,
      modified,
      savedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/days/:dayId/reset', (req, res) => {
  const day = DAYS.find((d) => d.id === req.params.dayId);
  if (!day) return res.status(404).json({ error: 'Unknown day ID' });

  const baselineFolder = path.join(BASELINE_DIR, day.folder);
  const targetFolder = path.join(__dirname, day.folder);

  if (!fs.existsSync(baselineFolder)) {
    return res.status(500).json({ error: 'Baseline snapshot missing' });
  }

  copyDirRecursive(baselineFolder, targetFolder);
  res.json({
    reset: true,
    dayId: day.id,
    folder: day.folder,
    restoredAt: new Date().toISOString(),
  });
});

// Day 2 Classroom Bug-Injection Scenarios (Real file mutations for CI practice)
app.post('/api/day2/scenario/:scenarioId', (req, res) => {
  try {
    const { scenarioId } = req.params;
    const day2Folder = 'day-02-continuous-integration';
    const baselineFolder = path.join(BASELINE_DIR, day2Folder);
    const targetFolder = path.join(__dirname, day2Folder);

    if (!fs.existsSync(baselineFolder)) {
      return res.status(500).json({ error: 'Baseline Jour 2 introuvable' });
    }

    // Always start from clean Day 2 baseline so scenarios never collide
    copyDirRecursive(baselineFolder, targetFolder);

    const pricingPath = path.join(targetFolder, 'src', 'orderPricing.js');
    const apiPath = path.join(targetFolder, 'src', 'apiServer.js');

    if (scenarioId === 'restore-clean') {
      return res.json({
        ok: true,
        scenarioId,
        targetFile: 'src/orderPricing.js',
        message: 'Code Jour 2 restauré à la version saine. Lancez le Portail CI pour vérifier les 4 étapes vertes.',
      });
    }

    if (scenarioId === 'inject-lint-bug') {
      const src = fs.readFileSync(pricingPath, 'utf8');
      const mutated = src.replace(
        'let subtotal = 0;',
        'debugger; // Oubli volontaire injecté pour tester le Linter Fail-Fast\n  let subtotal = 0;'
      );
      fs.writeFileSync(pricingPath, mutated, 'utf8');
      return res.json({
        ok: true,
        scenarioId,
        targetFile: 'src/orderPricing.js',
        message: "Instruction 'debugger;' injectée dans src/orderPricing.js — lancez le Portail CI pour observer le blocage immédiat (Fail-Fast) dès l'Étape 1 !",
      });
    }

    if (scenarioId === 'inject-business-bug') {
      const src = fs.readFileSync(pricingPath, 'utf8');
      const mutated = src.replace(
        'const FREE_SHIPPING_THRESHOLD = 100;',
        'const FREE_SHIPPING_THRESHOLD = 500; // Régression métier injectée (attendu : 100)'
      );
      fs.writeFileSync(pricingPath, mutated, 'utf8');
      return res.json({
        ok: true,
        scenarioId,
        targetFile: 'src/orderPricing.js',
        message: 'Seuil de livraison gratuite cassé (500 au lieu de 100) dans src/orderPricing.js — le Linter passe, mais le Test Unitaire va attraper la régression !',
      });
    }

    if (scenarioId === 'inject-api-bug') {
      const src = fs.readFileSync(apiPath, 'utf8');
      const mutated = src.replace(
        "res.writeHead(200, { 'Content-Type': 'application/json' });\n        res.end(JSON.stringify({ ok: true, quote: summary }));",
        "res.writeHead(500, { 'Content-Type': 'application/json' }); // Bug HTTP injecté sur /api/quote\n        res.end(JSON.stringify({ ok: false, error: 'Simulated route regression' }));"
      );
      fs.writeFileSync(apiPath, mutated, 'utf8');
      return res.json({
        ok: true,
        scenarioId,
        targetFile: 'src/apiServer.js',
        message: "Route POST /api/quote cassée (HTTP 500) dans src/apiServer.js — Linter et Tests Unitaires restent VERTS, seul le Test d'Intégration attrape la panne !",
      });
    }

    return res.status(404).json({ error: `Scénario Jour 2 inconnu : ${scenarioId}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Day 3 Classroom Container Security & Checksum Tampering Scenarios
app.post('/api/day3/scenario/:scenarioId', (req, res) => {
  try {
    const { scenarioId } = req.params;
    const day3Folder = 'day-03-build-and-artifacts';
    const baselineFolder = path.join(BASELINE_DIR, day3Folder);
    const targetFolder = path.join(__dirname, day3Folder);
    const dockerfilePath = path.join(targetFolder, 'Dockerfile');
    const artifactOutDir = path.join(ARTIFACTS_DIR, 'day-03');
    const archivePath = path.join(artifactOutDir, 'pulse-order-api-1.0.0.tar.gz');

    if (!fs.existsSync(baselineFolder)) {
      return res.status(500).json({ error: 'Baseline Jour 3 introuvable' });
    }

    if (scenarioId === 'restore-clean') {
      copyDirRecursive(baselineFolder, targetFolder);
      return res.json({
        ok: true,
        scenarioId,
        targetFile: 'Dockerfile',
        recommendedAction: 'audit-dockerfile',
        message: 'Dockerfile et fichiers du Jour 3 restaurés au propre. Relancez l’audit ou le build pour vérifier.',
      });
    }

    if (scenarioId === 'inject-latest-tag') {
      copyDirRecursive(baselineFolder, targetFolder);
      const src = fs.readFileSync(dockerfilePath, 'utf8');
      fs.writeFileSync(
        dockerfilePath,
        src.replace('FROM node:22.14.0-alpine AS runtime', 'FROM node:latest AS runtime # Faille injectée : tag non figé'),
        'utf8'
      );
      return res.json({
        ok: true,
        scenarioId,
        targetFile: 'Dockerfile',
        recommendedAction: 'audit-dockerfile',
        message: 'Tag flottant FROM node:latest injecté dans Dockerfile — lancez l’Audit Sécurité pour voir la règle #1 bloquer le build !',
      });
    }

    if (scenarioId === 'inject-root-user') {
      copyDirRecursive(baselineFolder, targetFolder);
      const src = fs.readFileSync(dockerfilePath, 'utf8');
      fs.writeFileSync(
        dockerfilePath,
        src.replace('USER appuser', '# USER appuser (Désactivé volontairement : le conteneur tourne en root !)'),
        'utf8'
      );
      return res.json({
        ok: true,
        scenarioId,
        targetFile: 'Dockerfile',
        recommendedAction: 'audit-dockerfile',
        message: 'Instruction USER appuser commentée dans Dockerfile — le conteneur tournerait en administrateur root ! Lancez l’Audit Sécurité.',
      });
    }

    if (scenarioId === 'inject-env-secret') {
      copyDirRecursive(baselineFolder, targetFolder);
      const src = fs.readFileSync(dockerfilePath, 'utf8');
      fs.writeFileSync(
        dockerfilePath,
        src.replace(
          'ENV PORT=8080',
          'ENV PORT=8080\nENV DATABASE_PASSWORD="prod_secret_leak_12345" # Secret gravé en dur dans l’image !'
        ),
        'utf8'
      );
      return res.json({
        ok: true,
        scenarioId,
        targetFile: 'Dockerfile',
        recommendedAction: 'audit-dockerfile',
        message: 'Mot de passe DATABASE_PASSWORD gravé en dur dans ENV du Dockerfile — lancez l’Audit Sécurité pour voir la règle #6 le bloquer !',
      });
    }

    if (scenarioId === 'tamper-artifact') {
      if (!fs.existsSync(archivePath)) {
        spawnSync(process.execPath, [path.join(targetFolder, 'scripts', 'build-release.js')], {
          cwd: __dirname,
          encoding: 'utf8',
        });
      }
      fs.appendFileSync(archivePath, Buffer.from('\n'));
      return res.json({
        ok: true,
        scenarioId,
        targetFile: null,
        recommendedAction: 'verify-checksum',
        message: '1 octet parasite a été ajouté à pulse-order-api-1.0.0.tar.gz après sa fabrication ! Lancez "3. Vérifier l\'intégrité SHA-256" pour voir sha256sum détecter l\'altération.',
      });
    }

    return res.status(404).json({ error: `Scénario Jour 3 inconnu : ${scenarioId}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Live Git Lab Endpoints (Day 1 Real Repository)
app.get('/api/git-lab/state', (_req, res) => {
  try {
    res.json(getLiveGitState());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/git-lab/file', (req, res) => {
  try {
    ensureLiveGitRepo();
    const relPath = String(req.query.path || 'src/config.js');
    if (relPath === '.git' || relPath.startsWith('.git/') || relPath.startsWith('.git\\')) {
      return res.status(400).json({ error: 'Direct editing of internal .git metadata is blocked' });
    }
    const resolved = resolveSafePath(STUDENT_REPO, relPath);
    if (!fs.existsSync(resolved)) {
      return res.status(404).json({ error: `File not found in live repo: ${relPath}` });
    }
    const content = fs.readFileSync(resolved, 'utf8');
    res.json({
      path: relPath,
      content,
      hasConflictMarkers: /^(<<<<<<<|=======|>>>>>>>)/m.test(content),
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/git-lab/file', (req, res) => {
  try {
    ensureLiveGitRepo();
    const { path: relPath, content } = req.body || {};
    if (!relPath || typeof content !== 'string') {
      return res.status(400).json({ error: 'Both file path and string content are required' });
    }
    const normalized = relPath.replace(/^\/+/, '');
    if (normalized === '.git' || normalized.startsWith('.git/') || normalized.startsWith('.git\\')) {
      return res.status(400).json({ error: 'Cannot write directly inside .git/' });
    }
    const resolved = resolveSafePath(STUDENT_REPO, normalized);
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    fs.writeFileSync(resolved, content, 'utf8');

    res.json({
      saved: true,
      path: normalized,
      gitState: getLiveGitState(),
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/git-lab/exec', (req, res) => {
  try {
    ensureLiveGitRepo();
    const rawCommand = String(req.body?.command || '').trim();
    const tokens = tokenizeCommand(rawCommand);
    validateInteractiveGitTokens(tokens);

    const startedAt = Date.now();
    const gitArgs = ['-c', 'core.editor=true', '-c', 'color.ui=false', ...tokens.slice(1)];
    const proc = spawnSync('git', gitArgs, {
      cwd: STUDENT_REPO,
      encoding: 'utf8',
      timeout: 15000,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    });

    const durationMs = Date.now() - startedAt;
    const exitCode = proc.status ?? 1;
    const output = [proc.stdout || '', proc.stderr || ''].filter(Boolean).join('');

    if (exitCode === 0 && (tokens[1] === 'commit' || tokens[1] === 'merge' || tokens[1] === 'push')) {
      const progress = loadProgress();
      const prev = progress.days['day-01'] || { completed: false, runs: 0 };
      progress.days['day-01'] = {
        ...prev,
        completed: true,
        runs: (prev.runs || 0) + 1,
        lastStatus: 'passed',
        lastRunAt: new Date().toISOString(),
      };
      saveProgress(progress);
    }

    res.json({
      command: rawCommand,
      exitCode,
      durationMs,
      output: output || `(completed with exit code ${exitCode}, no stdout)`,
      gitState: getLiveGitState(),
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/git-lab/scenario/:scenarioId', (req, res) => {
  try {
    ensureLiveGitRepo();
    const { scenarioId } = req.params;
    const day1Scripts = path.join(__dirname, 'day-01-git-and-version-control', 'scripts');
    const startedAt = Date.now();

    if (scenarioId === 'toggle-hook') {
      const hookDest = path.join(STUDENT_REPO, '.git', 'hooks', 'pre-commit');
      let message = '';
      if (fs.existsSync(hookDest)) {
        fs.unlinkSync(hookDest);
        message = 'Removed .git/hooks/pre-commit from student-repo.';
      } else {
        const hookSrc = path.join(__dirname, 'day-01-git-and-version-control', 'hooks', 'pre-commit.sh');
        fs.copyFileSync(hookSrc, hookDest);
        fs.chmodSync(hookDest, 0o755);
        message = 'Installed day-01 pre-commit secret & syntax gate into student-repo/.git/hooks/pre-commit.';
      }
      return res.json({
        command: `scenario:${scenarioId}`,
        exitCode: 0,
        durationMs: Date.now() - startedAt,
        output: message + '\n',
        gitState: getLiveGitState(),
      });
    }

    const scriptMap = {
      'reset-repo': path.join(day1Scripts, 'setup-live-repo.sh'),
      'trigger-conflict': path.join(day1Scripts, 'trigger-merge-conflict.sh'),
      'teammate-push': path.join(day1Scripts, 'simulate-teammate-push.sh'),
      'gitignore-leak': path.join(day1Scripts, 'scenario-gitignore-leak.sh'),
      'detached-head': path.join(day1Scripts, 'scenario-detached-head.sh'),
    };

    const scriptPath = scriptMap[scenarioId];
    if (!scriptPath) {
      return res.status(404).json({ error: `Unknown Git scenario '${scenarioId}'` });
    }

    const proc = spawnSync('bash', [scriptPath], {
      cwd: __dirname,
      encoding: 'utf8',
      timeout: 20000,
    });

    res.json({
      command: `bash ${path.relative(__dirname, scriptPath)}`,
      exitCode: proc.status ?? 0,
      durationMs: Date.now() - startedAt,
      output: [proc.stdout || '', proc.stderr || ''].filter(Boolean).join(''),
      gitState: getLiveGitState(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Streaming Day Action Runner
app.post('/api/days/:dayId/run/:actionId', (req, res) => {
  const day = DAYS.find((d) => d.id === req.params.dayId);
  if (!day) return res.status(404).json({ error: 'Unknown day ID' });

  const action = day.actions.find((a) => a.id === req.params.actionId);
  if (!action) return res.status(404).json({ error: 'Unknown lab action ID' });

  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('X-Accel-Buffering', 'no');

  const sendEvent = (payload) => {
    res.write(JSON.stringify(payload) + '\n');
  };

  const startedAt = Date.now();
  sendEvent({
    type: 'start',
    dayId: day.id,
    actionId: action.id,
    label: action.label,
    command: action.commandDisplay,
    startedAt: new Date(startedAt).toISOString(),
  });

  const child = spawn(action.cmd, action.args, {
    cwd: __dirname,
    env: { ...process.env, FORCE_COLOR: '0' },
  });

  const killTimer = setTimeout(() => {
    child.kill('SIGTERM');
    sendEvent({
      type: 'chunk',
      stream: 'stderr',
      text: '\n[TIMEOUT] Command exceeded 30s execution limit and was terminated.\n',
    });
  }, 30000);

  child.stdout.on('data', (chunk) => {
    sendEvent({ type: 'chunk', stream: 'stdout', text: chunk.toString() });
  });

  child.stderr.on('data', (chunk) => {
    sendEvent({ type: 'chunk', stream: 'stderr', text: chunk.toString() });
  });

  child.on('error', (err) => {
    clearTimeout(killTimer);
    sendEvent({ type: 'chunk', stream: 'stderr', text: `\n[SPAWN ERROR] ${err.message}\n` });
    sendEvent({
      type: 'exit',
      exitCode: 1,
      durationMs: Date.now() - startedAt,
    });
    res.end();
  });

  child.on('close', (code) => {
    clearTimeout(killTimer);
    const exitCode = code ?? 1;
    const durationMs = Date.now() - startedAt;

    const progress = loadProgress();
    const prev = progress.days[day.id] || { completed: false, runs: 0, lastStatus: 'idle' };
    const passed = exitCode === 0;

    progress.days[day.id] = {
      completed: prev.completed || (passed && Boolean(action.marksDayComplete)),
      runs: (prev.runs || 0) + 1,
      lastActionId: action.id,
      lastActionLabel: action.label,
      lastStatus: passed ? 'passed' : 'failed',
      lastDurationMs: durationMs,
      lastRunAt: new Date().toISOString(),
    };
    saveProgress(progress);

    sendEvent({
      type: 'exit',
      exitCode,
      passed,
      durationMs,
      dayProgress: progress.days[day.id],
      telemetry: getRuntimeTelemetry(),
    });
    res.end();
  });
});

const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(PORT, HOST, () => {
  console.log(`5-Day CI/CD Bootcamp server running at http://localhost:${PORT}`);
});
