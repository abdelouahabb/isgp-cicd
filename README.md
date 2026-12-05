# 5-Day DevOps & CI/CD Engineering Bootcamp

An interactive beginner-focused web application and hands-on code repository teaching how DevOps and CI/CD pipelines work from first commit to automated production rollback.

## Code Organization by Day

```text
.
├── day-01-git-and-version-control/   # Day 1: Git feature branches & pre-commit secret/syntax hooks
├── day-02-continuous-integration/    # Day 2: Static code linting & automated Node unit tests
├── day-03-build-and-artifacts/       # Day 3: Dockerfile security audit, .tar.gz build & SHA-256 provenance
├── day-04-pipeline-orchestration/    # Day 4: GitHub Actions YAML & multi-stage DAG pipeline runner
├── day-05-cd-release-and-rollback/   # Day 5: Live HTTP readiness probes, smoke tests & auto-rollback
├── server.js                         # Express backend & streaming live command runner
└── src/                              # React + Vite + Tailwind interactive bootcamp UI
```

## Quick Start

```bash
npm run build
npm start
```

Then open `http://localhost:8080` in your browser.

To run the automated verification suite across all 5 days from the terminal:

```bash
npm run test:all-days
```
