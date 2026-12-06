import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dayDir = path.resolve(__dirname, '..');
const rootDir = path.resolve(dayDir, '..');
const outDir = path.join(rootDir, '.artifacts', 'day-03');

fs.mkdirSync(outDir, { recursive: true });

let gitSha = 'uncommitted-worktree';
try {
  gitSha = execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
    cwd: rootDir,
    stdio: ['ignore', 'pipe', 'ignore'],
  })
    .toString()
    .trim();
} catch {
  // Ignore if not a git repo
}

const version = `1.0.0+${gitSha}`;
const archiveName = `pulse-order-api-1.0.0.tar.gz`;
const archivePath = path.join(outDir, archiveName);

console.log(`==> 1. Empaquetage de l'artefact immuable : ${archiveName}`);
execFileSync('tar', ['-czf', archivePath, '-C', dayDir, 'src', 'Dockerfile', '.dockerignore']);

const buffer = fs.readFileSync(archivePath);
const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

const checksumLine = `${sha256}  ${archiveName}\n`;
const checksumFile = path.join(outDir, 'sha256sums.txt');
fs.writeFileSync(checksumFile, checksumLine);

const manifest = {
  artifact: archiveName,
  version,
  gitCommit: gitSha,
  builtAt: new Date().toISOString(),
  sizeBytes: buffer.length,
  sha256,
  contents: ['src/service.js', 'Dockerfile', '.dockerignore'],
};

const manifestPath = path.join(outDir, 'build-manifest.json');
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

// Génération d'un SBOM (Software Bill of Materials) réel basé sur package.json & Node
const rootPkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const sbom = {
  bomFormat: 'Bootcamp-SBOM-v1',
  generatedAt: new Date().toISOString(),
  component: {
    name: 'pulse-order-api',
    version,
    runtime: `nodejs ${process.version}`,
    artifactSha256: sha256,
  },
  dependencies: Object.entries(rootPkg.dependencies || {}).map(([name, range]) => ({
    name,
    versionRange: range,
    scope: 'runtime',
  })),
};

const sbomPath = path.join(outDir, 'sbom.json');
fs.writeFileSync(sbomPath, JSON.stringify(sbom, null, 2));

console.log('==> 2. Vérification cryptographique via sha256sum -c...');
const verifyOut = execFileSync('sha256sum', ['-c', 'sha256sums.txt'], { cwd: outDir })
  .toString()
  .trim();
console.log(`    ${verifyOut}`);

console.log(`==> 3. SBOM généré (.artifacts/day-03/sbom.json) : ${sbom.dependencies.length} dépendances recensées.`);
console.log('\n==> Manifeste de Provenance (.artifacts/day-03/build-manifest.json) :');
console.log(JSON.stringify(manifest, null, 2));
