import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const checks = [
  { name: 'Day 1 Pre-Commit Check', cmd: 'bash', args: ['day-01-git-and-version-control/hooks/pre-commit.sh'] },
  { name: 'Day 1 Git Branch Sandbox', cmd: 'bash', args: ['day-01-git-and-version-control/scripts/git-workflow-lab.sh'] },
  { name: 'Day 2 CI Gate', cmd: 'bash', args: ['day-02-continuous-integration/scripts/ci-gate.sh'] },
  { name: 'Day 3 Dockerfile Security Audit', cmd: process.execPath, args: ['day-03-build-and-artifacts/scripts/audit-dockerfile.js'] },
  { name: 'Day 3 Build Release Artifact', cmd: process.execPath, args: ['day-03-build-and-artifacts/scripts/build-release.js'] },
  { name: 'Day 4 Validate Workflow YAML', cmd: process.execPath, args: ['day-04-pipeline-orchestration/scripts/validate-pipeline.js'] },
  { name: 'Day 4 Execute Full Pipeline', cmd: process.execPath, args: ['day-04-pipeline-orchestration/scripts/execute-pipeline.js'] },
  { name: 'Day 5 Deploy v1.1.0', cmd: process.execPath, args: ['day-05-cd-release-and-rollback/scripts/deploy-controller.js', 'v1.1.0'] },
  {
    name: 'Day 5 Canary v2.0.0 Auto-Rollback Verification',
    cmd: process.execPath,
    args: ['day-05-cd-release-and-rollback/scripts/deploy-controller.js', 'v2.0.0-canary'],
    expectNonZero: true,
  },
];

for (const c of checks) {
  console.log(`\n=== Verifying: ${c.name} ===`);
  const res = spawnSync(c.cmd, c.args, { cwd: rootDir, encoding: 'utf8' });
  process.stdout.write(res.stdout || '');
  process.stderr.write(res.stderr || '');
  const ok = c.expectNonZero ? res.status !== 0 : res.status === 0;
  if (!ok) {
    console.error(`Verification failed for ${c.name} (exit=${res.status})`);
    process.exit(1);
  }
}

console.log('\nALL 5 BOOTCAMP DAYS VERIFIED SUCCESSFULLY!');
