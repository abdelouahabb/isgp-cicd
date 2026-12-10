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
} from './curriculumFr.js';
import { PRACTICAL_LABS_FR } from './practicalDataFr.js';
import {
  SHELL_COURSE_FR,
  K8S_COURSE_FR,
  JENKINS_COURSE_FR,
  LINUX_COMPANION_FR,
  ONPREM_STACK_COURSE_FR,
  DEVOPS_GLOSSARY_FR,
} from './addendumDataFr.js';
import { ONPREM_TUTORIALS_FR } from './onpremTutorialsFr.js';
import { DAY_QUIZZES_FR } from './quizDataFr.js';
import { WAR_ROOM_INCIDENTS_FR } from './warRoomDataFr.js';
import { CAPSTONE_E2E_FR } from './capstoneDataFr.js';

export function normalizeText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function flattenChapter(ch) {
  const parts = [ch.title];
  if (ch.paragraphs) parts.push(...ch.paragraphs);
  if (ch.callout) parts.push(ch.callout.title, ch.callout.body);
  if (ch.areasTable) {
    ch.areasTable.forEach((r) => parts.push(r.zone, r.analogie, r.explication, r.commandes));
  }
  if (ch.vocabTable) {
    ch.vocabTable.forEach((r) => parts.push(r.terme, r.analogie, r.role));
  }
  if (ch.pyramidTable) {
    ch.pyramidTable.forEach((r) => parts.push(r.niveau, r.role, r.fichier));
  }
  if (ch.rulesTable) {
    ch.rulesTable.forEach((r) => parts.push(r.regle, r.risque, r.bonnePratique));
  }
  if (ch.misconceptionsTable) {
    ch.misconceptionsTable.forEach((r) => parts.push(r.croyance, r.realite, r.reflexe));
  }
  if (ch.blindTrapsTable) {
    ch.blindTrapsTable.forEach((r) => parts.push(r.aveugle, r.danger, r.ingenieur));
  }
  if (ch.comparisonTable) {
    ch.comparisonTable.forEach((r) => parts.push(r.methode, r.principe, r.quand));
  }
  if (ch.subTopics) {
    ch.subTopics.forEach((s) =>
      parts.push(s.subtitle, s.text, ...(Array.isArray(s.bullets) ? s.bullets : []))
    );
  }
  if (ch.codeExample) parts.push(ch.codeExample);
  if (ch.secondaryCodeExample) parts.push(ch.secondaryCodeExample);
  return parts.filter(Boolean).join(' ');
}

function buildSearchIndex() {
  const docs = [];

  const addDoc = ({ id, dayId, tab, subTab, anchorId, location, title, body }) => {
    const cleanBody = String(body || '').replace(/\s+/g, ' ').trim();
    docs.push({
      id,
      dayId,
      tab,
      subTab,
      anchorId,
      location,
      title,
      body: cleanBody,
      normTitle: normalizeText(title),
      normBody: normalizeText(`${title} ${location} ${cleanBody}`),
    });
  };

  // Day 1 Theory
  GIT_THEORY_CHAPTERS_FR.forEach((ch) => {
    addDoc({
      id: `d1-ch-${ch.id}`,
      dayId: 'day-01',
      tab: 'theory',
      anchorId: ch.id,
      location: 'Jour 1 · Cours Git',
      title: ch.title,
      body: flattenChapter(ch),
    });
  });

  // Day 1 Git Commands
  GIT_COMMAND_GROUPS_FR.forEach((group, gi) => {
    group.commands.forEach((c, ci) => {
      addDoc({
        id: `d1-cmd-${gi}-${ci}`,
        dayId: 'day-01',
        tab: 'theory',
        anchorId: `cmd-day-01-${gi}-${ci}`,
        location: 'Jour 1 · Commande Git',
        title: c.example || c.cmd,
        body: [group.category, c.cmd, c.description, c.example, c.output, group.sessionTitle]
          .filter(Boolean)
          .join(' — '),
      });
    });
  });

  // Days 2-5 Command Cheatsheets
  [
    { dayId: 'day-02', label: 'Jour 2 · Commande CI', groups: CI_COMMAND_GROUPS_FR },
    { dayId: 'day-03', label: 'Jour 3 · Commande Docker', groups: DAY3_COMMAND_GROUPS_FR },
    { dayId: 'day-04', label: 'Jour 4 · Commande Pipeline', groups: DAY4_COMMAND_GROUPS_FR },
    { dayId: 'day-05', label: 'Jour 5 · Commande Production', groups: DAY5_COMMAND_GROUPS_FR },
  ].forEach(({ dayId, label, groups }) => {
    groups.forEach((group, gi) => {
      group.commands.forEach((c, ci) => {
        addDoc({
          id: `${dayId}-cmd-${gi}-${ci}`,
          dayId,
          tab: 'theory',
          anchorId: `cmd-${dayId}-${gi}-${ci}`,
          location: label,
          title: c.example || c.cmd,
          body: [group.category, c.cmd, c.description, c.example, c.output, group.sessionTitle]
            .filter(Boolean)
            .join(' — '),
        });
      });
    });
  });

  // Day 1 Conflicts & Rescue Matrix
  addDoc({
    id: 'd1-conflicts-main',
    dayId: 'day-01',
    tab: 'conflicts',
    anchorId: 'sec-conflicts',
    location: 'Jour 1 · Conflits Git',
    title: GIT_CONFLICT_COURSE_FR.introTitle,
    body: [
      ...GIT_CONFLICT_COURSE_FR.introParagraphs,
      ...GIT_CONFLICT_COURSE_FR.steps,
      GIT_CONFLICT_COURSE_FR.markerExample,
    ].join(' '),
  });
  GIT_CONFLICT_COURSE_FR.rescueMatrix.forEach((r, idx) => {
    addDoc({
      id: `d1-rescue-${idx}`,
      dayId: 'day-01',
      tab: 'conflicts',
      anchorId: 'sec-rescue-matrix',
      location: 'Jour 1 · Guide de Survie Git',
      title: r.fix,
      body: `${r.panic} — ${r.note}`,
    });
  });
  (GIT_CONFLICT_COURSE_FR.catastrophes || []).forEach((cat) => {
    addDoc({
      id: `d1-${cat.id}`,
      dayId: 'day-01',
      tab: 'conflicts',
      anchorId: cat.id,
      location: 'Jour 1 · Catastrophe Git & Sauvetage',
      title: cat.title,
      body: `${cat.story} ${cat.underTheHood} ${cat.rescueCommands} ${cat.prevention}`,
    });
  });

  // Days 2-5 Theory & Diagnostics
  const standardDays = [
    { dayId: 'day-02', label: 'Jour 2 · CI & Tests', chapters: CI_THEORY_CHAPTERS_FR, diags: CI_DIAGNOSTIC_MATRIX_FR },
    { dayId: 'day-03', label: 'Jour 3 · Build & Docker', chapters: DAY3_THEORY_CHAPTERS_FR, diags: DAY3_DIAGNOSTIC_MATRIX_FR },
    { dayId: 'day-04', label: 'Jour 4 · Pipelines YAML', chapters: DAY4_THEORY_CHAPTERS_FR, diags: DAY4_DIAGNOSTIC_MATRIX_FR },
    { dayId: 'day-05', label: 'Jour 5 · CD & Observabilité', chapters: DAY5_THEORY_CHAPTERS_FR, diags: DAY5_DIAGNOSTIC_MATRIX_FR },
  ];

  standardDays.forEach(({ dayId, label, chapters, diags }) => {
    chapters.forEach((ch) => {
      addDoc({
        id: `${dayId}-${ch.id}`,
        dayId,
        tab: 'theory',
        anchorId: ch.id,
        location: label,
        title: ch.title,
        body: flattenChapter(ch),
      });
    });
    diags.forEach((d, idx) => {
      addDoc({
        id: `${dayId}-diag-${idx}`,
        dayId,
        tab: 'theory',
        anchorId: `diag-${dayId}-${idx}`,
        location: `${label} · Diagnostic`,
        title: d.symptome,
        body: `${d.cause} ${d.action}`,
      });
    });
  });

  // Real Ubuntu Practical Labs (Days 1-5)
  Object.entries(PRACTICAL_LABS_FR).forEach(([dayId, lab]) => {
    const dayNum = dayId.replace('day-0', '');
    lab.steps.forEach((st) => {
      addDoc({
        id: `tp-${dayId}-${st.id}`,
        dayId,
        tab: 'practical',
        anchorId: st.id,
        location: `Jour ${dayNum} · TP Réel Ubuntu`,
        title: st.title,
        body: `${st.goal} ${st.commands} ${st.note || ''} ${st.followUpCommands || ''} ${st.expected || ''}`,
      });
    });
  });

  // Addendum — Shell/Bash
  addDoc({
    id: 'add-shell-intro',
    dayId: 'addendum',
    tab: 'add-shell',
    anchorId: 'add-shell-intro',
    location: 'Addendum · Shell & Bash',
    title: 'Scripting Shell & Mode Strict (set -euo pipefail)',
    body: [
      SHELL_COURSE_FR.intro,
      ...SHELL_COURSE_FR.strictModeTable.map((r) => `${r.option} ${r.role} ${r.why}`),
      ...SHELL_COURSE_FR.syntaxReference.map((r) => `${r.concept} ${r.syntax} ${r.note}`),
    ].join(' '),
  });
  SHELL_COURSE_FR.devopsToolsTable.forEach((t, idx) => {
    addDoc({
      id: `add-shell-tool-${idx}`,
      dayId: 'addendum',
      tab: 'add-shell',
      anchorId: `add-shell-tool-${idx}`,
      location: 'Addendum · Outil CLI Bash',
      title: t.tool,
      body: t.use,
    });
  });
  SHELL_COURSE_FR.practicalScripts.forEach((sc, idx) => {
    addDoc({
      id: `add-shell-script-${idx}`,
      dayId: 'addendum',
      tab: 'add-shell',
      anchorId: `add-shell-script-${idx}`,
      location: 'Addendum · Script Bash',
      title: sc.title,
      body: `${sc.description} ${sc.code}`,
    });
  });

  // Addendum — Kubernetes & Minikube
  addDoc({
    id: 'add-k8s-intro',
    dayId: 'addendum',
    tab: 'add-k8s',
    anchorId: 'add-k8s-intro',
    location: 'Addendum · Kubernetes (Minikube)',
    title: 'Kubernetes : Cluster, Pod, Deployment, Service, ConfigMap & Probes',
    body: [
      K8S_COURSE_FR.intro,
      ...K8S_COURSE_FR.objectsTable.map((o) => `${o.obj} ${o.analogie} ${o.role}`),
    ].join(' '),
  });
  if (K8S_COURSE_FR.imageIsolation) {
    addDoc({
      id: 'add-k8s-images',
      dayId: 'addendum',
      tab: 'add-k8s',
      anchorId: 'add-k8s-images',
      location: 'Addendum · Kubernetes (Minikube)',
      title: K8S_COURSE_FR.imageIsolation.title,
      body: [
        ...K8S_COURSE_FR.imageIsolation.paragraphs,
        ...K8S_COURSE_FR.imageIsolation.methodsTable.map(
          (m) => `${m.methode} ${m.commande} ${m.explication}`
        ),
        K8S_COURSE_FR.imageIsolation.pullPolicyNote,
      ].join(' '),
    });
  }
  K8S_COURSE_FR.minikubeSteps.forEach((st) => {
    addDoc({
      id: `add-k8s-${st.id}`,
      dayId: 'addendum',
      tab: 'add-k8s',
      anchorId: st.id,
      location: 'Addendum · TP Minikube Ubuntu',
      title: st.title,
      body: `${st.goal} ${st.commands} ${st.expected || ''}`,
    });
  });
  K8S_COURSE_FR.kubectlCheatsheet.forEach((c, idx) => {
    addDoc({
      id: `add-kubectl-${idx}`,
      dayId: 'addendum',
      tab: 'add-k8s',
      anchorId: `add-kubectl-${idx}`,
      location: 'Addendum · Commande kubectl',
      title: c.cmd,
      body: c.desc,
    });
  });
  (K8S_COURSE_FR.troubleshootingTable || []).forEach((row, idx) => {
    addDoc({
      id: `add-k8s-diag-${idx}`,
      dayId: 'addendum',
      tab: 'add-k8s',
      anchorId: `add-k8s-diag-${idx}`,
      location: 'Addendum · Diagnostic Kubernetes',
      title: row.symptome,
      body: `${row.cause} ${row.action}`,
    });
  });

  // Addendum — Jenkins (Tutoriel Complet)
  addDoc({
    id: 'add-jenkins-intro',
    dayId: 'addendum',
    tab: 'add-jenkins',
    anchorId: 'add-jenkins-intro',
    location: 'Addendum · Jenkins',
    title: 'Tutoriel Complet Jenkins : Architecture Controller / Agent, Jenkinsfile & Ubuntu 24.04',
    body: [
      JENKINS_COURSE_FR.intro,
      ...JENKINS_COURSE_FR.vocabTable.map((v) => `${v.terme} ${v.analogie} ${v.role}`),
      ...JENKINS_COURSE_FR.comparisonTable.map((c) => `${c.methode} ${c.principe} ${c.quand}`),
    ].join(' '),
  });
  JENKINS_COURSE_FR.steps.forEach((step) => {
    addDoc({
      id: `add-jenkins-${step.id}`,
      dayId: 'addendum',
      tab: 'add-jenkins',
      anchorId: step.id,
      location: 'Addendum · TP Jenkins Ubuntu',
      title: step.title,
      body: `${step.goal} ${step.commands} ${step.note || ''} ${step.expected}`,
    });
  });
  JENKINS_COURSE_FR.cheatsheet.forEach((row, i) => {
    addDoc({
      id: `add-jenkins-cmd-${i}`,
      dayId: 'addendum',
      tab: 'add-jenkins',
      anchorId: `add-jenkins-cmd-${i}`,
      location: 'Addendum · Commande Jenkins',
      title: row.cmd,
      body: row.desc,
    });
  });
  JENKINS_COURSE_FR.troubleshootingTable.forEach((row, i) => {
    addDoc({
      id: `add-jenkins-diag-${i}`,
      dayId: 'addendum',
      tab: 'add-jenkins',
      anchorId: `add-jenkins-diag-${i}`,
      location: 'Addendum · Diagnostic Jenkins',
      title: row.symptome,
      body: `${row.cause} ${row.action}`,
    });
  });

  // Addendum — Linux, Réseau & Docker Compose
  LINUX_COMPANION_FR.sections.forEach((sec, si) => {
    sec.rows.forEach((r, ri) => {
      addDoc({
        id: `add-linux-${si}-${ri}`,
        dayId: 'addendum',
        tab: 'add-linux',
        anchorId: `add-linux-${si}-${ri}`,
        location: `Addendum · ${sec.title}`,
        title: r.cmd,
        body: r.desc,
      });
    });
  });
  addDoc({
    id: 'add-docker-compose',
    dayId: 'addendum',
    tab: 'add-linux',
    anchorId: 'add-docker-compose',
    location: 'Addendum · Docker Compose',
    title: 'docker-compose.yml (Tornado + Nginx)',
    body: LINUX_COMPANION_FR.dockerComposeExample,
  });

  // Addendum — Stack On-Premise (Offline)
  addDoc({
    id: 'add-onprem-intro',
    dayId: 'addendum',
    tab: 'add-onprem',
    subTab: 'overview',
    anchorId: 'add-onprem-intro',
    location: 'Addendum · Stack On-Premise',
    title: 'Usine Logicielle DevOps 100 % Souveraine & Offline (Gitea, Nexus, Harbor, SonarQube, Vault, Ansible, Grafana)',
    body: `${ONPREM_STACK_COURSE_FR.intro} ${ONPREM_STACK_COURSE_FR.equivalenceTable.map((r) => `${r.maillon} ${r.onprem} ${r.why}`).join(' ')}`,
  });
  ONPREM_STACK_COURSE_FR.pillars.forEach((p, idx) => {
    addDoc({
      id: `add-onprem-pillar-${idx}`,
      dayId: 'addendum',
      tab: 'add-onprem',
      subTab: 'overview',
      anchorId: 'add-onprem-pillars',
      location: 'Addendum · Stack On-Premise',
      title: p.subtitle,
      body: p.text,
    });
  });
  ONPREM_STACK_COURSE_FR.offlineCheatsheet.forEach((c, idx) => {
    addDoc({
      id: `add-onprem-cmd-${idx}`,
      dayId: 'addendum',
      tab: 'add-onprem',
      subTab: 'overview',
      anchorId: `add-onprem-cmd-${idx}`,
      location: 'Addendum · Commande On-Premise',
      title: c.cmd.split('\n')[0],
      body: `${c.cmd} ${c.desc}`,
    });
  });

  // Addendum — Tutoriels dédiés par outil On-Premise (Gitea, Nexus/Harbor, SonarQube/Trivy, Vault, Ansible/ArgoCD, Prometheus/Grafana)
  ONPREM_TUTORIALS_FR.forEach((tut) => {
    addDoc({
      id: `add-onprem-tut-${tut.id}`,
      dayId: 'addendum',
      tab: 'add-onprem',
      subTab: tut.id,
      anchorId: `add-onprem-tut-${tut.id}`,
      location: `Addendum · Session ${tut.tabLabel}`,
      title: tut.title,
      body: `${tut.intro} ${(tut.deepConcepts || []).map((c) => `${c.subtitle} ${c.text}`).join(' ')} ${tut.vocabTable.map((v) => `${v.terme} ${v.role}`).join(' ')}`,
    });
    tut.steps.forEach((step) => {
      addDoc({
        id: `add-onprem-step-${step.id}`,
        dayId: 'addendum',
        tab: 'add-onprem',
        subTab: tut.id,
        anchorId: step.id,
        location: `Addendum · TP ${tut.tabLabel}`,
        title: step.title,
        body: `${step.goal} ${step.commands} ${step.note || ''} ${step.expected || ''}`,
      });
    });
    tut.troubleshooting.forEach((tr, ti) => {
      addDoc({
        id: `add-onprem-trouble-${tut.id}-${ti}`,
        dayId: 'addendum',
        tab: 'add-onprem',
        subTab: tut.id,
        anchorId: `add-onprem-trouble-${tut.id}-${ti}`,
        location: `Addendum · Dépannage ${tut.tabLabel}`,
        title: tr.symptome,
        body: `${tr.cause} ${tr.action}`,
      });
    });
  });

  // Certification Quizzes (60 scenario questions across Days 1-5)
  Object.entries(DAY_QUIZZES_FR).forEach(([dayId, qz]) => {
    const dayNum = dayId.replace('day-0', '');
    qz.questions.forEach((q, qi) => {
      addDoc({
        id: `quiz-${dayId}-${q.id}`,
        dayId,
        tab: 'quiz',
        anchorId: q.id,
        location: `Jour ${dayNum} · Quiz (Q${qi + 1})`,
        title: q.question,
        body: `${q.options.join(' ')} ${q.explanation}`,
      });
    });
  });

  // Addendum — Glossaire
  DEVOPS_GLOSSARY_FR.forEach((g, idx) => {
    addDoc({
      id: `add-gloss-${idx}`,
      dayId: 'addendum',
      tab: 'add-glossary',
      anchorId: `gloss-${idx}`,
      location: 'Addendum · Glossaire DevOps',
      title: g.term,
      body: [g.analogie, g.category, g.def].filter(Boolean).join(' — '),
    });
  });

  // Addendum — Idées Reçues (Shell, Kubernetes, Linux, On-Premise)
  [
    {
      id: 'add-shell-misconceptions',
      tab: 'add-shell',
      anchorId: 'add-shell-misconceptions',
      location: 'Addendum · Idées Reçues Bash',
      rows: SHELL_COURSE_FR.misconceptionsTable,
    },
    {
      id: 'add-k8s-misconceptions',
      tab: 'add-k8s',
      anchorId: 'add-k8s-misconceptions',
      location: 'Addendum · Idées Reçues Kubernetes',
      rows: K8S_COURSE_FR.misconceptionsTable,
    },
    {
      id: 'add-linux-misconceptions',
      tab: 'add-linux',
      anchorId: 'add-linux-misconceptions',
      location: 'Addendum · Idées Reçues Linux & Compose',
      rows: LINUX_COMPANION_FR.misconceptionsTable,
    },
    {
      id: 'add-onprem-misconceptions',
      tab: 'add-onprem',
      subTab: 'overview',
      anchorId: 'add-onprem-misconceptions',
      location: 'Addendum · Idées Reçues On-Premise',
      rows: ONPREM_STACK_COURSE_FR.misconceptionsTable,
    },
  ].forEach(({ id, tab, subTab, anchorId, location, rows }) => {
    (rows || []).forEach((r, idx) => {
      addDoc({
        id: `${id}-${idx}`,
        dayId: 'addendum',
        tab,
        subTab,
        anchorId,
        location,
        title: r.croyance,
        body: `${r.realite} ${r.reflexe}`,
      });
    });
  });

  // War Room SRE — 12 Incidents de Production Réels
  WAR_ROOM_INCIDENTS_FR.forEach((inc) => {
    addDoc({
      id: `warroom-${inc.id}`,
      dayId: 'mastery',
      tab: 'war-room',
      anchorId: inc.id,
      location: `War Room SRE · ${inc.dayLabel}`,
      title: inc.title,
      body: `${inc.context} ${inc.terminalLog} ${inc.rootCauseOptions.join(' ')} ${inc.actionOptions.join(' ')} ${inc.postMortem}`,
    });
  });

  // Synthèse Finale : Du Code à la Production (10 Phases Bout-en-Bout + Amateur vs Pro)
  addDoc({
    id: 'capstone-overview',
    dayId: 'capstone',
    tab: 'e2e',
    anchorId: 'cap-valuestream',
    location: 'Du Code à la Prod · Vue d’Ensemble',
    title: CAPSTONE_E2E_FR.title,
    body: `${CAPSTONE_E2E_FR.intro} ${CAPSTONE_E2E_FR.executiveMatrix.map((r) => `${r.phase} ${r.mission} ${r.outil} ${r.gate}`).join(' ')}`,
  });
  CAPSTONE_E2E_FR.phases.forEach((p) => {
    addDoc({
      id: `capstone-${p.id}`,
      dayId: 'capstone',
      tab: 'e2e',
      anchorId: p.id,
      location: `Du Code à la Prod · Phase ${p.phaseNumber}/10`,
      title: p.title,
      body: `${p.whySenior} ${p.gate} ${p.commands} ${p.expected}`,
    });
  });
  addDoc({
    id: 'capstone-amateur-vs-pro',
    dayId: 'capstone',
    tab: 'e2e',
    anchorId: 'cap-amateur-vs-pro',
    location: 'Du Code à la Prod · Synthèse',
    title: 'Synthèse Finale : Amateur vs Ingénieur DevOps Professionnel (Les 10 Différences)',
    body: CAPSTONE_E2E_FR.amateurVsProTable.map((r) => `${r.domaine} ${r.amateur} ${r.pro}`).join(' '),
  });

  // Cartographie des 24 Concepts DevOps & Calculateur SRE (DORA / SLO / Burn-Rate)
  addDoc({
    id: 'capstone-concepts-architecture',
    dayId: 'capstone',
    tab: 'concepts',
    anchorId: 'concepts-architecture',
    location: 'Du Code à la Prod · Cartographie Concepts',
    title: 'Cartographie Globale & Matrice d’Architecture des 24 Concepts DevOps (Jours 1 à 5)',
    body: 'Trunk-Based Development Feature Flags DAG Git objects reflog force-with-lease Gitea Contract Testing OpenAPI JSON Schema Tests Flaky AST Ruff couverture de branches SAST Bandit SCA pip-audit SonarQube Nexus Distroless Cosign SLSA Multi-Stage Non-Root Namespaces cgroups OverlayFS Digest SHA-256 SBOM Trivy CI Push GitOps Pull ArgoCD Promotion Artefact Jenkinsfile HashiCorp Vault AppRole Bash strict Backoff Jitter Progressive Delivery Canary Blue/Green Rollback Sondes livez readyz Expand Contract SQL Golden Signals SLI SLO Ansible PDB',
  });
  addDoc({
    id: 'capstone-dora-slo-calculator',
    dayId: 'capstone',
    tab: 'concepts',
    anchorId: 'dora-slo-calculator',
    location: 'Du Code à la Prod · Simulateur DORA & SLO',
    title: 'Calculateur d’Ingénierie SRE : Niveau DORA, Budget d’Erreur SLO & Fenêtre de Burn-Rate',
    body: 'Simulateur mathématique déterministe des 4 métriques DORA (Deployment Frequency, Lead Time for Changes, Change Failure Rate CFR, Mean Time To Restore MTTR, niveaux Élite Haute Moyenne Basse) et calculateur de Budget d’Erreur SLO (99.0% 99.5% 99.9% 99.95% 99.99% sur 30 jours 43 200 min et 365 jours, indisponibilité tolérée, requêtes 5xx autorisées, Burn-Rate multi-fenêtres Google SRE 14.4x 6x et gouvernance gel des features vs livraisons autorisées).',
  });

  return docs;
}

export const SEARCH_INDEX = buildSearchIndex();

function extractSnippet(body, queryTokens) {
  if (!body) return '';
  const norm = normalizeText(body);
  let firstPos = -1;
  for (const tok of queryTokens) {
    const idx = norm.indexOf(tok);
    if (idx !== -1 && (firstPos === -1 || idx < firstPos)) {
      firstPos = idx;
    }
  }
  if (firstPos === -1) return body.slice(0, 150) + (body.length > 150 ? '…' : '');
  const start = Math.max(0, firstPos - 45);
  const end = Math.min(body.length, start + 165);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < body.length ? '…' : '';
  return prefix + body.slice(start, end).trim() + suffix;
}

export function searchCurriculum(rawQuery, limit = 14) {
  const cleaned = normalizeText(rawQuery).trim();
  if (cleaned.length < 2) return [];

  const tokens = cleaned.split(/\s+/).filter(Boolean);
  const scored = [];

  for (const doc of SEARCH_INDEX) {
    let matchesAll = true;
    let score = 0;

    for (const tok of tokens) {
      const inTitle = doc.normTitle.includes(tok);
      const inBody = doc.normBody.includes(tok);
      if (!inTitle && !inBody) {
        matchesAll = false;
        break;
      }
      if (inTitle) score += 10;
      if (doc.normTitle.startsWith(tok)) score += 6;
      if (inBody) score += 2;
    }

    if (matchesAll) {
      scored.push({
        ...doc,
        score,
        snippet: extractSnippet(doc.body, tokens),
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}
