#!/usr/bin/env node
// Synchronizes all standalone Markdown files inside day-01..day-05 and addendum-companion-course
// directly from the canonical curriculum JS modules (100% Single Source of Truth, 0 heredocs).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GIT_THEORY_CHAPTERS_FR,
  GIT_COMMAND_GROUPS_FR,
  GIT_CONFLICT_COURSE_FR,
  CI_THEORY_CHAPTERS_FR,
  CI_COMMAND_GROUPS_FR,
  CI_DIAGNOSTIC_MATRIX_FR,
  DAY3_THEORY_CHAPTERS_FR,
  DAY3_COMMAND_GROUPS_FR,
  DAY3_DIAGNOSTIC_MATRIX_FR,
  DAY4_THEORY_CHAPTERS_FR,
  DAY4_COMMAND_GROUPS_FR,
  DAY4_DIAGNOSTIC_MATRIX_FR,
  DAY5_THEORY_CHAPTERS_FR,
  DAY5_COMMAND_GROUPS_FR,
  DAY5_DIAGNOSTIC_MATRIX_FR,
} from '../src/curriculumFr.js';
import { PRACTICAL_LABS_FR } from '../src/practicalDataFr.js';
import {
  SHELL_COURSE_FR,
  K8S_COURSE_FR,
  LINUX_COMPANION_FR,
  DEVOPS_GLOSSARY_FR,
} from '../src/addendumDataFr.js';
import { CAPSTONE_E2E_FR } from '../src/capstoneDataFr.js';
import { IAC_SQL_WORKSHOP_FR } from '../src/iacSqlDataFr.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const escMdCell = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const escMdCodeCell = (v) =>
  escMdCell(String(v ?? '').replace(/`/g, "'").replace(/\n/g, ' ; '));

function inferCodeLang(label = '', code = '') {
  const hint = `${label}\n${code.slice(0, 240)}`;
  if (/Dockerfile|^FROM\s+\S+/m.test(hint)) return 'dockerfile';
  if (/Jenkinsfile|^pipeline\s*\{/m.test(hint)) return 'groovy';
  if (/\.py\b|\bPython\b|^from\s+\S+\s+import\b|^import\s+(?:os|json|pytest|tornado)\b|^def\s+\w+\(|^class\s+\w+\(/m.test(hint)) {
    return 'python';
  }
  if (/nginx|\bproxy_pass\s+http/i.test(label) || /^\s*server\s*\{\s*\n\s*listen\s+/m.test(code)) {
    return 'nginx';
  }
  if (/\.ya?ml\b|^apiVersion:\s|^services:\s|^stages:\s|^global:\s*\n\s*scrape_interval:/m.test(hint)) {
    return 'yaml';
  }
  if (/\.toml\b|^\[tool\./m.test(hint)) return 'toml';
  if (/\.hcl\b|^path\s+"[^"]+"\s*\{/m.test(hint)) return 'hcl';
  if (/\.ini\b/i.test(label)) return 'ini';
  if (/\.json\b/i.test(label) || (code.trim().startsWith('{') && code.trim().endsWith('}'))) {
    return 'json';
  }
  return 'bash';
}

function renderChapterMd(ch) {
  const out = [`## ${ch.title}\n`];
  if (ch.paragraphs) {
    ch.paragraphs.forEach((p) => out.push(`${p}\n`));
  }
  if (ch.callout) {
    const body = String(ch.callout.body ?? '').replace(/\n/g, '\n> ');
    out.push(`> **${ch.callout.title}**\n> ${body}\n`);
  }
  const diagram = ch.mermaidDiagram || ch.mermaid;
  if (diagram) {
    out.push(`\`\`\`mermaid\n${diagram}\n\`\`\`\n`);
    if (ch.mermaidCaption) {
      out.push(`> *${ch.mermaidCaption}*\n`);
    }
  }
  if (ch.areasTable) {
    out.push('| Zone Git | Analogie | Rôle | Commandes |\n| :--- | :--- | :--- | :--- |');
    ch.areasTable.forEach((r) =>
      out.push(
        `| **${escMdCell(r.zone)}** | ${escMdCell(r.analogie)} | ${escMdCell(r.explication)} | \`${escMdCodeCell(r.commandes)}\` |`
      )
    );
    out.push('');
  }
  if (ch.vocabTable) {
    out.push('| Notion | Image simple | Rôle concret |\n| :--- | :--- | :--- |');
    ch.vocabTable.forEach((r) =>
      out.push(`| **${escMdCell(r.terme)}** | ${escMdCell(r.analogie)} | ${escMdCell(r.role)} |`)
    );
    out.push('');
  }
  if (ch.pyramidTable) {
    out.push('| Niveau | Vitesse | Rôle | Fichier |\n| :--- | :--- | :--- | :--- |');
    ch.pyramidTable.forEach((r) =>
      out.push(
        `| **${escMdCell(r.niveau)}** | ${escMdCell(r.vitesse)} | ${escMdCell(r.role)} | \`${escMdCodeCell(r.fichier)}\` |`
      )
    );
    out.push('');
  }
  if (ch.misconceptionsTable) {
    out.push(
      '### Vrai / Faux — Déconstruire les idées reçues & fausses croyances\n\n| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |\n| :--- | :--- | :--- |'
    );
    ch.misconceptionsTable.forEach((r) =>
      out.push(
        `| **${escMdCell(r.croyance)}** | ${escMdCell(r.realite)} | ${escMdCell(r.reflexe)} |`
      )
    );
    out.push('');
  }
  if (ch.blindTrapsTable) {
    out.push(
      '### Erreurs classiques de débutant en pratique\n\n| Erreur de débutant (À bannir) | Danger réel sous le capot | Réflexe d’Ingénieur Conscient |\n| :--- | :--- | :--- |'
    );
    ch.blindTrapsTable.forEach((r) =>
      out.push(
        `| \`${escMdCodeCell(r.aveugle)}\` | ${escMdCell(r.danger)} | \`${escMdCodeCell(r.ingenieur)}\` |`
      )
    );
    out.push('');
  }
  if (ch.rulesTable) {
    out.push('| Règle / Point clé | Risque / Pourquoi | Bonne pratique |\n| :--- | :--- | :--- |');
    ch.rulesTable.forEach((r) =>
      out.push(
        `| **${escMdCell(r.regle)}** | ${escMdCell(r.risque)} | \`${escMdCodeCell(r.bonnePratique)}\` |`
      )
    );
    out.push('');
  }
  if (ch.comparisonTable) {
    out.push('| Approche / Outil | Principe | Quand l’utiliser |\n| :--- | :--- | :--- |');
    ch.comparisonTable.forEach((r) =>
      out.push(`| **${escMdCell(r.methode)}** | ${escMdCell(r.principe)} | ${escMdCell(r.quand)} |`)
    );
    out.push('');
  }
  if (ch.subTopics) {
    ch.subTopics.forEach((s) => {
      out.push(`### ${s.subtitle}\n\n${s.text}\n`);
    });
  }
  if (ch.codeExample) {
    if (ch.codeLabel) out.push(`**${ch.codeLabel} :**\n`);
    const lang = inferCodeLang(ch.codeLabel, ch.codeExample);
    out.push(`\`\`\`${lang}\n${ch.codeExample}\n\`\`\`\n`);
  }
  if (ch.secondaryCodeExample) {
    if (ch.secondaryCodeLabel) out.push(`**${ch.secondaryCodeLabel} :**\n`);
    const lang = inferCodeLang(ch.secondaryCodeLabel, ch.secondaryCodeExample);
    out.push(`\`\`\`${lang}\n${ch.secondaryCodeExample}\n\`\`\`\n`);
  }
  return out.join('\n');
}

function renderCheatsheetMd(groups) {
  const out = ['## Aide-Mémoire des Commandes & Exemples Concrets (`PulseOrder`)\n'];
  for (const g of groups) {
    out.push(`### ${g.category}\n`);
    out.push('| Syntaxe | Rôle | Exemple concret & Sortie |\n| :--- | :--- | :--- |');
    for (const c of g.commands) {
      const ex = c.example
        ? `\`${escMdCodeCell(c.example)}\`${c.output ? ` → *${escMdCell(c.output)}*` : ''}`
        : '—';
      out.push(`| \`${escMdCodeCell(c.cmd)}\` | ${escMdCell(c.description)} | ${ex} |`);
    }
    out.push('');
    if (g.sessionCode) {
      out.push(`**Scénario concret — ${g.sessionTitle} :**\n\n\`\`\`bash\n${g.sessionCode}\n\`\`\`\n`);
    }
  }
  return out.join('\n');
}

function renderDayGlossaryMd(dayId, dayNum) {
  const items = DEVOPS_GLOSSARY_FR.filter((g) => g.days?.includes(dayId));
  if (!items.length) return '';
  const out = [
    `## Définitions, Fondations & Acronymes du Jour ${dayNum}\n`,
    '| Terme / Acronyme | Analogie | Définition |\n| :--- | :--- | :--- |',
  ];
  items.forEach((i) =>
    out.push(`| **${escMdCell(i.term)}** | ${escMdCell(i.analogie)} | ${escMdCell(i.def)} |`)
  );
  out.push('');
  return out.join('\n');
}

function renderDiagnosticsMd(rows) {
  if (!rows?.length) return '';
  const out = [
    '## Matrice de Diagnostic & Dépannage\n',
    '| Symptôme / Erreur | Cause probable | Action corrective |\n| :--- | :--- | :--- |',
  ];
  rows.forEach((r) =>
    out.push(`| \`${escMdCodeCell(r.symptome)}\` | ${escMdCell(r.cause)} | ${escMdCell(r.action)} |`)
  );
  out.push('');
  return out.join('\n');
}

function renderLabMd(dayId) {
  const lab = PRACTICAL_LABS_FR[dayId];
  const out = [
    `# ${lab.title}\n`,
    `> **Environnement :** ${lab.environmentBadge}\n`,
    `${lab.intro}\n`,
    '## Prérequis\n',
    ...lab.prerequisites.map((p) => `- ${p}`),
    '',
  ];
  for (const s of lab.steps) {
    out.push(`## ${s.title}\n`);
    out.push(`**Objectif :** ${s.goal}\n`);
    out.push(`\`\`\`bash\n${s.commands}\n\`\`\`\n`);
    if (s.note) out.push(`> **Note :** ${s.note}\n`);
    if (s.followUpCommands) {
      out.push(`\`\`\`bash\n${s.followUpCommands}\n\`\`\`\n`);
    }
    if (s.expected) out.push(`**Résultat attendu :** ${s.expected}\n`);
  }
  if (lab.checklist?.length) {
    out.push('## Checklist de Validation de Fin de Journée\n');
    lab.checklist.forEach((item) => out.push(`- [ ] ${item}`));
    out.push('');
  }
  return out.join('\n');
}

const DAY_DOCS = [
  {
    dayId: 'day-01',
    dayNum: 1,
    dir: 'day-01-git-and-version-control',
    courseFile: 'COURS_COMPLET_GIT_FR.md',
    courseTitle: 'Cours Complet Jour 1 — Git de A à Z, Catastrophes, Internals & Forge Gitea',
    labFile: 'TP_JOUR_01_UBUNTU_GIT_FR.md',
    chapters: GIT_THEORY_CHAPTERS_FR,
    commands: GIT_COMMAND_GROUPS_FR,
    extraMd: () => {
      const c = GIT_CONFLICT_COURSE_FR;
      const out = [`## ${c.introTitle}\n`, ...c.introParagraphs.map((p) => `${p}\n`)];
      if (c.markerExample) {
        out.push(`### Comment lire les balises d’un conflit ligne par ligne\n\n\`\`\`text\n${c.markerExample}\n\`\`\`\n`);
      }
      if (c.markerLegend?.length) {
        out.push('| Balise insérée par Git | Signification concrète |\n| :--- | :--- |');
        c.markerLegend.forEach((m) =>
          out.push(`| \`${escMdCodeCell(m.marker)}\` | ${escMdCell(m.meaning)} |`)
        );
        out.push('');
      }
      if (c.steps?.length) {
        out.push('### La méthode en 5 étapes pour résoudre n’importe quel conflit\n');
        c.steps.forEach((step, idx) => out.push(`${idx + 1}. ${step}`));
        out.push('');
      }
      if (c.catastrophes?.length) {
        out.push('## Dossier Noir : Les 8 Grandes Catastrophes Git & Playbooks de Sauvetage\n');
        if (c.forcePushRescueDiagram) {
          out.push(`\`\`\`mermaid\n${c.forcePushRescueDiagram}\n\`\`\`\n`);
        }
        c.catastrophes.forEach((cat) => {
          out.push(
            `### ${cat.title} (${cat.severity})\n\n- **Scénario :** ${cat.story}\n- **Sous le capot :** ${cat.underTheHood}\n- **Prévention :** ${cat.prevention}\n\n\`\`\`bash\n${cat.rescueCommands}\n\`\`\`\n`
          );
        });
      }
      if (c.rescueMatrix?.length) {
        out.push(
          '## Matrice Rapide : « Comment réparer ma bêtise en 1 commande ? »\n\n| Situation rencontrée | Commande exacte à taper | Effet |\n| :--- | :--- | :--- |'
        );
        c.rescueMatrix.forEach((r) =>
          out.push(`| ${escMdCell(r.panic)} | \`${escMdCodeCell(r.fix)}\` | ${escMdCell(r.note)} |`)
        );
        out.push('');
      }
      return out.join('\n');
    },
  },
  {
    dayId: 'day-02',
    dayNum: 2,
    dir: 'day-02-continuous-integration',
    courseFile: 'COURS_COMPLET_CI_FR.md',
    courseTitle: 'Cours Complet Jour 2 — Intégration Continue, Ruff, Pytest, SonarQube & Proxy Nexus',
    labFile: 'TP_JOUR_02_UBUNTU_CI_TORNADO_FR.md',
    chapters: CI_THEORY_CHAPTERS_FR,
    commands: CI_COMMAND_GROUPS_FR,
    diagnostics: CI_DIAGNOSTIC_MATRIX_FR,
  },
  {
    dayId: 'day-03',
    dayNum: 3,
    dir: 'day-03-build-and-artifacts',
    courseFile: 'COURS_COMPLET_BUILD_DOCKER_FR.md',
    courseTitle: 'Cours Complet Jour 3 — Docker, Registry Privé (:5000 / Harbor), Scan Trivy & SBOM',
    labFile: 'TP_JOUR_03_UBUNTU_DOCKER_TORNADO_FR.md',
    chapters: DAY3_THEORY_CHAPTERS_FR,
    commands: DAY3_COMMAND_GROUPS_FR,
    diagnostics: DAY3_DIAGNOSTIC_MATRIX_FR,
  },
  {
    dayId: 'day-04',
    dayNum: 4,
    dir: 'day-04-pipeline-orchestration',
    courseFile: 'COURS_COMPLET_PIPELINES_FR.md',
    courseTitle: 'Cours Complet Jour 4 — Orchestration Jenkins LTS, HashiCorp Vault & Option YAML',
    labFile: 'TP_JOUR_04_UBUNTU_PIPELINES_FR.md',
    chapters: DAY4_THEORY_CHAPTERS_FR,
    commands: DAY4_COMMAND_GROUPS_FR,
    diagnostics: DAY4_DIAGNOSTIC_MATRIX_FR,
  },
  {
    dayId: 'day-05',
    dayNum: 5,
    dir: 'day-05-cd-release-and-rollback',
    courseFile: 'COURS_COMPLET_CD_DEPLOIEMENT_FR.md',
    courseTitle: 'Cours Complet Jour 5 — Production Zero-Downtime (Nginx / Ansible / ArgoCD) & Observabilité',
    labFile: 'TP_JOUR_05_UBUNTU_CD_NGINX_BLUEGREEN_FR.md',
    chapters: DAY5_THEORY_CHAPTERS_FR,
    commands: DAY5_COMMAND_GROUPS_FR,
    diagnostics: DAY5_DIAGNOSTIC_MATRIX_FR,
  },
];

for (const d of DAY_DOCS) {
  const courseMd = [
    `# ${d.courseTitle}\n`,
    renderDayGlossaryMd(d.dayId, d.dayNum),
    renderCheatsheetMd(d.commands),
    ...d.chapters.map(renderChapterMd),
    d.extraMd ? d.extraMd() : '',
    renderDiagnosticsMd(d.diagnostics),
  ]
    .filter(Boolean)
    .join('\n');

  fs.writeFileSync(path.join(ROOT, d.dir, d.courseFile), courseMd, 'utf8');
  fs.writeFileSync(path.join(ROOT, d.dir, d.labFile), renderLabMd(d.dayId), 'utf8');
}

// Sync Addendum companion markdown files (01 Shell, 02 Kubernetes Minikube, 03 Linux/Réseau/systemd)
const shellMd = [
  '# Addendum 1 — Scripting Shell (Bash) Robuste pour CI/CD\n',
  `${SHELL_COURSE_FR.intro}\n`,
  ...(SHELL_COURSE_FR.evaluationMermaid
    ? [
        `\`\`\`mermaid\n${SHELL_COURSE_FR.evaluationMermaid}\n\`\`\`\n`,
        `> ${SHELL_COURSE_FR.evaluationCaption}\n`,
      ]
    : []),
  '## 1. Fondamentaux Bash\n',
  ...SHELL_COURSE_FR.fundamentals.map((f) => `### ${f.subtitle}\n\n${f.text}\n`),
  '## 2. Mode Strict (`set -euo pipefail`)\n',
  '| Option | Rôle | Pourquoi est-ce vital en CI/CD ? |\n| :--- | :--- | :--- |',
  ...SHELL_COURSE_FR.strictModeTable.map((r) => `| \`${escMdCell(r.option)}\` | ${escMdCell(r.role)} | ${escMdCell(r.why)} |`),
  '',
  ...(SHELL_COURSE_FR.variablesDeepDive
    ? [
        '## 3. Les Variables, Tableaux & Expansions Sûres (`${...}`)\n',
        `${SHELL_COURSE_FR.variablesDeepDive.intro}\n`,
        '| Syntaxe Bash | Ce que ça fait | Explication & Cas concret |\n| :--- | :--- | :--- |',
        ...SHELL_COURSE_FR.variablesDeepDive.expansionsTable.map(
          (r) => `| \`${escMdCodeCell(r.syntax)}\` | **${escMdCell(r.meaning)}** | ${escMdCell(r.example)} |`
        ),
        '',
        `### ${SHELL_COURSE_FR.variablesDeepDive.codeLabel}\n\n\`\`\`bash\n${SHELL_COURSE_FR.variablesDeepDive.codeExample}\n\`\`\`\n`,
      ]
    : []),
  ...(SHELL_COURSE_FR.dollarReferenceTable
    ? [
        '## 4. Tous les « Dollars » (`$`) en Bash Démystifiés de A à Z\n',
        '| Expression en `$` | Nom exact | Fonctionnement sous le capot & Bon réflexe |\n| :--- | :--- | :--- |',
        ...SHELL_COURSE_FR.dollarReferenceTable.map(
          (r) => `| \`${escMdCodeCell(r.symbol)}\` | **${escMdCell(r.name)}** | ${escMdCell(r.behavior)} |`
        ),
        '',
      ]
    : []),
  ...(SHELL_COURSE_FR.conditionsDeepDive
    ? [
        '## 5. Les Conditions (`if / elif / else`, `[[ ]]` vs `(( ))` vs `[ ]` & `case / esac`)\n',
        `${SHELL_COURSE_FR.conditionsDeepDive.intro}\n`,
        '| Syntaxe de test | Nature technique | Quand l’utiliser |\n| :--- | :--- | :--- |',
        ...SHELL_COURSE_FR.conditionsDeepDive.bracketsTable.map(
          (r) => `| \`${escMdCodeCell(r.construct)}\` | **${escMdCell(r.nature)}** | ${escMdCell(r.when)} |`
        ),
        '',
        '| Famille de test | Opérateurs clés | Exemple idiomatique |\n| :--- | :--- | :--- |',
        ...SHELL_COURSE_FR.conditionsDeepDive.operatorsTable.map(
          (r) => `| **${escMdCell(r.family)}** | \`${escMdCodeCell(r.operators)}\` | \`${escMdCodeCell(r.example)}\` |`
        ),
        '',
        `### ${SHELL_COURSE_FR.conditionsDeepDive.codeLabel}\n\n\`\`\`bash\n${SHELL_COURSE_FR.conditionsDeepDive.codeExample}\n\`\`\`\n`,
      ]
    : []),
  ...(SHELL_COURSE_FR.loopsAndFunctionsDeepDive
    ? [
        '## 6. Les Boucles (`for`, `while IFS= read -r`, `until`) & Fonctions Modulaires (`local`)\n',
        `${SHELL_COURSE_FR.loopsAndFunctionsDeepDive.intro}\n`,
        '| Structure de boucle | Cas d’usage | Piège à éviter & Bonne pratique |\n| :--- | :--- | :--- |',
        ...SHELL_COURSE_FR.loopsAndFunctionsDeepDive.loopsTable.map(
          (r) => `| \`${escMdCodeCell(r.loopType)}\` | **${escMdCell(r.purpose)}** | ${escMdCell(r.pitfall)} |`
        ),
        '',
        `### ${SHELL_COURSE_FR.loopsAndFunctionsDeepDive.codeLabel}\n\n\`\`\`bash\n${SHELL_COURSE_FR.loopsAndFunctionsDeepDive.codeExample}\n\`\`\`\n`,
      ]
    : []),
  '## 7. Aide-Mémoire Syntaxe Rapide\n',
  '| Concept | Syntaxe | Note |\n| :--- | :--- | :--- |',
  ...SHELL_COURSE_FR.syntaxReference.map((r) => `| **${escMdCell(r.concept)}** | \`${escMdCell(r.syntax)}\` | ${escMdCell(r.note)} |`),
  '',
  '## 8. Outils CLI Indispensables en Pipeline\n',
  '| Outil | Usage DevOps |\n| :--- | :--- |',
  ...SHELL_COURSE_FR.devopsToolsTable.map((r) => `| \`${escMdCell(r.tool)}\` | ${escMdCell(r.use)} |`),
  '',
  '## 9. Scripts Pratiques Prêts pour la Production\n',
  ...SHELL_COURSE_FR.practicalScripts.map(
    (s) => `### ${s.title}\n\n${s.description}\n\n\`\`\`bash\n${s.code}\n\`\`\`\n`
  ),
  '## 10. Idées Reçues & Erreurs Classiques en Scripting Shell (Vrai / Faux)\n',
  '| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |\n| :--- | :--- | :--- |',
  ...(SHELL_COURSE_FR.misconceptionsTable || []).map(
    (r) => `| **${escMdCell(r.croyance)}** | ${escMdCell(r.realite)} | ${escMdCell(r.reflexe)} |`
  ),
  '',
].join('\n');
fs.writeFileSync(path.join(ROOT, 'addendum-companion-course/01_SCRIPTING_SHELL_BASH_FR.md'), shellMd, 'utf8');

const iso = K8S_COURSE_FR.imageIsolation;
const k8sMd = [
  '# Addendum 2 — Kubernetes Local avec Minikube (VM Ubuntu 24.04)\n',
  `${K8S_COURSE_FR.intro}\n`,
  `\`\`\`mermaid\n${K8S_COURSE_FR.mermaidDiagram}\n\`\`\`\n`,
  `> ${K8S_COURSE_FR.mermaidCaption}\n`,
  '## 1. Objets Fondamentaux Kubernetes\n',
  '| Objet Kubernetes | Analogie | Rôle |\n| :--- | :--- | :--- |',
  ...K8S_COURSE_FR.objectsTable.map((c) => `| **${escMdCell(c.obj)}** | ${escMdCell(c.analogie)} | ${escMdCell(c.role)} |`),
  '',
  `## 2. ${iso.title}\n`,
  ...iso.paragraphs.map((p) => `${p}\n`),
  `\`\`\`mermaid\n${iso.mermaidDiagram}\n\`\`\`\n`,
  `> ${iso.mermaidCaption}\n`,
  '| Méthode | Commande | Explication |\n| :--- | :--- | :--- |',
  ...iso.methodsTable.map((m) => `| **${escMdCell(m.methode)}** | \`${escMdCell(m.commande)}\` | ${escMdCell(m.explication)} |`),
  '',
  `> **Important** : ${iso.pullPolicyNote}\n`,
  '## 3. TP Pratique Minikube sur VM Ubuntu 24.04 (Zéro Heredoc — édition nano)\n',
  ...K8S_COURSE_FR.minikubeSteps.map(
    (st) => `### ${st.title}\n\n**Objectif** : ${st.goal}\n\n\`\`\`bash\n${st.commands}\n\`\`\`\n\n**Résultat attendu** :\n\n\`\`\`text\n${st.expected}\n\`\`\`\n`
  ),
  '## 4. Aide-Mémoire `kubectl`\n',
  '| Commande | Description |\n| :--- | :--- |',
  ...K8S_COURSE_FR.kubectlCheatsheet.map((c) => `| \`${escMdCell(c.cmd)}\` | ${escMdCell(c.desc)} |`),
  '',
  '## 5. Diagnostic & Dépannage Kubernetes\n',
  '| Symptôme | Cause racine | Action corrective |\n| :--- | :--- | :--- |',
  ...K8S_COURSE_FR.troubleshootingTable.map((t) => `| **${escMdCell(t.symptome)}** | ${escMdCell(t.cause)} | ${escMdCell(t.action)} |`),
  '',
  '## 6. Idées Reçues & Fausses Croyances sur Kubernetes (Vrai / Faux)\n',
  '| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |\n| :--- | :--- | :--- |',
  ...(K8S_COURSE_FR.misconceptionsTable || []).map(
    (r) => `| **${escMdCell(r.croyance)}** | ${escMdCell(r.realite)} | ${escMdCell(r.reflexe)} |`
  ),
  '',
].join('\n');
fs.writeFileSync(path.join(ROOT, 'addendum-companion-course/02_KUBERNETES_MINIKUBE_FR.md'), k8sMd, 'utf8');

const linuxMd = [
  '# Addendum 3 — Survie Linux, Réseau, systemd & Docker Compose\n',
  `${LINUX_COMPANION_FR.intro}\n`,
  '## 1. Concepts Fondamentaux Linux & Réseau\n',
  ...LINUX_COMPANION_FR.linuxConcepts.map((c) => `### ${c.subtitle}\n\n${c.text}\n`),
  ...LINUX_COMPANION_FR.sections.map((sec) => {
    const rows = sec.rows.map((c) => `| \`${escMdCell(c.cmd)}\` | ${escMdCell(c.desc)} |`).join('\n');
    return `## ${sec.title}\n\n| Commande | Rôle |\n| :--- | :--- |\n${rows}\n`;
  }),
  `## Exemple Complet \`docker-compose.yml\`\n\n\`\`\`yaml\n${LINUX_COMPANION_FR.dockerComposeExample}\n\`\`\`\n`,
  '## Idées Reçues & Pièges Classiques sous Linux, Réseau & Docker Compose (Vrai / Faux)\n',
  '| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |\n| :--- | :--- | :--- |',
  ...(LINUX_COMPANION_FR.misconceptionsTable || []).map(
    (r) => `| **${escMdCell(r.croyance)}** | ${escMdCell(r.realite)} | ${escMdCell(r.reflexe)} |`
  ),
  '',
].join('\n');
fs.writeFileSync(path.join(ROOT, 'addendum-companion-course/03_LINUX_RESEAU_SYSTEMD_FR.md'), linuxMd, 'utf8');

const capstoneMd = [
  `# ${CAPSTONE_E2E_FR.title}\n`,
  CAPSTONE_E2E_FR.badge ? `> **${CAPSTONE_E2E_FR.badge}**\n` : '',
  `${CAPSTONE_E2E_FR.intro}\n`,
  `\`\`\`mermaid\n${CAPSTONE_E2E_FR.valueStreamMermaid}\n\`\`\`\n`,
  `> ${CAPSTONE_E2E_FR.valueStreamCaption}\n`,
  '## Cartographie de la Chaîne « From Code to Production »\n',
  '| Phase | Module | Responsabilité DevOps | Outils | Verrou Bloquant (Gate) |\n| :--- | :--- | :--- | :--- | :--- |',
  ...CAPSTONE_E2E_FR.executiveMatrix.map(
    (r) =>
      `| **${escMdCell(r.phase)}** | ${escMdCell(r.day)} | ${escMdCell(r.mission)} | \`${escMdCodeCell(r.outil)}\` | ${escMdCell(r.gate)} |`
  ),
  '',
  ...CAPSTONE_E2E_FR.phases.map(
    (p) =>
      `## ${p.title}\n\n> **${p.dayBadge}**\n\n**Pourquoi un Ingénieur Senior procède ainsi** : ${p.whySenior}\n\n> **Verrou (Gate)** : ${p.gate}\n\n\`\`\`bash\n${p.commands}\n\`\`\`\n\n**Preuve attendue** : \`${String(p.expected ?? '').replace(/`/g, "'")}\`\n`
  ),
  '## Synthèse Finale : Amateur vs Ingénieur DevOps Professionnel\n',
  '| Domaine | Pratique Amateur | Standard Ingénieur DevOps Professionnel |\n| :--- | :--- | :--- |',
  ...CAPSTONE_E2E_FR.amateurVsProTable.map(
    (r) => `| **${escMdCell(r.domaine)}** | ${escMdCell(r.amateur)} | ${escMdCell(r.pro)} |`
  ),
  '',
].join('\n');
fs.writeFileSync(
  path.join(ROOT, 'addendum-companion-course/04_SYNTHESE_DU_CODE_A_LA_PRODUCTION_FR.md'),
  capstoneMd,
  'utf8'
);

const iacSqlMd = [
  `# ${IAC_SQL_WORKSHOP_FR.title}\n`,
  `> **${IAC_SQL_WORKSHOP_FR.subtitle}**\n`,
  `${IAC_SQL_WORKSHOP_FR.intro}\n`,
  '## 1. Infrastructure as Code (OpenTofu / Terraform) vs Ansible (CaC) vs ArgoCD (GitOps)\n',
  '| Critère | OpenTofu / Terraform (IaC à état `.tfstate`) | Ansible (CaC sans fichier d’état) | ArgoCD (GitOps Kubernetes) |\n| :--- | :--- | :--- | :--- |',
  ...IAC_SQL_WORKSHOP_FR.iacVsCacTable.map(
    (r) =>
      `| **${escMdCell(r.critere)}** | ${escMdCell(r.iac)} | ${escMdCell(r.cac)} | ${escMdCell(r.complement)} |`
  ),
  '',
  `\`\`\`mermaid\n${IAC_SQL_WORKSHOP_FR.iacMermaid}\n\`\`\`\n`,
  `> ${IAC_SQL_WORKSHOP_FR.iacMermaidCaption}\n`,
  '### TP Pratique OpenTofu sur VM Ubuntu 24.04 (Provider Docker Local, Zéro Heredoc — édition nano)\n',
  ...IAC_SQL_WORKSHOP_FR.tofuSteps.map((st) =>
    [
      `#### ${st.title}\n`,
      `**Objectif** : ${st.goal}\n`,
      `\`\`\`bash\n${st.commands}\n\`\`\`\n`,
      st.note ? `> **Note d’ingénierie** : ${st.note}\n` : '',
      `**Résultat attendu** : \`${String(st.expected ?? '').replace(/`/g, "'")}\`\n`,
    ]
      .filter(Boolean)
      .join('\n')
  ),
  '## 2. Migrations SQL Zero-Downtime : Protocole Expand, Dual-Write & Contract\n',
  `${IAC_SQL_WORKSHOP_FR.sqlIntro}\n`,
  `\`\`\`mermaid\n${IAC_SQL_WORKSHOP_FR.sqlMermaid}\n\`\`\`\n`,
  `> ${IAC_SQL_WORKSHOP_FR.sqlMermaidCaption}\n`,
  '### TP Pratique Python 3.12 + SQLite (100 % Hors-Ligne, Zéro Heredoc — édition nano)\n',
  ...IAC_SQL_WORKSHOP_FR.sqlSteps.map((st) =>
    [
      `#### ${st.title}\n`,
      `**Objectif** : ${st.goal}\n`,
      `\`\`\`bash\n${st.commands}\n\`\`\`\n`,
      st.note ? `> **Note d’ingénierie** : ${st.note}\n` : '',
      `**Résultat attendu** : \`${String(st.expected ?? '').replace(/`/g, "'")}\`\n`,
    ]
      .filter(Boolean)
      .join('\n')
  ),
  '## 3. Idées Reçues & Pièges Critiques en IaC (`.tfstate`) et Migrations SQL (Vrai / Faux)\n',
  '| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |\n| :--- | :--- | :--- |',
  ...(IAC_SQL_WORKSHOP_FR.misconceptionsTable || []).map(
    (r) => `| **${escMdCell(r.croyance)}** | ${escMdCell(r.realite)} | ${escMdCell(r.reflexe)} |`
  ),
  '',
].join('\n');
fs.writeFileSync(
  path.join(ROOT, 'addendum-companion-course/05_IAC_OPENTOFU_ET_MIGRATIONS_SQL_FR.md'),
  iacSqlMd,
  'utf8'
);

console.log('Synced 15 Markdown course, lab & capstone files across day-01..day-05 and addendum-companion-course.');
