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

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const escMdCell = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

function renderChapterMd(ch) {
  const out = [`## ${ch.title}\n`];
  if (ch.paragraphs) {
    ch.paragraphs.forEach((p) => out.push(`${p}\n`));
  }
  if (ch.callout) {
    out.push(`> **${ch.callout.title}**\n> ${ch.callout.body}\n`);
  }
  if (ch.mermaidDiagram) {
    out.push(`\`\`\`mermaid\n${ch.mermaidDiagram}\n\`\`\`\n`);
  }
  if (ch.areasTable) {
    out.push('| Zone Git | Analogie | Rôle | Commandes |\n| :--- | :--- | :--- | :--- |');
    ch.areasTable.forEach((r) =>
      out.push(`| **${r.zone}** | ${r.analogie} | ${r.explication} | \`${r.commandes}\` |`)
    );
    out.push('');
  }
  if (ch.vocabTable) {
    out.push('| Notion | Image simple | Rôle concret |\n| :--- | :--- | :--- |');
    ch.vocabTable.forEach((r) =>
      out.push(`| **${r.terme}** | ${r.analogie} | ${r.role} |`)
    );
    out.push('');
  }
  if (ch.pyramidTable) {
    out.push('| Niveau | Vitesse | Rôle | Fichier |\n| :--- | :--- | :--- | :--- |');
    ch.pyramidTable.forEach((r) =>
      out.push(`| **${r.niveau}** | ${r.vitesse} | ${r.role} | \`${r.fichier}\` |`)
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
        `| \`${escMdCell(r.aveugle)}\` | ${escMdCell(r.danger)} | \`${escMdCell(r.ingenieur.replace(/\n/g, ' ; '))}\` |`
      )
    );
    out.push('');
  }
  if (ch.rulesTable) {
    out.push('| Règle / Point clé | Risque / Pourquoi | Bonne pratique |\n| :--- | :--- | :--- |');
    ch.rulesTable.forEach((r) =>
      out.push(
        `| **${r.regle.replace(/\n/g, ' ')}** | ${r.risque} | \`${r.bonnePratique.replace(/\n/g, ' ')}\` |`
      )
    );
    out.push('');
  }
  if (ch.comparisonTable) {
    out.push('| Approche / Outil | Principe | Quand l’utiliser |\n| :--- | :--- | :--- |');
    ch.comparisonTable.forEach((r) =>
      out.push(`| **${r.methode.replace(/\n/g, ' ')}** | ${r.principe} | ${r.quand} |`)
    );
    out.push('');
  }
  if (ch.subTopics) {
    ch.subTopics.forEach((s) => {
      out.push(`### ${s.subtitle}\n\n${s.text}\n`);
    });
  }
  if (ch.codeExample) {
    out.push(`\`\`\`bash\n${ch.codeExample}\n\`\`\`\n`);
  }
  if (ch.secondaryCodeExample) {
    out.push(`\`\`\`bash\n${ch.secondaryCodeExample}\n\`\`\`\n`);
  }
  return out.join('\n');
}

function renderCheatsheetMd(groups) {
  const out = ['## Aide-Mémoire des Commandes & Exemples Concrets (`PulseOrder`)\n'];
  for (const g of groups) {
    out.push(`### ${g.category}\n`);
    out.push('| Syntaxe | Rôle | Exemple concret & Sortie |\n| :--- | :--- | :--- |');
    for (const c of g.commands) {
      const ex = c.example ? `\`${c.example}\`${c.output ? ` → *${c.output}*` : ''}` : '—';
      out.push(`| \`${c.cmd}\` | ${c.description} | ${ex} |`);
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
  items.forEach((i) => out.push(`| **${i.term}** | ${i.analogie} | ${i.def} |`));
  out.push('');
  return out.join('\n');
}

function renderDiagnosticsMd(rows) {
  if (!rows?.length) return '';
  const out = [
    '## Matrice de Diagnostic & Dépannage\n',
    '| Symptôme / Erreur | Cause probable | Action corrective |\n| :--- | :--- | :--- |',
  ];
  rows.forEach((r) => out.push(`| \`${r.symptome}\` | ${r.cause} | ${r.action} |`));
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
      if (c.catastrophes?.length) {
        out.push('## Dossier Noir : Les 8 Grandes Catastrophes Git & Playbooks de Sauvetage\n');
        c.catastrophes.forEach((cat) => {
          out.push(
            `### ${cat.title} (${cat.severity})\n\n- **Scénario :** ${cat.story}\n- **Sous le capot :** ${cat.underTheHood}\n- **Prévention :** ${cat.prevention}\n\n\`\`\`bash\n${cat.rescueCommands}\n\`\`\`\n`
          );
        });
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
  '## 1. Fondamentaux Bash\n',
  ...SHELL_COURSE_FR.fundamentals.map((f) => `### ${f.subtitle}\n\n${f.text}\n`),
  '## 2. Mode Strict (`set -euo pipefail`)\n',
  '| Option | Rôle | Pourquoi est-ce vital en CI/CD ? |\n| :--- | :--- | :--- |',
  ...SHELL_COURSE_FR.strictModeTable.map((r) => `| \`${escMdCell(r.option)}\` | ${escMdCell(r.role)} | ${escMdCell(r.why)} |`),
  '',
  '## 3. Syntaxe Essentielle\n',
  '| Concept | Syntaxe | Note |\n| :--- | :--- | :--- |',
  ...SHELL_COURSE_FR.syntaxReference.map((r) => `| **${escMdCell(r.concept)}** | \`${escMdCell(r.syntax)}\` | ${escMdCell(r.note)} |`),
  '',
  '## 4. Outils CLI Indispensables en Pipeline\n',
  '| Outil | Usage DevOps |\n| :--- | :--- |',
  ...SHELL_COURSE_FR.devopsToolsTable.map((r) => `| \`${escMdCell(r.tool)}\` | ${escMdCell(r.use)} |`),
  '',
  '## 5. Scripts Pratiques Prêts pour la Production\n',
  ...SHELL_COURSE_FR.practicalScripts.map(
    (s) => `### ${s.title}\n\n${s.description}\n\n\`\`\`bash\n${s.code}\n\`\`\`\n`
  ),
  '## 6. Idées Reçues & Erreurs Classiques en Scripting Shell (Vrai / Faux)\n',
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
  `${CAPSTONE_E2E_FR.intro}\n`,
  `\`\`\`mermaid\n${CAPSTONE_E2E_FR.valueStreamMermaid}\n\`\`\`\n`,
  `> ${CAPSTONE_E2E_FR.valueStreamCaption}\n`,
  '## Cartographie de la Chaîne « From Code to Production »\n',
  '| Phase | Module | Responsabilité DevOps | Outils | Verrou Bloquant (Gate) |\n| :--- | :--- | :--- | :--- | :--- |',
  ...CAPSTONE_E2E_FR.executiveMatrix.map(
    (r) =>
      `| **${escMdCell(r.phase)}** | ${escMdCell(r.day)} | ${escMdCell(r.mission)} | \`${escMdCell(r.outil)}\` | ${escMdCell(r.gate)} |`
  ),
  '',
  ...CAPSTONE_E2E_FR.phases.map(
    (p) =>
      `## ${p.title}\n\n**Pourquoi un Ingénieur Senior procède ainsi** : ${p.whySenior}\n\n> **Verrou (Gate)** : ${p.gate}\n\n\`\`\`bash\n${p.commands}\n\`\`\`\n\n**Preuve attendue** : \`${p.expected}\`\n`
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

console.log('Synced 14 Markdown course, lab & capstone files across day-01..day-05 and addendum-companion-course.');
