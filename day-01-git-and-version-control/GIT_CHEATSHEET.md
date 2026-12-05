# Complete Git Commands Reference

## 1. Repository Setup & Configuration
| Command | Purpose |
| :--- | :--- |
| `git init -b main` | Initialize a new Git repository in the current folder with `main` as default branch. |
| `git clone <url>` | Download a remote repository including its full commit history and `origin` link. |
| `git config user.name "Name"` | Set author name recorded on commits (`--global` applies to all repos). |
| `git config user.email "you@org.com"` | Set author email recorded on commits. |

## 2. Inspecting State, Diffs & History
| Command | Purpose |
| :--- | :--- |
| `git status` | Show current branch, staged changes, unstaged edits, untracked files, and conflicts. |
| `git status -s` | Compact two-column status (`M ` staged, ` M` unstaged, `??` untracked, `UU` conflict). |
| `git diff` | Compare Working Directory against Staging Area (unstaged changes). |
| `git diff --staged` | Compare Staging Area against `HEAD` (exact lines that will be committed next). |
| `git log --oneline --graph --decorate --all` | Visual ASCII graph of all branches, merges, tags, and short commit SHAs. |
| `git show <sha>` | Inspect metadata and exact line diff of a specific commit. |
| `git blame <file>` | Show which commit and author last modified each line of `<file>`. |

## 3. Staging & Creating Commits
| Command | Purpose |
| :--- | :--- |
| `git add <file>` | Stage specific file changes for the next commit. |
| `git add .` | Stage all new, modified, and deleted files in the current directory tree. |
| `git commit -m "feat: message"` | Record staged snapshot permanently in `.git/` with a descriptive commit message. |
| `git commit --amend -m "new msg"` | Update the most recent commit (never amend commits already shared on `main`). |

## 4. Branching, Switching & Merging
| Command | Purpose |
| :--- | :--- |
| `git branch -a` | List all local branches and remote-tracking branches (`remotes/origin/*`). |
| `git switch -c <branch>` | Create a new branch and switch to it immediately (modern replacement for `checkout -b`). |
| `git switch <branch>` | Switch working directory to an existing branch (e.g., `git switch main`). |
| `git merge <branch>` | Integrate `<branch>` commits into your currently checked-out branch. |
| `git merge --no-ff <branch>` | Always create an explicit merge commit preserving feature-branch topology. |
| `git merge --abort` | Cancel an in-progress conflicted merge and restore pre-merge state cleanly. |
| `git branch -d <branch>` | Safely delete a branch after its changes have been merged. |

## 5. Remotes & Team Synchronization
| Command | Purpose |
| :--- | :--- |
| `git remote -v` | Display configured remote URLs (typically `origin` for fetch and push). |
| `git fetch origin` | Download new commits/branches from `origin` **without** modifying your working files. |
| `git pull origin main` | Fetch from `origin/main` and merge (or rebase) into your current branch. |
| `git push -u origin <branch>` | Upload local branch commits to `origin` and set upstream tracking. |

## 6. Undoing Mistakes, Stashing & Emergency Recovery
| Command | Purpose |
| :--- | :--- |
| `git restore <file>` | Discard unstaged edits in Working Directory back to last committed/staged state. |
| `git restore --staged <file>` | Unstage a file (moves from Staging Area back to unstaged without losing edits). |
| `git stash push -m "wip"` | Shelve uncommitted changes temporarily so you can switch branches cleanly. |
| `git stash pop` | Re-apply the most recently stashed changes and remove them from the stash list. |
| `git revert <sha>` | Create a **new** safe commit that inverses `<sha>` (safe for shared branches like `main`). |
| `git reset --soft HEAD~1` | Undo last commit pointer while keeping all its changes staged. |
| `git reflog` | Audit log of every `HEAD` movement—lets you recover "lost" commits or branches. |
