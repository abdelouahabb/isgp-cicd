# Day 1: Git Version Control From Zero to Merge Conflict Resolution

## 1. What Is Git & Why DevOps Starts Here
**Git** is a **Distributed Version Control System (DVCS)** created by Linus Torvalds in 2005. Before version control, teams shared folders named `project_v2_final_FIXED.zip`, overwrote each other's changes, and had no reliable way to answer:
- *Who* changed line 42 of `config.js`?
- *Why* was it changed?
- *How* do we revert production to yesterday's exact working state in 5 seconds?

In CI/CD, **Git is the single source of truth**: every automated test (Day 2), artifact build (Day 3), pipeline execution (Day 4), and deployment (Day 5) is triggered by a Git event (`push`, `pull_request`, or `tag`) tied to an immutable cryptographic commit hash.

---

## 2. The Four Git Areas (Core Mental Model)

```text
+-------------------+   git add    +-------------------+  git commit  +-------------------+  git push   +-------------------+
| Working Directory | -----------> |   Staging Area    | -----------> | Local Repository  | ----------> | Remote Repository |
| (Files on disk)   | <----------- |  (.git/index)     |              |   (.git/objects)  | <---------- |  (origin / GitHub)|
+-------------------+ git restore  +-------------------+              +-------------------+  git pull   +-------------------+
```

1. **Working Directory**: Your ordinary project files on disk where you edit, create, or delete code.
2. **Staging Area (`index`)**: A draft area where `git add` selects the exact changes that belong together in your next atomic commit.
3. **Local Repository (`.git/`)**: Your complete local database of commits, branches, and tags. Works completely offline.
4. **Remote Repository (`origin`)**: The shared server copy (GitHub, GitLab, Bitbucket, or a bare `.git` server) used to synchronize commits across teammates and trigger CI/CD servers.

---

## 3. Files & Scripts in `day-01-git-and-version-control/`
- `README.md` — Architecture & mental model overview.
- `GIT_CHEATSHEET.md` — Complete categorized guide to essential Git commands.
- `CONFLICTS_GUIDE.md` — Deep-dive into why merge conflicts happen and how to resolve them cleanly.
- `src/app.js` & `src/config.js` — Starter service files used in the live Git repository lab.
- `hooks/pre-commit.sh` — Executable pre-commit hook blocking conflict markers, leaked credentials, and syntax errors.
- `scripts/setup-live-repo.sh` — Provisions a real bare remote (`origin.git`), `student-repo`, and `teammate-repo` in `.sandbox/live-git-lab/`.
- `scripts/trigger-merge-conflict.sh` — Creates two diverging commits on `src/config.js` and runs `git merge` so you can resolve a real conflict live.
- `scripts/simulate-teammate-push.sh` — Commits and pushes an upstream change from `teammate-repo` to `origin` so you can practice `git fetch` and `git pull`.
- `scripts/git-workflow-lab.sh` — Automated end-to-end verification of `init -> hook -> branch -> commit -> merge`.
