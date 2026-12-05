import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dayDir = path.resolve(__dirname, '..');
const rootDir = path.resolve(dayDir, '..');
const specPath = path.join(dayDir, 'pipeline-spec.yml');
const reportDir = path.join(rootDir, '.artifacts', 'day-04');

fs.mkdirSync(reportDir, { recursive: true });

const spec = YAML.parse(fs.readFileSync(specPath, 'utf8'));
const stageResults = [];
const pipelineStart = Date.now();
let pipelineFailed = false;

console.log(`==================================================`);
console.log(`Executing Pipeline: ${spec.pipeline}`);
console.log(`Total Stages: ${spec.stages.length} | Fail-Fast: ${Boolean(spec.failFast)}`);
console.log(`==================================================`);

for (const stage of spec.stages) {
  if (pipelineFailed && spec.failFast) {
    console.log(`\n[STAGE_SKIP] ${stage.name} (skipped due to previous failure)`);
    stageResults.push({ id: stage.id, name: stage.name, status: 'skipped', durationMs: 0 });
    continue;
  }

  console.log(`\n[STAGE_START] ${stage.name}`);
  console.log(`  $ ${stage.command}`);
  const start = Date.now();

  const proc = spawnSync('bash', ['-c', stage.command], {
    cwd: rootDir,
    encoding: 'utf8',
  });

  const durationMs = Date.now() - start;
  if (proc.stdout) process.stdout.write(proc.stdout);
  if (proc.stderr) process.stderr.write(proc.stderr);

  if (proc.status === 0) {
    console.log(`[STAGE_PASS] ${stage.name} (${durationMs}ms)`);
    stageResults.push({ id: stage.id, name: stage.name, status: 'passed', durationMs });
  } else {
    console.error(`[STAGE_FAIL] ${stage.name} exited with code ${proc.status} (${durationMs}ms)`);
    stageResults.push({ id: stage.id, name: stage.name, status: 'failed', durationMs, exitCode: proc.status });
    pipelineFailed = true;
  }
}

const totalDurationMs = Date.now() - pipelineStart;
const report = {
  pipeline: spec.pipeline,
  status: pipelineFailed ? 'failed' : 'passed',
  executedAt: new Date().toISOString(),
  totalDurationMs,
  stages: stageResults,
};

const reportPath = path.join(reportDir, 'pipeline-run-report.json');
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

console.log('\n==================================================');
console.log(`Pipeline Summary (${totalDurationMs}ms): ${report.status.toUpperCase()}`);
for (const s of stageResults) {
  console.log(`  - ${s.name}: ${s.status.toUpperCase()} (${s.durationMs}ms)`);
}
console.log('==================================================');

process.exit(pipelineFailed ? 1 : 0);
