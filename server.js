import express from 'express';
import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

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

function resolveSafePath(rootDir, relFilePath) {
  if (!relFilePath || typeof relFilePath !== 'string' || relFilePath.includes('\0')) {
    throw new Error('Paramètre path invalide ou manquant');
  }
  let decodedPath = relFilePath;
  try {
    decodedPath = decodeURIComponent(relFilePath);
  } catch {
    throw new Error('Encodage du paramètre path invalide');
  }
  if (decodedPath.includes('\0')) {
    throw new Error('Paramètre path invalide');
  }
  const resolvedRoot = path.resolve(rootDir);
  const resolved = path.resolve(resolvedRoot, decodedPath);
  if (!resolved.startsWith(resolvedRoot + path.sep)) {
    throw new Error('Accès en dehors du dossier du jour interdit');
  }
  if (fs.existsSync(resolved)) {
    const realRoot = fs.realpathSync(resolvedRoot);
    const realTarget = fs.realpathSync(resolved);
    if (!realTarget.startsWith(realRoot + path.sep)) {
      throw new Error('Accès par lien symbolique externe interdit');
    }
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
    const rawQueryPath = Array.isArray(req.query.path) ? req.query.path[0] : req.query.path;
    const relPath = String(rawQueryPath || day.defaultFile || '');
    const resolved = resolveSafePath(path.join(__dirname, day.folder), relPath);
    if (!fs.existsSync(resolved)) {
      return res.status(404).json({ error: `Fichier introuvable : ${relPath}` });
    }
    const stat = fs.statSync(resolved);
    if (!stat.isFile()) {
      return res.status(400).json({ error: 'Le chemin demandé doit désigner un fichier régulier' });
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

app.get('/api/days/:dayId/bundle.tar.gz', (req, res) => {
  const day = DAYS.find((d) => d.id === req.params.dayId);
  if (!day || day.id === 'addendum') {
    return res.status(404).json({ error: 'Archive indisponible pour cette section' });
  }
  const dayRoot = path.join(__dirname, day.folder);
  if (!fs.existsSync(dayRoot)) {
    return res.status(404).json({ error: 'Dossier introuvable' });
  }

  const isFlat = String(req.query.flat || '') === '1';
  res.setHeader('Content-Type', 'application/gzip');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${isFlat ? `${day.id}-code` : day.folder}.tar.gz"`
  );

  const tarArgs = [
    '--exclude=__pycache__',
    '--exclude=*.pyc',
    '--exclude=.venv',
    '--exclude=.pytest_cache',
    '--exclude=.ruff_cache',
    '--exclude=node_modules',
    '--exclude=*.md',
    '-czf',
    '-',
    '-C',
    isFlat ? dayRoot : __dirname,
    isFlat ? '.' : day.folder,
  ];

  const tar = spawn('tar', tarArgs, { stdio: ['ignore', 'pipe', 'pipe'] });

  tar.stderr.resume();
  tar.stdout.on('error', () => {
    if (tar.exitCode === null && !tar.killed) tar.kill('SIGTERM');
  });
  tar.stdout.pipe(res);

  const cleanupTar = () => {
    if (tar.exitCode === null && !tar.killed) {
      tar.kill('SIGTERM');
    }
  };
  res.on('close', cleanupTar);

  tar.on('error', () => {
    res.off('close', cleanupTar);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Échec de génération tar.gz' });
    } else if (!res.writableEnded) {
      res.destroy();
    }
  });

  tar.on('close', (code) => {
    res.off('close', cleanupTar);
    if (code !== 0) {
      if (!res.headersSent) {
        res.status(500).json({ error: 'Échec de génération tar.gz' });
      } else if (!res.writableEnded) {
        res.destroy();
      }
    }
  });
});

function checkCliTool(label, bin, args) {
  return new Promise((resolve) => {
    execFile(bin, args, { timeout: 1500 }, (err, stdout, stderr) => {
      if (err) {
        resolve({ label, bin, installed: false, version: '' });
        return;
      }
      const raw = (stdout || stderr || '').trim().split('\n')[0] || 'installé';
      resolve({ label, bin, installed: true, version: raw.slice(0, 90) });
    });
  });
}

function checkLocalTcpPort(name, port, dayHint) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let settled = false;
    const finish = (up) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve({ name, port, up, url: `http://127.0.0.1:${port}`, dayHint });
    };
    socket.setTimeout(450);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
    socket.connect(port, '127.0.0.1');
  });
}

app.get('/api/system-check', async (_req, res) => {
  const nets = os.networkInterfaces();
  const lanIps = [];
  for (const list of Object.values(nets)) {
    for (const iface of list || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        lanIps.push(iface.address);
      }
    }
  }

  const [tools, services] = await Promise.all([
    Promise.all([
      checkCliTool('Git', 'git', ['--version']),
      checkCliTool('Python 3', 'python3', ['--version']),
      checkCliTool('Ruff (Linter AST)', 'ruff', ['--version']),
      checkCliTool('Pytest', 'pytest', ['--version']),
      checkCliTool('Bandit (SAST)', 'bandit', ['--version']),
      checkCliTool('Docker Engine', 'docker', ['--version']),
      checkCliTool('Nginx', 'nginx', ['-v']),
      checkCliTool('Ansible', 'ansible', ['--version']),
      checkCliTool('Trivy (CVE)', 'trivy', ['--version']),
      checkCliTool('HashiCorp Vault CLI', 'vault', ['version']),
      checkCliTool('Minikube', 'minikube', ['version', '--short']),
      checkCliTool('kubectl', 'kubectl', ['version', '--client=true', '--output=yaml']),
    ]),
    Promise.all([
      checkLocalTcpPort('Gitea (Forge Git)', 3000, 'Jour 1 / Addendum'),
      checkLocalTcpPort('Sonatype Nexus (PyPI)', 8081, 'Jour 2 / Addendum'),
      checkLocalTcpPort('SonarQube Community', 9000, 'Jour 2 / Addendum'),
      checkLocalTcpPort('Registry Docker Privé', 5000, 'Jour 3'),
      checkLocalTcpPort('Jenkins LTS', 8090, 'Jour 4'),
      checkLocalTcpPort('HashiCorp Vault', 8200, 'Jour 4'),
      checkLocalTcpPort('PulseOrder Slot Bleu', 8881, 'Jour 5'),
      checkLocalTcpPort('PulseOrder Slot Vert', 8882, 'Jour 5'),
      checkLocalTcpPort('Prometheus', 9090, 'Jour 5'),
      checkLocalTcpPort('Grafana OSS', 3001, 'Jour 5'),
    ]),
  ]);

  res.json({
    hostname: os.hostname(),
    platform: `${os.type()} ${os.release()} (${os.arch()})`,
    lanIps,
    tools,
    services,
    checkedAt: new Date().toISOString(),
  });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Route API introuvable' });
});

app.get('/favicon.ico', (_req, res) => {
  res.status(204).end();
});

const distPath = path.join(__dirname, 'dist');
app.use(
  express.static(distPath, {
    setHeaders(res, filePath) {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  })
);

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  const ext = path.extname(req.path).toLowerCase();
  if (req.path.startsWith('/assets/') || (ext && ext !== '.html')) {
    return res.status(404).type('text/plain').send('Ressource statique introuvable');
  }
  const indexFile = path.join(distPath, 'index.html');
  if (!fs.existsSync(indexFile)) {
    return res.status(503).type('text/plain').send('Build frontend absent (exécutez npm run build)');
  }
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(indexFile);
});

app.use((err, _req, res, _next) => {
  if (err instanceof URIError || err?.status === 400) {
    return res.status(400).json({ error: 'Requête ou URL malformée' });
  }
  res.status(500).json({ error: 'Erreur interne du serveur' });
});

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(`5-Day CI/CD Bootcamp server running at http://localhost:${PORT}`);
});
