# Understanding & Resolving Git Merge Conflicts

## 1. What Is a Merge Conflict?
Git automatically merges changes 95% of the time—even when two developers edit the **same file**, as long as they edit different sections.

A **merge conflict** occurs when two branches diverge from a common base commit and:
1. **Both branches modify the exact same line(s)** of the same file differently, OR
2. **One branch deletes a file** while the other branch modifies that file.

Git pauses the merge instead of silently overwriting someone's code, marking the file as **Unmerged (`UU` / `both modified`)**.

---

## 2. How to Read Conflict Markers
When a conflict occurs in `src/config.js`, Git inserts three divider lines directly into the file:

```javascript
<<<<<<< HEAD
export const REQUEST_TIMEOUT_MS = 3000;
export const TAX_RATE = 0.08;
=======
export const REQUEST_TIMEOUT_MS = 8000;
export const TAX_RATE = 0.12;
>>>>>>> feature/regional-pricing
```

- Everything between `<<<<<<< HEAD` and `=======` is **your current branch's version** (`HEAD`, e.g., `main`).
- Everything between `=======` and `>>>>>>> feature/regional-pricing` is **the incoming branch's version**.
- Leaving `<<<<<<<`, `=======`, or `>>>>>>>` in the file causes syntax errors (which our Day 1 `pre-commit.sh` hook also catches!).

---

## 3. Five-Step Resolution Workflow
1. **Inspect conflicted files**:
   ```bash
   git status
   ```
   Look under `Unmerged paths:` for `both modified: src/config.js`.
2. **Edit the file intentionally**:
   Decide with your teammate what the final code should be (keep `HEAD`, keep incoming, or combine both) and **remove all `<<<<<<<`, `=======`, and `>>>>>>>` marker lines**:
   ```javascript
   export const REQUEST_TIMEOUT_MS = 5000;
   export const TAX_RATE = 0.12;
   ```
3. **Verify code syntax / tests**:
   ```bash
   node --check src/config.js
   ```
4. **Mark the conflict as resolved with `git add`**:
   ```bash
   git add src/config.js
   ```
5. **Finalize the merge commit**:
   ```bash
   git commit -m "Merge branch 'feature/regional-pricing' and align timeout/tax config"
   ```

### Need to Back Out Instead?
At any point **before** `git commit`, run:
```bash
git merge --abort
```
Git immediately restores both your working directory and branch to the exact state prior to `git merge`.
