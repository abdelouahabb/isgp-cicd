import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DAYS = [
  {
    id: 'day-01',
    dayNumber: 1,
    folder: 'day-01-git-and-version-control',
    defaultFile: 'COURS_COMPLET_GIT_FR.md',
  },
  {
    id: 'day-02',
    dayNumber: 2,
    folder: 'day-02-continuous-integration',
    defaultFile: 'COURS_COMPLET_CI_FR.md',
  },
  {
    id: 'day-03',
    dayNumber: 3,
    folder: 'day-03-build-and-artifacts',
    defaultFile: 'COURS_COMPLET_BUILD_DOCKER_FR.md',
  },
  {
    id: 'day-04',
    dayNumber: 4,
    folder: 'day-04-pipeline-orchestration',
    defaultFile: 'COURS_COMPLET_PIPELINES_FR.md',
  },
  {
    id: 'day-05',
    dayNumber: 5,
    folder: 'day-05-cd-release-and-rollback',
    defaultFile: 'COURS_COMPLET_CD_DEPLOIEMENT_FR.md',
  },
  {
    id: 'addendum',
    dayNumber: 6,
    folder: 'addendum-companion-course',
    defaultFile: '01_SCRIPTING_SHELL_BASH_FR.md',
  },
];

const IGNORED_NAMES = new Set(['__pycache__', '.venv', '.pytest_cache', '.ruff_cache', 'node_modules']);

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
    if (IGNORED_NAMES.has(entry.name) || entry.name.endsWith('.pyc')) {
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

function resolveSafePath(rootDir, relFilePath) {
  if (!relFilePath || typeof relFilePath !== 'string') {
    throw new Error('Paramètre path manquant');
  }
  const resolvedRoot = path.resolve(rootDir);
  const resolved = path.resolve(resolvedRoot, relFilePath);
  if (resolved !== resolvedRoot && !resolved.startsWith(resolvedRoot + path.sep)) {
    throw new Error('Accès en dehors du dossier du jour interdit');
  }
  return resolved;
}

const app = express();

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    nodeVersion: process.version,
    workspace: __dirname,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/curriculum', (_req, res) => {
  const daysPayload = DAYS.map((day) => {
    const dayRoot = path.join(__dirname, day.folder);
    return {
      ...day,
      files: listFilesRecursive(dayRoot),
    };
  });

  res.json({
    bootcampTitle: 'Bootcamp DevOps & CI/CD en 5 Jours',
    days: daysPayload,
  });
});

app.get('/api/days/:dayId/file', (req, res) => {
  const day = DAYS.find((d) => d.id === req.params.dayId);
  if (!day) return res.status(404).json({ error: 'Jour inconnu' });

  try {
    const relPath = String(req.query.path || day.defaultFile);
    const resolved = resolveSafePath(path.join(__dirname, day.folder), relPath);
    if (!fs.existsSync(resolved)) {
      return res.status(404).json({ error: `Fichier introuvable : ${relPath}` });
    }
    res.json({
      dayId: day.id,
      folder: day.folder,
      path: relPath,
      content: fs.readFileSync(resolved, 'utf8'),
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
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
