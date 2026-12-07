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
    '--exclude=*.md',
    '-czf',
    '-',
    '-C',
    isFlat ? dayRoot : __dirname,
    isFlat ? '.' : day.folder,
  ];

  const tar = spawn('tar', tarArgs);

  tar.stdout.pipe(res);
  tar.on('error', () => {
    if (!res.headersSent) res.status(500).json({ error: 'Échec de génération tar.gz' });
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

const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(`5-Day CI/CD Bootcamp server running at http://localhost:${PORT}`);
});
