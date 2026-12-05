# Day 3: Build Automation, Immutable Artifacts & Container Security

## Learning Objectives
1. Understand **"Build Once, Deploy Anywhere"**: instead of rebuilding source code differently on every server, CI produces a single immutable versioned artifact.
2. Generate cryptographic **SHA-256 checksums** and a **Build Provenance Manifest** (commit hash, file manifest, build timestamp).
3. Author and audit a production **Dockerfile** following container security best practices (pinned image versions, multi-layer caching, `.dockerignore`, non-root `USER`, and `HEALTHCHECK`).

## Files in This Folder
- `src/service.js` — Packaged HTTP microservice ready for bundling.
- `Dockerfile` & `.dockerignore` — Production container specification.
- `scripts/audit-dockerfile.js` — Security and best-practice scanner for `Dockerfile`.
- `scripts/build-release.js` — Creates a versioned `.tar.gz` release archive in `.artifacts/day-03/`, computes its SHA-256 digest, and verifies integrity.

## Hands-On Exercise
1. Run **Audit Dockerfile Security** to check container best practices.
2. Edit `Dockerfile` (for example, change `FROM node:22.14.0-alpine` to `FROM node:latest` or remove `USER appuser`), save, and re-run the audit to see why unpinned or root containers fail security gates!
3. Run **Build & Verify Release Artifact** to package a real `.tar.gz` bundle with SHA-256 checksum verification.
