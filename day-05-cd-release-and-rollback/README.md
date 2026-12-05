# Day 5: Continuous Deployment, Smoke Tests & Automated Rollback

## Learning Objectives
1. Differentiate **Continuous Delivery** (ready to deploy anytime) from **Continuous Deployment** (every green build automatically deploys to production).
2. Implement **Health Probes (`/healthz`)** and **Post-Deploy Smoke Tests** against a real running HTTP service before routing user traffic.
3. Experience **Automated Zero-Downtime Rollback**: when a canary release fails health checks, the deployment controller automatically reverts to the last known healthy release!

## Releases Included in This Folder
- `releases/v1.0.0/server.js` — Baseline production release (`v1.0.0`, healthy).
- `releases/v1.1.0/server.js` — Feature update adding discount capabilities (`v1.1.0`, healthy).
- `releases/v2.0.0-canary/server.js` — Canary release with an intentional startup bug (`CACHE_WARMED_UP = false`) causing `/healthz` to return `HTTP 503`.

## Hands-On Exercise
1. Click **Deploy Release v1.1.0** — watch the controller boot the live Node HTTP server, probe `/healthz` and `/api/orders`, measure response latency, and promote `v1.1.0` to active!
2. Click **Deploy Canary v2.0.0 (Triggers Auto-Rollback)** — watch `v2.0.0-canary` fail `/healthz` with `503` and automatically roll back to `v1.1.0`!
3. Open `releases/v2.0.0-canary/server.js` in the editor, change `const CACHE_WARMED_UP = false;` to `const CACHE_WARMED_UP = true;`, save, and click **Deploy Canary v2.0.0** again to promote `v2.0.0-canary` cleanly!
