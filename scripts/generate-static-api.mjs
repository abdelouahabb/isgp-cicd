#!/usr/bin/env node
// Generates static JSON endpoints, .tar.gz day bundles, .nojekyll, and 404.html inside dist/
// so the entire bootcamp runs identically on GitHub Pages static hosting and Express server.js.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = process.argv[2] ? path.resolve(process.argv[2]) : path.join(ROOT, 'dist');

const DAYS = [
  {
    id: 'day-01',
    dayNumber: 1,
    folder: 'day-01-git-and-version-control',
    defaultFile: 'src/config.py',
  },
  {
    id: 'day-02',
    dayNumber: 2,
    folder: 'day-02-continuous-integration',
    defaultFile: 'src/app.py',
  },
  {
    id: 'day-03',
    dayNumber: 3,
    folder: 'day-03-build-and-artifacts',
    defaultFile: 'Dockerfile',
  },
  {
    id: 'day-04',
    dayNumber: 4,
    folder: 'day-04-pipeline-orchestration',
    defaultFile: 'Jenkinsfile',
  },
  {
    id: 'day-05',
    dayNumber: 5,
    folder: 'day-05-cd-release-and-rollback',
    defaultFile: 'scripts/deploy-blue-green.sh',
  },
  {
    id: 'addendum',
    dayNumber: 6,
    folder: 'addendum-companion-course',
    defaultFile: '',
  },
];

const IGNORED_NAMES = new Set([
  '__pycache__',
  '.venv',
  '.pytest_cache',
  '.ruff_cache',
  '.coverage',
  'coverage.xml',
  'junit-report.xml',
  'node_modules',
]);

const TAR_EXCLUDES = [
  '--exclude=__pycache__',
  '--exclude=*.pyc',
  '--exclude=.venv',
  '--exclude=.pytest_cache',
  '--exclude=.ruff_cache',
  '--exclude=.coverage',
  '--exclude=coverage.xml',
  '--exclude=junit-report.xml',
  '--exclude=node_modules',
  '--exclude=*.md',
];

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
    if (
      IGNORED_NAMES.has(entry.name) ||
      entry.name.endsWith('.pyc') ||
      entry.name.endsWith('.md')
    ) {
      continue;
    }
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

const staticApiDir = path.join(OUT_DIR, 'static-api');
const daysDir = path.join(staticApiDir, 'days');
const bundlesDir = path.join(staticApiDir, 'bundles');

fs.mkdirSync(daysDir, { recursive: true });
fs.mkdirSync(bundlesDir, { recursive: true });

// 1. Write .nojekyll so GitHub Pages serves dotfiles and underscore paths untouched
fs.writeFileSync(path.join(OUT_DIR, '.nojekyll'), '', 'utf8');

// 2. Copy dist/index.html -> dist/404.html if index.html exists
const indexHtmlPath = path.join(OUT_DIR, 'index.html');
if (fs.existsSync(indexHtmlPath)) {
  fs.copyFileSync(indexHtmlPath, path.join(OUT_DIR, '404.html'));
}

// 2b. Publish prepare-golden-vm.sh at dist/prepare-golden-vm.sh for 1-command instructor curl
const goldenVmScript = path.join(ROOT, 'scripts/prepare-golden-vm.sh');
if (fs.existsSync(goldenVmScript)) {
  fs.copyFileSync(goldenVmScript, path.join(OUT_DIR, 'prepare-golden-vm.sh'));
}

// 3. Build curriculum.json, days/<dayId>.json, and bundles/*.tar.gz
const daysPayload = [];
let archiveCount = 0;
let embeddedFileCount = 0;

for (const day of DAYS) {
  const dayRoot = path.join(ROOT, day.folder);
  const listedFiles = listFilesRecursive(dayRoot);

  daysPayload.push({
    ...day,
    files: listedFiles,
  });

  const fileContentsMap = {};
  for (const fileMeta of listedFiles) {
    const absFile = path.join(dayRoot, fileMeta.path);
    fileContentsMap[fileMeta.path] = fs.readFileSync(absFile, 'utf8');
    embeddedFileCount += 1;
  }

  fs.writeFileSync(
    path.join(daysDir, `${day.id}.json`),
    JSON.stringify(
      {
        dayId: day.id,
        folder: day.folder,
        defaultFile: day.defaultFile,
        files: fileContentsMap,
      },
      null,
      2
    ),
    'utf8'
  );

  if (day.id !== 'addendum' && fs.existsSync(dayRoot)) {
    const nestedArchivePath = path.join(bundlesDir, `${day.folder}.tar.gz`);
    const flatArchivePath = path.join(bundlesDir, `${day.id}-flat.tar.gz`);

    execFileSync('tar', [...TAR_EXCLUDES, '-czf', nestedArchivePath, '-C', ROOT, day.folder]);
    execFileSync('tar', [...TAR_EXCLUDES, '-czf', flatArchivePath, '-C', dayRoot, '.']);
    archiveCount += 2;
  }
}

fs.writeFileSync(
  path.join(staticApiDir, 'curriculum.json'),
  JSON.stringify(
    {
      bootcampTitle: 'Bootcamp DevOps & CI/CD en 5 Jours',
      staticMode: true,
      days: daysPayload,
    },
    null,
    2
  ),
  'utf8'
);

console.log(
  `Generated static API in ${OUT_DIR}: curriculum.json, ${DAYS.length} day JSON bundles (${embeddedFileCount} files), and ${archiveCount} tar.gz archives.`
);
