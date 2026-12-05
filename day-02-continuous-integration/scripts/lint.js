import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dayDir = path.resolve(__dirname, '..');
const filesToCheck = [
  path.join(dayDir, 'src', 'orderPricing.js'),
  path.join(dayDir, 'tests', 'orderPricing.test.js'),
];

console.log('[Static Linter] Inspecting Day 2 JavaScript modules...');

let issues = 0;

for (const filePath of filesToCheck) {
  const relName = path.relative(dayDir, filePath);
  const source = fs.readFileSync(filePath, 'utf8');

  try {
    execFileSync(process.execPath, ['--check', filePath], { stdio: 'pipe' });
  } catch (err) {
    console.error(`  [ERROR] ${relName}: Syntax error:\n${err.stderr?.toString() || err.message}`);
    issues++;
    continue;
  }

  const lines = source.split('\n');
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('//')) return;

    if (/\bdebugger\b/.test(trimmed)) {
      console.error(`  [ERROR] ${relName}:${idx + 1} Forbidden 'debugger' statement found.`);
      issues++;
    }
    if (/\beval\s*\(/.test(trimmed)) {
      console.error(`  [ERROR] ${relName}:${idx + 1} Unsafe 'eval()' call found.`);
      issues++;
    }
    if (/\bvar\s+/.test(trimmed)) {
      console.error(`  [ERROR] ${relName}:${idx + 1} Legacy 'var' keyword found; use 'const' or 'let'.`);
      issues++;
    }
  });

  console.log(`  [OK] Checked ${relName} (${lines.length} lines)`);
}

if (issues > 0) {
  console.error(`\n[LINT FAILED] ${issues} policy violation(s) detected.`);
  process.exit(1);
}

console.log('\n[LINT PASSED] Zero static analysis violations.');
