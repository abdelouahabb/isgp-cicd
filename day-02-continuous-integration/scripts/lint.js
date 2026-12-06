import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dayDir = path.resolve(__dirname, '..');
const filesToCheck = [
  path.join(dayDir, 'src', 'orderPricing.js'),
  path.join(dayDir, 'src', 'apiServer.js'),
  path.join(dayDir, 'tests', 'orderPricing.test.js'),
  path.join(dayDir, 'tests', 'api.integration.test.js'),
];

console.log('[Linter Statique] Analyse des modules JavaScript du Jour 2...');

let issues = 0;

for (const filePath of filesToCheck) {
  if (!fs.existsSync(filePath)) continue;
  const relName = path.relative(dayDir, filePath);
  const source = fs.readFileSync(filePath, 'utf8');

  try {
    execFileSync(process.execPath, ['--check', filePath], { stdio: 'pipe' });
  } catch (err) {
    console.error(`  [ERREUR] ${relName}: Faute de syntaxe :\n${err.stderr?.toString() || err.message}`);
    issues++;
    continue;
  }

  const lines = source.split('\n');
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('//')) return;

    if (/\bdebugger\b/.test(trimmed)) {
      console.error(`  [ERREUR] ${relName}:${idx + 1} Instruction 'debugger' interdite en production.`);
      issues++;
    }
    if (/\beval\s*\(/.test(trimmed)) {
      console.error(`  [ERREUR] ${relName}:${idx + 1} Appel 'eval()' dangereux détecté.`);
      issues++;
    }
    if (/\bvar\s+/.test(trimmed)) {
      console.error(`  [ERREUR] ${relName}:${idx + 1} Mot-clé obsolète 'var' détecté ; utilisez 'const' ou 'let'.`);
      issues++;
    }
  });

  console.log(`  [OK] ${relName} (${lines.length} lignes)`);
}

if (issues > 0) {
  console.error(`\n[LINT ÉCHOUÉ] ${issues} violation(s) détectée(s).`);
  process.exit(1);
}

console.log('\n[LINT RÉUSSI] Zéro anomalie statique détectée.');
