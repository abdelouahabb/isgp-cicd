import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dayDir = path.resolve(__dirname, '..');
const dockerfilePath = path.join(dayDir, 'Dockerfile');
const dockerignorePath = path.join(dayDir, '.dockerignore');

console.log('==================================================');
console.log('[Container Security Audit] Scanning Dockerfile');
console.log('==================================================');

const content = fs.readFileSync(dockerfilePath, 'utf8');
const activeLines = content
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'));

const checks = [
  {
    name: 'Base image uses explicit pinned version (no :latest)',
    pass: activeLines.some((l) => /^FROM\s+\S+:\S+/.test(l) && !/:latest\b/i.test(l)),
    remediation: 'Pin a specific image tag, e.g. FROM node:22.14.0-alpine.',
  },
  {
    name: 'Drops root privileges via non-root USER instruction',
    pass: activeLines.some((l) => /^USER\s+(?!root\b)\S+/i.test(l)),
    remediation: 'Add USER appuser before CMD so containers do not run as root.',
  },
  {
    name: 'Defines container HEALTHCHECK probe',
    pass: content.includes('HEALTHCHECK'),
    remediation: 'Add a HEALTHCHECK instruction so orchestrators detect unhealthy containers.',
  },
  {
    name: 'Uses exec-form CMD array (signals & graceful shutdown)',
    pass: activeLines.some((l) => /^CMD\s+\[.*\]/.test(l)),
    remediation: 'Use JSON array syntax CMD ["node", "src/service.js"] so SIGTERM reaches Node.',
  },
  {
    name: 'Includes .dockerignore excluding .git and .env secrets',
    pass:
      fs.existsSync(dockerignorePath) &&
      fs.readFileSync(dockerignorePath, 'utf8').includes('.env') &&
      fs.readFileSync(dockerignorePath, 'utf8').includes('.git'),
    remediation: 'Ensure .dockerignore lists .git and .env to avoid leaking secrets into layers.',
  },
];

let failed = 0;
for (const check of checks) {
  if (check.pass) {
    console.log(`  [PASS] ${check.name}`);
  } else {
    console.error(`  [FAIL] ${check.name}`);
    console.error(`         Fix: ${check.remediation}`);
    failed++;
  }
}

console.log('--------------------------------------------------');
if (failed > 0) {
  console.error(`[AUDIT FAILED] ${failed} container security check(s) failed.`);
  process.exit(1);
}

console.log('[AUDIT PASSED] Dockerfile meets all 5 production security checks!');
