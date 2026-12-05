import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dayDir = path.resolve(__dirname, '..');
const ghWorkflowPath = path.join(dayDir, '.github', 'workflows', 'ci-pipeline.yml');
const localSpecPath = path.join(dayDir, 'pipeline-spec.yml');

console.log('==================================================');
console.log('[Pipeline Validator] Auditing YAML Workflow Specs');
console.log('==================================================');

let errors = 0;

function fail(msg) {
  console.error(`  [FAIL] ${msg}`);
  errors++;
}

function pass(msg) {
  console.log(`  [PASS] ${msg}`);
}

try {
  const ghRaw = fs.readFileSync(ghWorkflowPath, 'utf8');
  const ghDoc = YAML.parse(ghRaw);

  if (!ghDoc || typeof ghDoc !== 'object') {
    fail('GitHub workflow YAML is empty or invalid.');
  } else {
    pass('Parsed .github/workflows/ci-pipeline.yml syntax.');

    if (ghDoc.on && (ghDoc.on.push || ghDoc.on.pull_request)) {
      pass('Triggers configured for push / pull_request events.');
    } else {
      fail('Workflow must define on.push or on.pull_request triggers.');
    }

    const jobs = ghDoc.jobs || {};
    const jobIds = Object.keys(jobs);
    if (jobIds.length < 2) {
      fail('Workflow should define at least 2 staged jobs.');
    } else {
      pass(`Found ${jobIds.length} jobs: ${jobIds.join(' -> ')}`);
    }

    for (const [jobId, job] of Object.entries(jobs)) {
      for (const dep of job.needs || []) {
        if (!jobs[dep]) {
          fail(`Job '${jobId}' depends on unknown job '${dep}'.`);
        }
      }

      for (const step of job.steps || []) {
        if (step.uses) {
          if (/@(main|master|HEAD)$/i.test(step.uses) || !step.uses.includes('@')) {
            fail(`Job '${jobId}' uses unpinned action '${step.uses}'. Pin to a version tag (e.g. @v4) or commit SHA.`);
          } else {
            pass(`Job '${jobId}' pins action '${step.uses}'.`);
          }
        }
      }

      for (const [envKey, envVal] of Object.entries(job.env || {})) {
        const strVal = String(envVal);
        if (/(TOKEN|SECRET|PASSWORD|KEY)/i.test(envKey) && !strVal.includes('${{ secrets.')) {
          fail(`Job '${jobId}' sets sensitive env '${envKey}' without '\${{ secrets.* }}' reference.`);
        } else if (/(TOKEN|SECRET|PASSWORD|KEY)/i.test(envKey)) {
          pass(`Job '${jobId}' securely injects '${envKey}' from GitHub Secrets.`);
        }
      }
    }
  }
} catch (err) {
  fail(`YAML parse error in ci-pipeline.yml: ${err.message}`);
}

try {
  const specRaw = fs.readFileSync(localSpecPath, 'utf8');
  const specDoc = YAML.parse(specRaw);
  if (!Array.isArray(specDoc?.stages) || specDoc.stages.length === 0) {
    fail('pipeline-spec.yml must contain a non-empty stages list.');
  } else {
    pass(`Validated pipeline-spec.yml (${specDoc.stages.length} executable stages).`);
  }
} catch (err) {
  fail(`YAML parse error in pipeline-spec.yml: ${err.message}`);
}

console.log('--------------------------------------------------');
if (errors > 0) {
  console.error(`[VALIDATION FAILED] ${errors} workflow issue(s) found.`);
  process.exit(1);
}
console.log('[VALIDATION PASSED] Pipeline definitions are valid and secure.');
