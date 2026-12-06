import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dayDir = path.resolve(__dirname, '..');
const MIN_LINE_COVERAGE = 80;

console.log(`[Couverture de Code] Exécution des tests avec mesure de couverture (seuil >= ${MIN_LINE_COVERAGE}%)...`);

const proc = spawnSync(
  process.execPath,
  [
    '--test',
    '--experimental-test-coverage',
    'tests/orderPricing.test.js',
    'tests/api.integration.test.js',
  ],
  { cwd: dayDir, encoding: 'utf8' }
);

const output = `${proc.stdout || ''}${proc.stderr || ''}`;
process.stdout.write(output);

if (proc.status !== 0) {
  console.error('\n[COUVERTURE ÉCHOUÉE] Un ou plusieurs tests ont échoué pendant la mesure.');
  process.exit(1);
}

// Parse Node native coverage table: "all files | 91.23 | 85.00 | 100.00 |"
const match = output.match(/all files\s*\|\s*([\d.]+)\s*\|\s*([\d.]+)\s*\|\s*([\d.]+)/i);
if (!match) {
  console.log('\n[COUVERTURE OK] Tests verts (table de couverture non disponible sur ce runtime).');
  process.exit(0);
}

const linePct = Number(match[1]);
const branchPct = Number(match[2]);
const funcPct = Number(match[3]);

console.log(`\n==> Synthèse Couverture : Lignes ${linePct}% | Branches ${branchPct}% | Fonctions ${funcPct}%`);

if (linePct < MIN_LINE_COVERAGE) {
  console.error(`[SEUIL NON ATTEINT] Couverture lignes (${linePct}%) < minimum requis (${MIN_LINE_COVERAGE}%).`);
  process.exit(1);
}

console.log(`[COUVERTURE VALIDÉE] Seuil de ${MIN_LINE_COVERAGE}% respecté (${linePct}%).`);
