import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dayDir = path.resolve(__dirname, '..');
const rootDir = path.resolve(dayDir, '..');
const outDir = path.join(rootDir, '.artifacts', 'day-03');
const dockerfilePath = path.join(dayDir, 'Dockerfile');
const dockerignorePath = path.join(dayDir, '.dockerignore');

fs.mkdirSync(outDir, { recursive: true });

console.log('==================================================');
console.log('[Audit Sécurité Conteneur] Analyse du Dockerfile');
console.log('==================================================');

const content = fs.readFileSync(dockerfilePath, 'utf8');
const activeLines = content
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'));

const hasHardcodedEnvSecret = activeLines.some((l) =>
  /^(ENV|ARG)\s+\S*(PASSWORD|SECRET|TOKEN|PRIVATE_KEY|API_KEY)\S*\s*(=|\s+)\s*\S+/i.test(l)
);

const checks = [
  {
    id: 'pinned-base-image',
    name: 'Image de base avec version figée (interdit :latest)',
    pass: activeLines.some((l) => /^FROM\s+\S+:\S+/.test(l) && !/:latest\b/i.test(l)),
    remediation: 'Épinglez une version exacte, par exemple : FROM node:22.14.0-alpine.',
  },
  {
    id: 'non-root-user',
    name: 'Abandon des droits root via USER dédié',
    pass: activeLines.some((l) => /^USER\s+(?!root\b)\S+/i.test(l)),
    remediation: 'Ajoutez USER appuser avant CMD pour ne jamais exécuter le conteneur en root.',
  },
  {
    id: 'healthcheck-probe',
    name: 'Définition d’une sonde HEALTHCHECK',
    pass: activeLines.some((l) => /^HEALTHCHECK\b/i.test(l)),
    remediation: 'Ajoutez une instruction HEALTHCHECK pour détecter automatiquement les pannes.',
  },
  {
    id: 'exec-form-cmd',
    name: 'Instruction CMD au format tableau JSON (signaux SIGTERM)',
    pass: activeLines.some((l) => /^CMD\s+\[.*\]/.test(l)),
    remediation: 'Utilisez CMD ["node", "src/service.js"] afin que SIGTERM atteigne Node.js.',
  },
  {
    id: 'dockerignore-hygiene',
    name: 'Fichier .dockerignore excluant .git et .env',
    pass:
      fs.existsSync(dockerignorePath) &&
      fs.readFileSync(dockerignorePath, 'utf8').includes('.env') &&
      fs.readFileSync(dockerignorePath, 'utf8').includes('.git'),
    remediation: 'Ajoutez .git et .env dans .dockerignore pour éviter toute fuite dans les couches.',
  },
  {
    id: 'no-hardcoded-secrets',
    name: 'Aucun secret en clair dans ENV ou ARG',
    pass: !hasHardcodedEnvSecret,
    remediation: 'Supprimez tout mot de passe/clé de ENV/ARG et injectez-les uniquement au démarrage.',
  },
];

let failed = 0;
for (const check of checks) {
  if (check.pass) {
    console.log(`  [OK]    ${check.name}`);
  } else {
    console.error(`  [ÉCHEC] ${check.name}`);
    console.error(`          Correction : ${check.remediation}`);
    failed++;
  }
}

const report = {
  auditedAt: new Date().toISOString(),
  status: failed === 0 ? 'passed' : 'failed',
  passedCount: checks.length - failed,
  totalCount: checks.length,
  checks,
};
fs.writeFileSync(path.join(outDir, 'audit-report.json'), JSON.stringify(report, null, 2));

console.log('--------------------------------------------------');
if (failed > 0) {
  console.error(`[AUDIT ÉCHOUÉ] ${failed} contrôle(s) de sécurité conteneur non conforme(s).`);
  process.exit(1);
}

console.log(`[AUDIT RÉUSSI] Le Dockerfile respecte les ${checks.length} règles de sécurité de production !`);
