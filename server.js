import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RUNTIME_DIR = path.join(__dirname, '.runtime');
const BASELINE_DIR = path.join(RUNTIME_DIR, 'baseline');
const PROGRESS_FILE = path.join(RUNTIME_DIR, 'bootcamp-progress.json');
const DAY5_STATE_FILE = path.join(RUNTIME_DIR, 'day-05-deployments.json');
const ARTIFACTS_DIR = path.join(__dirname, '.artifacts');

fs.mkdirSync(RUNTIME_DIR, { recursive: true });
fs.mkdirSync(BASELINE_DIR, { recursive: true });

const DAYS = [
  {
    id: 'day-01',
    dayNumber: 1,
    folder: 'day-01-git-and-version-control',
    phase: 'Source Control',
    title: 'DevOps Culture, Git Branches & Pre-Commit Hooks',
    subtitle: 'Shift quality left before bad code or leaked secrets ever enter version history.',
    whyItMatters:
      'In traditional teams, developers wrote code for weeks and threw it over the wall to Operations. DevOps starts at the very first commit: isolated feature branches keep main deployable, and automated pre-commit hooks catch syntax errors, merge conflicts, and leaked API secrets locally in milliseconds.',
    defaultFile: 'src/app.js',
    keyConcepts: [
      {
        term: 'Trunk & Feature Branches',
        explanation: 'Developers branch off main (e.g., feature/health-probe), validate changes in isolation, and merge cleanly.',
      },
      {
        term: 'Shift-Left Security',
        explanation: 'Catching hardcoded credentials or broken syntax before git commit costs 100x less than fixing a leaked production key.',
      },
      {
        term: 'Git Hooks (.git/hooks/pre-commit)',
        explanation: 'Executable scripts triggered automatically by Git before recording a commit; non-zero exit codes block the commit.',
      },
    ],
    exercises: [
      'Run "Pre-Commit Quality Gate" and confirm src/app.js passes all 3 checks.',
      'Open src/app.js in the editor, add `const API_SECRET = "sk_live_99887766";`, click Save File, and re-run the Pre-Commit Gate to watch it block the leaked credential.',
      'Click Reset Day Files (or remove the secret) and run "Execute Git Feature-Branch Sandbox" to create a real Git repo, branch, commit, and merge graph.',
    ],
    actions: [
      {
        id: 'pre-commit-check',
        label: 'Run Pre-Commit Quality Gate',
        description: 'Scans Day 1 src/ for merge markers, hardcoded secrets, and JS syntax.',
        commandDisplay: 'bash day-01-git-and-version-control/hooks/pre-commit.sh',
        cmd: 'bash',
        args: ['day-01-git-and-version-control/hooks/pre-commit.sh'],
        expectFailureDemo: false,
      },
      {
        id: 'git-sandbox-lab',
        label: 'Execute Git Feature-Branch Sandbox',
        description: 'Initializes a real Git repo in .sandbox/day-01-repo, installs hooks, branches, and merges.',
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
      'Fix the regression (or click Reset Day Files) and re-run the CI Gate until all tests pass.',
    ],
    actions: [
      {
        id: 'run-linter',
        label: 'Run Static Linter',
        description: 'Checks syntax and code-quality rules on Day 2 modules.',
        commandDisplay: 'node day-02-continuous-integration/scripts/lint.js',
        cmd: process.execPath,
        args: ['day-02-continuous-integration/scripts/lint.js'],
      },
      {
        id: 'run-unit-tests',
        label: 'Run Unit Test Suite',
        description: 'Executes automated pricing & edge-case tests with node --test.',
        commandDisplay: 'node --test day-02-continuous-integration/tests/orderPricing.test.js',
        cmd: process.execPath,
        args: ['--test', 'day-02-continuous-integration/tests/orderPricing.test.js'],
      },
      {
        id: 'run-ci-gate',
        label: 'Run Full Day 2 CI Gate',
        description: 'Runs Stage 1 (Static Lint) followed by Stage 2 (Unit Tests).',
        commandDisplay: 'bash day-02-continuous-integration/scripts/ci-gate.sh',
        cmd: 'bash',
        args: ['day-02-continuous-integration/scripts/ci-gate.sh'],
        marksDayComplete: true,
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
      'Restore the pinned tag and run "Build & Checksum Release Artifact" to generate a real .tar.gz bundle and build-manifest.json.',
    ],
    actions: [
      {
        id: 'audit-dockerfile',
        label: 'Audit Dockerfile Security',
        description: 'Audits base image pinning, non-root USER, HEALTHCHECK, exec CMD, and .dockerignore.',
        commandDisplay: 'node day-03-build-and-artifacts/scripts/audit-dockerfile.js',
        cmd: process.execPath,
        args: ['day-03-build-and-artifacts/scripts/audit-dockerfile.js'],
      },
      {
        id: 'build-artifact',
        label: 'Build & Verify Release Artifact',
        description: 'Creates pulse-order-api-1.0.0.tar.gz, SHA-256 digest, and provenance manifest.',
        commandDisplay: 'node day-03-build-and-artifacts/scripts/build-release.js',
        cmd: process.execPath,
        args: ['day-03-build-and-artifacts/scripts/build-release.js'],
        marksDayComplete: true,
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
      'Run "Execute Multi-Stage Pipeline" to run all 4 stages end-to-end and inspect per-stage timings.',
    ],
    actions: [
      {
        id: 'validate-workflow',
        label: 'Validate Workflow YAML',
        description: 'Parses and audits GitHub Actions YAML and local pipeline-spec.yml.',
        commandDisplay: 'node day-04-pipeline-orchestration/scripts/validate-pipeline.js',
        cmd: process.execPath,
        args: ['day-04-pipeline-orchestration/scripts/validate-pipeline.js'],
      },
      {
        id: 'execute-pipeline',
        label: 'Execute 4-Stage Pipeline',
        description: 'Runs Pre-Commit -> Lint & Unit Tests -> Container Audit -> Artifact Build.',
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
        label: 'Deploy Baseline v1.0.0',
        description: 'Boots v1.0.0 HTTP server, runs live probes, and sets active release to v1.0.0.',
        commandDisplay: 'node day-05-cd-release-and-rollback/scripts/deploy-controller.js v1.0.0',
        cmd: process.execPath,
        args: ['day-05-cd-release-and-rollback/scripts/deploy-controller.js', 'v1.0.0'],
      },
      {
        id: 'deploy-v1-1',
        label: 'Deploy Release v1.1.0',
        description: 'Promotes feature release v1.1.0 after verifying live HTTP health & order probes.',
        commandDisplay: 'node day-05-cd-release-and-rollback/scripts/deploy-controller.js v1.1.0',
        cmd: process.execPath,
        args: ['day-05-cd-release-and-rollback/scripts/deploy-controller.js', 'v1.1.0'],
        marksDayComplete: true,
      },
      {
        id: 'deploy-v2-canary',
        label: 'Deploy Canary v2.0.0',
        description: 'Tests v2.0.0-canary: triggers auto-rollback if broken, or promotes once fixed!',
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
    }
  }
}

function ensureBaselines() {
  for (const day of DAYS) {
    const srcFolder = path.join(__dirname, day.folder);
    const baselineFolder = path.join(BASELINE_DIR, day.folder);
    if (fs.existsSync(srcFolder) && !fs.existsSync(baselineFolder)) {
      copyDirRecursive(srcFolder, baselineFolder);
    }
  }
}

ensureBaselines();

function listFilesRecursive(baseDir, currentRel = '') {
  const results = [];
  const fullDir = path.join(baseDir, currentRel);
  if (!fs.existsSync(fullDir)) return results;

  const entries = fs.readdirSync(fullDir, { withFileTypes: true }).sort((a, b) => {
    if (a.isDirectory() && !b.isDirectory()) return -1;
    if (!a.isDirectory() && b.isDirectory()) return 1;
    return a.name.localeCompare(b.name);
  });

  for (const entry of entries) {
    const relPath = currentRel ? path.posix.join(currentRel, entry.name) : entry.name;
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(baseDir, relPath));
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

function resolveSafeDayFile(day, relFilePath) {
  if (!relFilePath || typeof relFilePath !== 'string') {
    throw new Error('Missing file path parameter');
  }
  const dayRoot = path.resolve(__dirname, day.folder);
  const resolved = path.resolve(dayRoot, relFilePath);
  if (resolved !== dayRoot && !resolved.startsWith(dayRoot + path.sep)) {
    throw new Error('Path traversal outside day directory is forbidden');
  }
  return { dayRoot, resolved };
}

function getRuntimeTelemetry() {
  return {
    day3Manifest: readJsonSafe(path.join(ARTIFACTS_DIR, 'day-03', 'build-manifest.json'), null),
    day4Report: readJsonSafe(path.join(ARTIFACTS_DIR, 'day-04', 'pipeline-run-report.json'), null),
    day5Deployments: readJsonSafe(DAY5_STATE_FILE, { activeVersion: 'v1.0.0', history: [] }),
  };
}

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
        modified = fs.readFileSync(path.join(dayRoot, f.path), 'utf8') !== fs.readFileSync(baseFile, 'utf8');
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

app.get('/api/days/:dayId/file', (req, res) => {
  const day = DAYS.find((d) => d.id === req.params.dayId);
  if (!day) return res.status(404).json({ error: 'Unknown day ID' });

  try {
    const relPath = String(req.query.path || day.defaultFile);
    const { resolved } = resolveSafeDayFile(day, relPath);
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
    const { resolved } = resolveSafeDayFile(day, relPath);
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
