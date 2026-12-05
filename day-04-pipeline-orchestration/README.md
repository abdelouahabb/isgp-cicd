# Day 4: Pipeline Orchestration & Workflows as Code

## Learning Objectives
1. Understand **Pipelines as Code**: defining CI/CD stages declaratively in versioned YAML (`.github/workflows/ci-pipeline.yml` and `pipeline-spec.yml`).
2. Design **Directed Acyclic Graphs (DAGs)** of stages (`security-gate` -> `unit-tests` -> `container-audit` -> `package-artifact`) with fail-fast behavior.
3. Audit workflow files for common supply-chain pitfalls (unpinned third-party actions, missing `needs:` gates, or plaintext secrets in `env:`).

## Files in This Folder
- `.github/workflows/ci-pipeline.yml` — Production-grade GitHub Actions workflow definition.
- `pipeline-spec.yml` — Multi-stage local pipeline manifest orchestrating real checks across Days 1–3.
- `scripts/validate-pipeline.js` — YAML schema & security validator for both workflow definitions.
- `scripts/execute-pipeline.js` — Multi-stage pipeline runner that executes every stage in order, records per-stage latency, and writes `.artifacts/day-04/pipeline-run-report.json`.

## Hands-On Exercise
1. Run **Validate Workflow YAML** to verify triggers, stage dependencies, and action pinning.
2. Edit `.github/workflows/ci-pipeline.yml` (try changing `actions/checkout@v4` to `actions/checkout@main`), save, and re-run validation to see why unpinned branches are flagged.
3. Run **Execute Multi-Stage Pipeline** to run all 4 real pipeline stages end-to-end.
