---
description: Anti-vibe-coding UI discipline and mandatory Day/Night theme tokens.
---

Follow `/AGENTS.md` strictly for all UI work:
1. Zero neon tints, gradients, glassmorphism (`backdrop-blur`), decorative icon squircles, or nested `rounded-xl` cards.
2. Flat structural panes divided by `1px` solid semantic borders (`var(--border-default)`), max `6px` border radius on controls.
3. Full Day (`[data-theme="light"]`) and Night (`[data-theme="dark"]`) mode parity powered by semantic CSS variables.
