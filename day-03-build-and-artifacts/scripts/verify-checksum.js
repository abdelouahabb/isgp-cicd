import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..');
const outDir = path.join(rootDir, '.artifacts', 'day-03');
const checksumFile = path.join(outDir, 'sha256sums.txt');

console.log('==================================================');
console.log('[Vérification Intégrité] Contrôle SHA-256');
console.log('==================================================');

if (!fs.existsSync(checksumFile)) {
  console.error('[ERREUR] Aucun artefact trouvé. Exécutez d’abord "Construire & Vérifier l\'Artefact".');
  process.exit(1);
}

console.log('Empreinte attendue (sha256sums.txt) :');
console.log('  ' + fs.readFileSync(checksumFile, 'utf8').trim());

const proc = spawnSync('sha256sum', ['-c', 'sha256sums.txt'], {
  cwd: outDir,
  encoding: 'utf8',
});

if (proc.stdout) process.stdout.write(proc.stdout);
if (proc.stderr) process.stderr.write(proc.stderr);

if (proc.status !== 0) {
  console.error('\n[ALERTE INTÉGRITÉ] L’archive .tar.gz a été modifiée ou corrompue après le build ! Déploiement bloqué.');
  process.exit(1);
}

console.log('\n[INTÉGRITÉ CONFIRMÉE] L’artefact correspond exactement octet pour octet à son empreinte SHA-256.');
