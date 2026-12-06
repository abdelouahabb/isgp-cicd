import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dayDir = path.resolve(__dirname, '..');
const rootDir = path.resolve(dayDir, '..');
const reportDir = path.join(rootDir, '.artifacts', 'day-02');
fs.mkdirSync(reportDir, { recursive: true });

const stages = [
  {
    id: 'static-lint',
    name: '1. Analyse Statique (Linter)',
    cmd: process.execPath,
    args: ['scripts/lint.js'],
  },
  {
    id: 'unit-tests',
    name: '2. Tests Unitaires (orderPricing)',
    cmd: process.execPath,
    args: ['--test', 'tests/orderPricing.test.js'],
  },
  {
    id: 'integration-tests',
    name: "3. Tests d'Intégration (API HTTP)",
    cmd: process.execPath,
    args: ['--test', 'tests/api.integration.test.js'],
  },
  {
    id: 'coverage-gate',
    name: '4. Portail de Couverture (>= 80%)',
    cmd: process.execPath,
    args: ['scripts/coverage-check.js'],
  },
];

console.log('==================================================');
console.log('Portail CI Complet — Jour 2 (Mode Fail-Fast)');
console.log('==================================================');

const results = [];
let failed = false;
let coverage = null;
const tStart = Date.now();

for (const stage of stages) {
  if (failed) {
    console.log(`\n--> [IGNORÉ / FAIL-FAST] ${stage.name}`);
    results.push({ id: stage.id, name: stage.name, status: 'skipped', durationMs: 0 });
    continue;
  }

  console.log(`\n--> ${stage.name}`);
  const s0 = Date.now();
  const proc = spawnSync(stage.cmd, stage.args, { cwd: dayDir, encoding: 'utf8' });
  const durationMs = Date.now() - s0;

  if (proc.stdout) process.stdout.write(proc.stdout);
  if (proc.stderr) process.stderr.write(proc.stderr);

  if (stage.id === 'coverage-gate') {
    const combined = `${proc.stdout || ''}${proc.stderr || ''}`;
    const m = combined.match(/all files\s*\|\s*([\d.]+)\s*\|\s*([\d.]+)\s*\|\s*([\d.]+)/i);
    if (m) {
      coverage = {
        linesPct: Number(m[1]),
        branchesPct: Number(m[2]),
        funcsPct: Number(m[3]),
      };
    }
  }

  if (proc.status === 0) {
    results.push({ id: stage.id, name: stage.name, status: 'passed', durationMs });
  } else {
    results.push({
      id: stage.id,
      name: stage.name,
      status: 'failed',
      durationMs,
      exitCode: proc.status ?? 1,
    });
    failed = true;
  }
}

const report = {
  executedAt: new Date().toISOString(),
  status: failed ? 'failed' : 'passed',
  totalDurationMs: Date.now() - tStart,
  coverage,
  stages: results,
};

fs.writeFileSync(path.join(reportDir, 'ci-report.json'), JSON.stringify(report, null, 2));

console.log('\n==================================================');
if (failed) {
  console.error(`[CI BLOQUÉ] Une étape a échoué — fusion interdite (${report.totalDurationMs}ms).`);
  console.log('==================================================');
  process.exit(1);
}

console.log(`[CI VERT] Toutes les 4 étapes ont réussi en ${report.totalDurationMs}ms — prêt à fusionner !`);
console.log('==================================================');
