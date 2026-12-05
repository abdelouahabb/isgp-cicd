---
description: Strict UI/UX engineering and anti-vibe-coding design rules for the 5-Day CI/CD Bootcamp application.
---

# Design System & Anti-Vibe-Coding Rules

All frontend code in this repository MUST strictly adhere to utilitarian developer-tool design principles (modeled after GitHub Primer, GitLab CI, and Stripe Engineering Docs). Never generate "AI vibe-coded" aesthetics.

## 1. Explicitly Forbidden ("Vibe-Coded" Patterns)
- **No neon glows, gradients, or translucent tint soup**: Never use `bg-cyan-500/15`, `border-cyan-500/30`, `backdrop-blur`, radial/linear gradients, or colored drop shadows.
- **No decorative icon squircles**: Do not wrap section headers or app titles in tinted rounded-xl icon boxes.
- **No nested rounded-xl card stacks**: Do not place padded `rounded-xl` cards inside other `rounded-xl` cards. Use flat structural split panes separated by `1px` solid hairlines (`border-b`, `border-r`), tables, and clean list rows.
- **No excessive pill badges or ALL-CAPS micro-labels**: Use clear typographic hierarchy (weight, size, and neutral secondary text) rather than scattering colored uppercase badges on every block.
- **No emojis**: Use crisp `14px`–`16px` `lucide-react` SVG icons only where they communicate state or action.

## 2. Mandatory Day & Night Theme Architecture
- **Dual Theme Support**: Every screen, editor, and console view MUST work with first-class **Day (Light)** and **Night (Dark)** modes via `[data-theme="light"]` and `[data-theme="dark"]` CSS custom properties, persisted in `localStorage` with an accessible header toggle (`Sun` / `Moon`).
- **Neutral Palette**:
  - **Day Mode**: Crisp white primary canvas (`#ffffff`), subtle warm/cool gray secondary surface (`#f6f8fa`), neutral hairline borders (`#d0d7de`), deep charcoal text (`#1f2328`), muted slate secondary text (`#59636e`), sober engineering blue accent (`#0969da`).
  - **Night Mode**: Deep neutral graphite canvas (`#0d1117`), elevated surface (`#161b22`), subtle surface (`#1c2128`), crisp borders (`#30363d`), high-contrast off-white text (`#e6edf3`), muted secondary text (`#8b949e`), sober blue accent (`#2f81f7`).
- **Restrained Border Radius**: Maximum `4px`–`6px` (`rounded` or `rounded-md`) on buttons, inputs, and standalone containers; `0px` on full-height structural layout panes.
- **Semantic Color Discipline**: Reserve green (`--success-fg`), red (`--danger-fg`), and amber (`--warn-fg`) strictly for real CI/CD execution states (exit codes, modified files, health checks, and rollbacks).
