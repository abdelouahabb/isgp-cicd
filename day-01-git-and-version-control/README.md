# Day 1: DevOps Culture, Git Workflows & Pre-Commit Hooks

## Learning Objectives
1. Understand why **DevOps** bridges Development (speed of change) and Operations (stability in production).
2. Practice **Feature Branch Workflows** (`main` + short-lived `feature/*` branches) instead of pushing untested code straight to production.
3. Shift quality left with **Git Pre-Commit Hooks** that block syntax errors, merge conflict markers, and accidentally hardcoded credentials before a commit is even created.

## Files in This Folder
- `src/app.js` — Starter HTTP payload builder for our **PulseOrder** service.
- `hooks/pre-commit.sh` — Executable Git pre-commit guard checking syntax (`node --check`), conflict markers (`<<<<<<<`), and leaked secrets.
- `scripts/git-workflow-lab.sh` — Automated Git sandbox lab that initializes a real Git repository, installs the pre-commit hook, creates a feature branch, verifies a blocked secret commit vs. a clean commit, and merges cleanly into `main`.

## Hands-On Exercise
1. Run **Pre-Commit Quality Check** to validate `src/app.js`.
2. Open `src/app.js` in the editor and try uncommenting or adding `const API_SECRET = "sk_live_123456789";`, save, and run the Pre-Commit check again to watch the security gate block it.
3. Run **Execute Git Feature-Branch Lab** to execute a real Git branch, commit, hook verification, and merge lifecycle.
