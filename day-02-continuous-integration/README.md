# Day 2: Continuous Integration (CI) — Automated Linting & Unit Testing

## Learning Objectives
1. Understand **Continuous Integration**: every code change is automatically linted and tested so bugs are caught in seconds, not in production.
2. Explore the **Testing Pyramid**: fast, deterministic unit tests form the foundation of reliable software delivery.
3. Combine static code analysis (`scripts/lint.js`) with automated test suites (`node --test`) inside a single fail-fast CI gate.

## Files in This Folder
- `src/orderPricing.js` — Core pricing engine (subtotal, promo discounts, tax calculation, free-shipping rules).
- `tests/orderPricing.test.js` — Automated unit test suite using Node's native `node:test` and `node:assert/strict`.
- `scripts/lint.js` — Static code analyzer enforcing syntax validity, banning `eval()`, banning leftover `debugger` statements, and checking function exports.
- `scripts/ci-gate.sh` — Executes the full Day 2 CI gate (`Lint` -> `Unit Tests` -> `Execution Verification`).

## Hands-On Exercise
1. Run **Full CI Gate** and observe all static checks and unit tests passing.
2. Edit `src/orderPricing.js` — for example, change `FREE_SHIPPING_THRESHOLD` from `100` to `500` or add a `debugger;` statement — save the file, and run **Full CI Gate** again to watch CI catch the regression immediately!
