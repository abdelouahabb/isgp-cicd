import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  X,
  ArrowUpRight,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Activity,
  Layers,
  Sliders,
} from 'lucide-react';
import { MermaidDiagram } from './MermaidDiagram.jsx';
import { normalizeText } from './searchIndex.js';

const DORA_SLO_STORAGE_KEY = 'bootcamp_dora_slo_v1';

const CONCEPT_DOMAINS = [
  'Tous',
  '1. Git & Trunk-Based',
  '2. CI, Contrats & Qualité',
  '3. Supply-Chain & Conteneurs',
  '4. Pipelines, Vault & GitOps',
  '5. Progressive Delivery & SRE',
];

const ARCHITECTURE_MERMAID = `flowchart LR
  D1["1. Git Trunk-Based & Feature Flags"] --> D2["2. CI AST, Contrats OpenAPI & SAST"]
  D2 --> D3["3. Image Distroless, Digest SHA-256 & Cosign"]
  D3 --> D4["4. Promotion Immuable, Vault AppRole & GitOps Pull"]
  D4 --> D5["5. Canary / Blue-Green, Sondes & Rollback < 1s"]
  D5 --> SRE["6. Golden Signals, Métriques DORA & Budget SLO"]
  SRE -->|"Feedback & Gouvernance"| D1`;

const ARCHITECTURE_CAPTION =
  'Boucle d’ingénierie DevOps & SRE bout-en-bout : du commit Trunk-Based sous Feature Flag jusqu’à la livraison progressive gouvernée par les 4 métriques DORA et le Budget d’Erreur SLO.';

export const DEVOPS_CONCEPT_MAP_FR = [
  // 1. Git & Trunk-Based (5)
  {
    id: 'trunk-feature-flags',
    domain: '1. Git & Trunk-Based',
    moduleLabel: 'Jour 1 · Chap. 14',
    concept: 'Trunk-Based Development & Feature Flags',
    problem:
      'Les branches de longue durée (GitFlow sur plusieurs semaines) créent un Merge Hell massif et bloquent les correctifs urgents.',
    mechanism:
      'Intégration quotidienne sur main via des branches courtes (< 24h) tandis que l’activation métier est découplée du déploiement par un interrupteur de configuration (Feature Toggle).',
    antiPattern:
      'Garder une branche feature/refonte isolée 3 semaines et confondre « déployer le binaire » avec « ouvrir la fonctionnalité aux clients ».',
    dayId: 'day-01',
    tab: 'theory',
    anchorId: 'ch11-branching',
  },
  {
    id: 'git-dag-objects',
    domain: '1. Git & Trunk-Based',
    moduleLabel: 'Jour 1 · Chap. 11',
    concept: 'Graphe DAG & Objets Immuables (.git/objects)',
    problem:
      'Manipuler Git à l’aveugle fait craindre la perte de code lors d’un checkout, d’un reset ou d’un détachement de HEAD.',
    mechanism:
      'Stockage adressable par contenu SHA-1/SHA-256 de 4 objets (blob, tree, commit, tag annoté) reliés par un graphe orienté acyclique où les branches ne sont que des pointeurs légers de 41 octets.',
    antiPattern:
      'Croire que Git stocke des « différences ligne à ligne » fragiles ou supprimer le dossier .git/ pour « nettoyer » un dépôt.',
    dayId: 'day-01',
    tab: 'theory',
    anchorId: 'ch8',
  },
  {
    id: 'git-reflog-rescue',
    domain: '1. Git & Trunk-Based',
    moduleLabel: 'Jour 1 · Survie',
    concept: 'Sauvetage Forensique (git reflog & --force-with-lease)',
    problem:
      'Un git reset --hard malheureux, une suppression de branche non fusionnée ou un push forcé écrase le travail d’un collègue.',
    mechanism:
      'Le journal local .git/logs/HEAD enregistre chaque mouvement de pointeur pendant 90 jours ; --force-with-lease vérifie atomiquement la référence distante ( Compare-And-Swap ) avant réécriture.',
    antiPattern:
      'Exécuter git push --force sur une branche partagée ou lancer git clean -fdx sur des fichiers non suivis jamais indexés.',
    dayId: 'day-01',
    tab: 'conflicts',
    anchorId: 'cat-1-wipe-history',
  },
  {
    id: 'git-merge-vs-rebase',
    domain: '1. Git & Trunk-Based',
    moduleLabel: 'Jour 1 · Chap. 4',
    concept: 'Règle d’Or git merge vs git rebase Local',
    problem:
      'Un historique pollué de merges croisés illisibles ou, à l’inverse, des commits dupliqués après réécriture d’une branche publique.',
    mechanism:
      'Rebase réécrit des SHA neufs pour linéariser une branche strictement locale avant PR ; Merge crée un commit de jonction à deux parents préservant l’historique public.',
    antiPattern:
      'Faire un git rebase sur main ou sur une branche déjà tirée par d’autres développeurs, forçant toute l’équipe à des résolutions fantômes.',
    dayId: 'day-01',
    tab: 'theory',
    anchorId: 'ch4',
  },
  {
    id: 'gitea-branch-protection',
    domain: '1. Git & Trunk-Based',
    moduleLabel: 'Jour 1 · Chap. 13',
    concept: 'Forge Git Souveraine (Gitea) & Protection de Branche',
    problem:
      'Dépendre d’un SaaS externe en réseau bancaire/industriel isolé ou autoriser des commits directs non revus sur main.',
    mechanism:
      'Forge auto-hébergée imposant Pull Request obligatoire, revue par les pairs, statut Webhook CI vert requis et interdiction matérielle du push direct sur main.',
    antiPattern:
      'Travailler directement sur main avec un compte administrateur qui contourne les règles de vérification automatique.',
    dayId: 'day-01',
    tab: 'theory',
    anchorId: 'ch10',
  },

  // 2. CI, Contrats & Qualité (5)
  {
    id: 'api-contracts-flaky',
    domain: '2. CI, Contrats & Qualité',
    moduleLabel: 'Jour 2 · Chap. 10',
    concept: 'Contrats d’API (OpenAPI / Schema) & Éradication des Tests Flaky',
    problem:
      'Les tests unitaires mockés passent à 100 % alors que le champ JSON a changé, ou l’équipe relance le pipeline (« Retry ») à cause de tests instables.',
    mechanism:
      'Validation automatique du schéma JSON/OpenAPI producteur-consommateur et injection déterministe des horloges, UUIDs et graines aléatoires (zéro sleep arbitraire).',
    antiPattern:
      'Tolérer un test qui échoue 1 fois sur 10 avec retry: 3 ou mocker une réponse API inventée qui a dérivé de la vraie spécification.',
    dayId: 'day-02',
    tab: 'theory',
    anchorId: 'ci-ch9-contracts-flaky',
  },
  {
    id: 'ast-branch-coverage',
    domain: '2. CI, Contrats & Qualité',
    moduleLabel: 'Jour 2 · Chap. 3',
    concept: 'Analyse Statique AST (Ruff) & Couverture de Branches',
    problem:
      'Une couverture de lignes de 85 % masque des conditions if/else critiques non testées qui explosent sur un cas limite en production.',
    mechanism:
      'Analyse de l’arbre syntaxique abstrait (AST) en millisecondes avant exécution, couplée à pytest --cov-branch qui vérifie les deux issues booléennes (True et False) de chaque embranchement.',
    antiPattern:
      'Viser un chiffre cosmétique de couverture de lignes avec des tests sans assertion réelle (assert True).',
    dayId: 'day-02',
    tab: 'theory',
    anchorId: 'ci-ch3',
  },
  {
    id: 'test-pyramid-isolation',
    domain: '2. CI, Contrats & Qualité',
    moduleLabel: 'Jour 2 · Chap. 5',
    concept: 'Pyramide des Tests, Fixtures Isolées & Doublures Ciblées',
    problem:
      'Une suite E2E lente de 45 minutes (« Cône de glace ») dépendante d’un serveur externe bloque tous les développeurs à la moindre latence réseau.',
    mechanism:
      'Base large de tests unitaires purs (< 1s), couche d’intégration HTTP locale (AsyncHTTPTestCase Tornado) et fixtures jetables garantissant l’indépendance totale de l’ordre d’exécution.',
    antiPattern:
      'Partager un état global mutable entre deux tests ou tout mocker y compris la logique métier interne que l’on prétend vérifier.',
    dayId: 'day-02',
    tab: 'theory',
    anchorId: 'ci-ch5',
  },
  {
    id: 'shift-left-sast-sca',
    domain: '2. CI, Contrats & Qualité',
    moduleLabel: 'Jour 2 · Chap. 6',
    concept: 'Sécurité Shift-Left : SAST (Bandit) & SCA (pip-audit)',
    problem:
      'Découvrir une injection, un secret codé en dur ou une bibliothèque transitive vulnérable (CVE) lors d’un audit externe après mise en production.',
    mechanism:
      'Inspection statique des patterns dangereux dans le code Python (Bandit) et audit de l’arbre complet des dépendances verrouillées (requirements.txt / lockfile) dès chaque Pull Request.',
    antiPattern:
      'Installer des paquets flottants non épinglés (pip install tornado sans version) et reporter la sécurité à une revue annuelle.',
    dayId: 'day-02',
    tab: 'theory',
    anchorId: 'ci-ch6',
  },
  {
    id: 'sonarqube-nexus-airgap',
    domain: '2. CI, Contrats & Qualité',
    moduleLabel: 'Jour 2 · Chap. 9',
    concept: 'Quality Gate SonarQube & Proxy PyPI Souverain (Nexus)',
    problem:
      'Coupure Internet, attaque par Dependency Confusion sur PyPI public ou dégradation progressive de la dette technique au fil des sprints.',
    mechanism:
      'Miroir/cache interne Nexus filtrant et figeant les wheels autorisées (--no-index / proxy privé) + Quality Gate SonarQube bloquant le « New Code » dégradé.',
    antiPattern:
      'Laisser les runners CI télécharger librement des binaires non vérifiés depuis Internet à chaque exécution.',
    dayId: 'day-02',
    tab: 'theory',
    anchorId: 'ci-ch8',
  },

  // 3. Supply-Chain & Conteneurs (4)
  {
    id: 'supply-chain-cosign-slsa',
    domain: '3. Supply-Chain & Conteneurs',
    moduleLabel: 'Jour 3 · Chap. 8',
    concept: 'Supply-Chain OCI : Distroless, Signatures Cosign & SLSA',
    problem:
      'Un attaquant compromet un tag mutable dans le Registry ou exploite un shell /bin/sh présent dans l’image de production lors d’une faille RCE.',
    mechanism:
      'Image finale minimale sans shell ni gestionnaire de paquets (Distroless), signée cryptographiquement hors-ligne avec Cosign sur son digest SHA-256 avec attestation de provenance SLSA.',
    antiPattern:
      'Embarquer curl, bash, gcc et apt en production puis déployer pulse-order:latest sans vérifier la signature cryptographique.',
    dayId: 'day-03',
    tab: 'theory',
    anchorId: 'd3-ch7-supply-chain',
  },
  {
    id: 'dockerfile-multistage-nonroot',
    domain: '3. Supply-Chain & Conteneurs',
    moduleLabel: 'Jour 3 · Chap. 3',
    concept: 'Multi-Stage Build, Utilisateur Non-Root & Ordre du Cache',
    problem:
      'Images obèses de 1,2 Go reconstruites de zéro à chaque commit code et processus tournant en UID 0 (root) sur le noyau hôte.',
    mechanism:
      'Séparation étape builder / runtime léger, copie de requirements.txt avant le code source pour maximiser le cache de couches, et exécution sous USER appuser (UID >= 10001).',
    antiPattern:
      'Placer COPY . . tout en haut du Dockerfile et laisser le démon applicatif s’exécuter en root par défaut.',
    dayId: 'day-03',
    tab: 'theory',
    anchorId: 'd3-ch3',
  },
  {
    id: 'linux-namespaces-overlayfs',
    domain: '3. Supply-Chain & Conteneurs',
    moduleLabel: 'Jour 3 · Chap. 5',
    concept: 'Isolation Noyau Linux : Namespaces, cgroups & OverlayFS',
    problem:
      'Un conteneur en fuite mémoire (OOM) écrase tous les autres services de la machine ou perd ses données lors d’une recréation.',
    mechanism:
      'Cloisonnement de visibilité par Namespaces (pid, net, mnt, user), quotas matériels CPU/RAM par cgroups v2, couches immuables unifiées par OverlayFS et persistance explicite hors-couche par Volumes.',
    antiPattern:
      'Traiter un conteneur comme une mini-VM persistante dans laquelle on stocke une base SQLite sur la couche Copy-on-Write éphémère.',
    dayId: 'day-03',
    tab: 'theory',
    anchorId: 'd3-ch5',
  },
  {
    id: 'digest-sbom-trivy',
    domain: '3. Supply-Chain & Conteneurs',
    moduleLabel: 'Jour 3 · Chap. 4',
    concept: 'Immuabilité @sha256, Inventaire SBOM & Scan Trivy Offline',
    problem:
      'Lors d’une CVE critique (type Log4Shell/OpenSSL), impossible de savoir en 2 minutes quels services embarquent la librairie vulnérable.',
    mechanism:
      'Adressage par condensat immuable (@sha256:...), génération systématique du SBOM (CycloneDX/SPDX) à la construction et blocage CI par trivy image --exit-code 1 --severity HIGH,CRITICAL.',
    antiPattern:
      'Écraser quotidiennement le même tag v1.0 dans le Registry sans conserver de nomenclature logicielle (SBOM).',
    dayId: 'day-03',
    tab: 'theory',
    anchorId: 'd3-ch4',
  },

  // 4. Pipelines, Vault & GitOps (5)
  {
    id: 'gitops-pull-promotion',
    domain: '4. Pipelines, Vault & GitOps',
    moduleLabel: 'Jour 4 · Chap. 9',
    concept: 'CI Push vs Réconciliation GitOps Pull & Promotion d’Artefact',
    problem:
      'Reconstruire une image différente par environnement (dev, staging, prod) introduit des écarts furtifs, et les correctifs SSH manuels créent une dérive (Configuration Drift).',
    mechanism:
      'Un seul build génère un digest unique promu de Dev à Prod ; un agent GitOps (ArgoCD) compare en boucle l’état désiré dans Git à l’état réel et corrige toute dérive non déclarée.',
    antiPattern:
      'Donner les clés cluster root au serveur CI pour lancer des scripts impératifs et recompiler le code avant la mise en production.',
    dayId: 'day-04',
    tab: 'theory',
    anchorId: 'd4-ch7-gitops-promotion',
  },
  {
    id: 'jenkins-controller-agent',
    domain: '4. Pipelines, Vault & GitOps',
    moduleLabel: 'Jour 4 · Chap. 2',
    concept: 'Orchestration Déclarative (Jenkinsfile) & Agents Isolés',
    problem:
      'Jobs « ClickOps » configurés à la souris impossibles à auditer ou builds exécutés sur le Controller Jenkins exposant ses clés internes.',
    mechanism:
      'Pipeline-as-Code versionné (Jenkinsfile avec options timeout, timestamps, post cleanup) exécuté exclusivement sur des agents/runners isolés à privilèges restreints.',
    antiPattern:
      'Exécuter des builds applicatifs directement sur le nœud Controller avec executors > 0 ou modifier un pipeline sans revue Git.',
    dayId: 'day-04',
    tab: 'theory',
    anchorId: 'd4-ch2',
  },
  {
    id: 'vault-approle-secrets',
    domain: '4. Pipelines, Vault & GitOps',
    moduleLabel: 'Jour 4 · Chap. 3',
    concept: 'Gestion des Secrets & Baux Dynamiques (HashiCorp Vault AppRole)',
    problem:
      'Mots de passe statiques copiés dans des variables CI permanentes, fichiers .env partagés ou fuites accidentelles dans les journaux console.',
    mechanism:
      'Authentification machine-à-machine AppRole (RoleID + SecretID à durée bornée) délivrant un jeton éphémère à moindre privilège révoqué automatiquement en fin de bail (TTL).',
    antiPattern:
      'Afficher printenv dans un job CI de débogage ou conserver le même mot de passe base de données statique pendant 3 ans.',
    dayId: 'day-04',
    tab: 'theory',
    anchorId: 'd4-ch3',
  },
  {
    id: 'pipeline-matrix-concurrency',
    domain: '4. Pipelines, Vault & GitOps',
    moduleLabel: 'Jour 4 · Chap. 6',
    concept: 'Matrices Parallèles (matrix) & Contrôle de Concurrence',
    problem:
      'Retour CI trop lent en exécution séquentielle ou collision de deux déploiements simultanés qui laissent la production dans un état incohérent.',
    mechanism:
      'Fan-out parallèle des étapes indépendantes (lint, SAST, matrice Python/OS) suivi d’un verrou d’exclusion mutuelle (concurrency / lock resource) sur l’étape de déploiement.',
    antiPattern:
      'Laisser deux pipelines concurrents déployer en même temps sur le même environnement cible sans file d’attente ni verrou.',
    dayId: 'day-04',
    tab: 'theory',
    anchorId: 'd4-ch6',
  },
  {
    id: 'strict-bash-backoff',
    domain: '4. Pipelines, Vault & GitOps',
    moduleLabel: 'Addendum · Bash',
    concept: 'Mode Strict POSIX/Bash (set -euo pipefail) & Backoff + Jitter',
    problem:
      'Un script de déploiement continue silencieusement après une commande échouée dans un tube (pipe) et retourne un code 0 trompeur au pipeline.',
    mechanism:
      'Arrêt immédiat sur erreur (-e), variable non définie (-u), propagation d’échec dans les pipes (pipefail), trap EXIT de nettoyage et essais temporisés à recul exponentiel aléatoire.',
    antiPattern:
      'Écrire cmd_critique | tee build.log sans pipefail ou marteler un service dégradé par une boucle while sans délai ni timeout.',
    dayId: 'addendum',
    tab: 'add-shell',
    anchorId: 'add-shell-intro',
  },

  // 5. Progressive Delivery & SRE (5)
  {
    id: 'progressive-delivery-dora',
    domain: '5. Progressive Delivery & SRE',
    moduleLabel: 'Jour 5 · Chap. 8',
    concept: 'Progressive Delivery (Canary, Blue/Green, Shadow) & DORA',
    problem:
      'Exposer instantanément 100 % des clients à une régression subtile de performance ou opposer artificiellement vitesse Dev et stabilité Ops.',
    mechanism:
      'Exposition graduelle du trafic réel (Canary 5 % -> 25 % -> 100 %) pilotée par les métriques SLIs, évaluée objectivement via les 4 indicateurs DORA (DF, Lead Time, CFR, MTTR).',
    antiPattern:
      'Faire un Big Bang vendredi soir à 18h sans mesure comparative du taux d’erreur 5xx et de la latence p95 de la nouvelle version.',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch7-progressive-dora',
  },
  {
    id: 'nginx-bluegreen-rollback',
    domain: '5. Progressive Delivery & SRE',
    moduleLabel: 'Jour 5 · Chap. 3',
    concept: 'Bascule Atomique Nginx Blue/Green & Rollback < 1 Seconde',
    problem:
      'Couper le trafic pendant un redémarrage applicatif ou attendre 15 minutes la recompilation d’un correctif pendant une panne critique.',
    mechanism:
      'Démarrage côte-à-côte de la pile Green (:8882) pendant que Blue (:8881) sert les clients, validation de santé locale, puis nginx -t && reload atomique (retour arrière instantané vers Blue si alerte).',
    antiPattern:
      'Arrêter l’ancienne version avant d’avoir prouvé que la nouvelle répond HTTP 200 sur sa sonde de disponibilité.',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch3',
  },
  {
    id: 'probes-expand-contract-sql',
    domain: '5. Progressive Delivery & SRE',
    moduleLabel: 'Jour 5 · Chap. 4',
    concept: 'Sondes /livez vs /readyz & Migrations SQL Expand & Contract',
    problem:
      'Un renommage de colonne SQL casse immédiatement les instances Blue encore actives, ou une dépendance lente déclenche une tempête de redémarrages (CrashLoop).',
    mechanism:
      'Séparation stricte Liveness (processus vivant) / Readiness (dépendances prêtes à recevoir du trafic) et évolution de schéma en 3 releases rétro-compatibles (Expand -> Dual-Write/Migrate -> Contract).',
    antiPattern:
      'Interroger la base SQL dans /livez ou exécuter ALTER TABLE DROP COLUMN dans le même déploiement que le changement de code.',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch4',
  },
  {
    id: 'golden-signals-slo-postmortem',
    domain: '5. Progressive Delivery & SRE',
    moduleLabel: 'Jour 5 · Chap. 5',
    concept: '4 Golden Signals, Budget d’Erreur SLO & Post-Mortem Sans Blâme',
    problem:
      'Noyer l’astreinte sous des alertes CPU inutiles sans détecter que 8 % des paiements échouent, puis chercher un coupable humain après l’incident.',
    mechanism:
      'Alerte basée sur les symptômes utilisateurs (Latence p95/p99, Trafic, Erreurs, Saturation), arbitrage objectif via le Budget d’Erreur (100 % - SLO) et analyse systémique sans blâme.',
    antiPattern:
      'Promettre « 100 % de disponibilité » (impossible physiquement) ou clore un incident par « erreur humaine » sans ajouter de garde-fou automatisé.',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch5',
  },
  {
    id: 'ansible-idempotence-argocd',
    domain: '5. Progressive Delivery & SRE',
    moduleLabel: 'Jour 5 · Chap. 7',
    concept: 'Passage à l’Échelle : Idempotence Ansible, PDB K8s & Grafana',
    problem:
      'Administrer 50 serveurs à la main (« serveurs flocons de neige ») où chaque machine dérive jusqu’à provoquer des pannes impossibles à reproduire.',
    mechanism:
      'Playbooks Ansible déclaratifs et idempotents (état convergent reproductible N fois sans effet de bord), PodDisruptionBudget Kubernetes garantissant un quorum minimal et supervision centralisée Prometheus/Grafana.',
    antiPattern:
      'Enchaîner des boucles SSH ad-hoc non idempotentes qui cassent à la deuxième exécution.',
    dayId: 'day-05',
    tab: 'theory',
    anchorId: 'd5-ch6',
  },
];

const DEFAULT_CALC_STATE = {
  // DORA inputs
  deployFreq: 'daily-weekly',
  leadTimeHours: 18,
  changeFailureRate: 8,
  mttrMinutes: 35,
  // SLO & Burn-Rate inputs
  sloTarget: 99.9,
  trafficMode: 'rps', // 'rps' | 'rpd'
  trafficValue: 50,
  consumptionMode: 'downtime', // 'downtime' | 'failures'
  observedDowntimeMin: 14,
  observedFailedReqs: 32000,
  instantErrorRatePct: 0.15,
};

const CALC_PRESETS = [
  {
    id: 'elite',
    label: 'Profil Élite (Trunk + Canary)',
    values: {
      deployFreq: 'on-demand',
      leadTimeHours: 0.75,
      changeFailureRate: 3,
      mttrMinutes: 8,
      sloTarget: 99.95,
      trafficMode: 'rps',
      trafficValue: 120,
      consumptionMode: 'downtime',
      observedDowntimeMin: 4.5,
      observedFailedReqs: 12000,
      instantErrorRatePct: 0.02,
    },
  },
  {
    id: 'fast-fragile',
    label: 'Véloce mais Fragile (CFR élevé)',
    values: {
      deployFreq: 'on-demand',
      leadTimeHours: 4,
      changeFailureRate: 24,
      mttrMinutes: 95,
      sloTarget: 99.9,
      trafficMode: 'rps',
      trafficValue: 80,
      consumptionMode: 'downtime',
      observedDowntimeMin: 38,
      observedFailedReqs: 165000,
      instantErrorRatePct: 0.85,
    },
  },
  {
    id: 'legacy-batch',
    label: 'Cycle Legacy Mensuel (Gros lots)',
    values: {
      deployFreq: 'less-monthly',
      leadTimeHours: 840,
      changeFailureRate: 35,
      mttrMinutes: 480,
      sloTarget: 99.5,
      trafficMode: 'rpd',
      trafficValue: 500000,
      consumptionMode: 'downtime',
      observedDowntimeMin: 260,
      observedFailedReqs: 95000,
      instantErrorRatePct: 2.4,
    },
  },
];

const TIER_META = {
  4: {
    label: 'Élite',
    borderCls: 'border-[var(--success-fg)] text-[var(--success-fg)] bg-[var(--success-subtle)]',
  },
  3: {
    label: 'Haute',
    borderCls: 'border-[var(--accent-fg)] text-[var(--accent-fg)] bg-[var(--bg-surface)]',
  },
  2: {
    label: 'Moyenne',
    borderCls: 'border-[var(--warn-fg)] text-[var(--warn-fg)] bg-[var(--warn-subtle)]',
  },
  1: {
    label: 'Basse',
    borderCls: 'border-[var(--danger-fg)] text-[var(--danger-fg)] bg-[var(--danger-subtle)]',
  },
};

const VALID_DEPLOY_FREQS = new Set(['on-demand', 'daily-weekly', 'weekly-monthly', 'less-monthly']);
const VALID_TRAFFIC_MODES = new Set(['rps', 'rpd']);
const VALID_CONSUMPTION_MODES = new Set(['downtime', 'failures']);

function parseFiniteNumber(raw, fallback = 0) {
  if (raw === '' || raw === null || raw === undefined || typeof raw === 'boolean') {
    return fallback;
  }
  if (typeof raw === 'string' && raw.trim() === '') {
    return fallback;
  }
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

function clampFinite(raw, min, max, fallback) {
  const n = parseFiniteNumber(raw, fallback);
  return Math.min(max, Math.max(min, n));
}

function sanitizeNumericInputValue(raw, fallback) {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : fallback;
  }
  if (typeof raw === 'string') {
    if (raw.trim() === '') return '';
    return Number.isFinite(Number(raw)) ? raw : fallback;
  }
  return fallback;
}

function sanitizeSavedCalcState(saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
    return DEFAULT_CALC_STATE;
  }
  return {
    deployFreq: VALID_DEPLOY_FREQS.has(saved.deployFreq)
      ? saved.deployFreq
      : DEFAULT_CALC_STATE.deployFreq,
    leadTimeHours: sanitizeNumericInputValue(
      saved.leadTimeHours,
      DEFAULT_CALC_STATE.leadTimeHours
    ),
    changeFailureRate: sanitizeNumericInputValue(
      saved.changeFailureRate,
      DEFAULT_CALC_STATE.changeFailureRate
    ),
    mttrMinutes: sanitizeNumericInputValue(saved.mttrMinutes, DEFAULT_CALC_STATE.mttrMinutes),
    sloTarget: sanitizeNumericInputValue(saved.sloTarget, DEFAULT_CALC_STATE.sloTarget),
    trafficMode: VALID_TRAFFIC_MODES.has(saved.trafficMode)
      ? saved.trafficMode
      : DEFAULT_CALC_STATE.trafficMode,
    trafficValue: sanitizeNumericInputValue(saved.trafficValue, DEFAULT_CALC_STATE.trafficValue),
    consumptionMode: VALID_CONSUMPTION_MODES.has(saved.consumptionMode)
      ? saved.consumptionMode
      : DEFAULT_CALC_STATE.consumptionMode,
    observedDowntimeMin: sanitizeNumericInputValue(
      saved.observedDowntimeMin,
      DEFAULT_CALC_STATE.observedDowntimeMin
    ),
    observedFailedReqs: sanitizeNumericInputValue(
      saved.observedFailedReqs,
      DEFAULT_CALC_STATE.observedFailedReqs
    ),
    instantErrorRatePct: sanitizeNumericInputValue(
      saved.instantErrorRatePct,
      DEFAULT_CALC_STATE.instantErrorRatePct
    ),
  };
}

function classifyDora({ deployFreq, leadTimeHours, changeFailureRate, mttrMinutes }) {
  const dfScore =
    deployFreq === 'on-demand'
      ? 4
      : deployFreq === 'daily-weekly'
      ? 3
      : deployFreq === 'weekly-monthly'
      ? 2
      : 1;

  const lt = clampFinite(leadTimeHours, 0, 87600, 0);
  const ltScore = lt <= 1 ? 4 : lt <= 168 ? 3 : lt <= 720 ? 2 : 1;

  const cfr = clampFinite(changeFailureRate, 0, 100, 0);
  const cfrScore = cfr <= 5 ? 4 : cfr <= 15 ? 3 : cfr <= 30 ? 2 : 1;

  const mttr = clampFinite(mttrMinutes, 0, 525600, 0);
  const mttrScore = mttr < 60 ? 4 : mttr <= 1440 ? 3 : mttr <= 10080 ? 2 : 1;

  const avgScore = (dfScore + ltScore + cfrScore + mttrScore) / 4;
  const overallTier =
    avgScore >= 3.5 ? 4 : avgScore >= 2.75 ? 3 : avgScore >= 1.75 ? 2 : 1;

  const highThroughput = dfScore >= 3 && ltScore >= 3;
  const lowStability = cfrScore <= 2;

  let bottleneck;
  if (highThroughput && lowStability) {
    bottleneck = {
      title: 'Goulot détecté : Vélocité élevée sans filet de sécurité (CFR > 15 %)',
      diagnosis:
        'Vous déployez fréquemment mais un changement sur cinq dégrade la production. Ce profil signale des ruptures de contrat API non détectées avant merge, des tests flaky contournés ou une bascule 100 % sans phase Canary.',
      actionLabel: 'Explorer Contrats d’API & Tests Flaky (Jour 2)',
      target: { dayId: 'day-02', tab: 'theory', anchorId: 'ci-ch9-contracts-flaky' },
    };
  } else if (mttrScore <= 2) {
    bottleneck = {
      title: 'Goulot détecté : Temps de restauration trop lent (MTTR > 60 min)',
      diagnosis:
        'Lorsqu’un incident survient, le retour à un état sain prend plusieurs heures (diagnostic manuel, rebuild sous pression ou migration SQL destructive). Il manque un mécanisme de rollback atomique (< 1s) sur artefact immuable.',
      actionLabel: 'Explorer Blue/Green & Rollback < 1s (Jour 5)',
      target: { dayId: 'day-05', tab: 'theory', anchorId: 'd5-ch3' },
    };
  } else if (dfScore <= 2 || ltScore <= 2) {
    if (cfrScore <= 2) {
      bottleneck = {
        title: 'Goulot détecté : Double dette de Flux et de Stabilité (Gros lots risqués)',
        diagnosis:
          'Des livraisons rares accumulent des milliers de lignes par release, ce qui rend chaque mise en production périlleuse et difficile à diagnostiquer. Réduisez la taille des lots tout en automatisant le portail CI et la promotion par digest SHA-256.',
        actionLabel: 'Explorer Promotion d’Artefact & GitOps (Jour 4)',
        target: { dayId: 'day-04', tab: 'theory', anchorId: 'd4-ch7-gitops-promotion' },
      };
    } else {
      bottleneck = {
        title: 'Goulot détecté : Friction de Flux & Délai de livraison (Merge Hell / Attente)',
        diagnosis:
          'Votre production est relativement stable, mais le délai entre un commit et sa mise en ligne freine la réactivité métier. Remplacez les branches longues et validations manuelles tardives par du Trunk-Based Development sous Feature Flags.',
        actionLabel: 'Explorer Trunk-Based & Feature Flags (Jour 1)',
        target: { dayId: 'day-01', tab: 'theory', anchorId: 'ch11-branching' },
      };
    }
  } else if (cfrScore === 3 && dfScore === 4) {
    bottleneck = {
      title: 'Optimisation Élite : Réduire le CFR sous 5 % par Canary Pondéré',
      diagnosis:
        'Votre flux de livraison est au niveau Élite. Pour abaisser votre taux d’échec sous la barre des 5 %, introduisez une exposition Canary progressive (5 % -> 25 % -> 100 %) couplée aux 4 Golden Signals.',
      actionLabel: 'Explorer Progressive Delivery & Canary (Jour 5)',
      target: { dayId: 'day-05', tab: 'theory', anchorId: 'd5-ch7-progressive-dora' },
    };
  } else {
    bottleneck = {
      title: 'Équilibre Ingénierie Atteint : Flux Rapide & Stabilité Maîtrisée',
      diagnosis:
        'Vos 4 indicateurs DORA conjuguent cadence élevée et résilience opérationnelle. Maintenez cette posture via signatures Supply-Chain (Cosign/SLSA), réconciliation anti-drift GitOps et exercices contrôlés de Chaos Engineering.',
      actionLabel: 'Explorer Supply-Chain Cosign & SLSA (Jour 3)',
      target: { dayId: 'day-03', tab: 'theory', anchorId: 'd3-ch7-supply-chain' },
    };
  }

  return {
    dfScore,
    ltScore,
    cfrScore,
    mttrScore,
    avgScore,
    overallTier,
    bottleneck,
  };
}

function formatMinutesHuman(minutes) {
  if (!Number.isFinite(minutes) || minutes <= 0) return '0 min';
  if (minutes < 1) {
    return `${(minutes * 60).toFixed(1)} s`;
  }
  if (minutes < 60) {
    const wholeMin = Math.floor(minutes);
    const sec = Math.round((minutes - wholeMin) * 60);
    return sec > 0 ? `${wholeMin} min ${sec} s` : `${wholeMin} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remMin = Math.round(minutes - hours * 60);
  return remMin > 0 ? `${hours} h ${remMin} min` : `${hours} h`;
}

function formatIntFr(num) {
  if (!Number.isFinite(num)) return '0';
  return Math.round(num).toLocaleString('fr-FR');
}

export function ConceptMapView({ onNavigate }) {
  const [selectedDomain, setSelectedDomain] = useState('Tous');
  const [conceptSearch, setConceptSearch] = useState('');

  const [calc, setCalc] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DORA_SLO_STORAGE_KEY) || 'null');
      return sanitizeSavedCalcState(saved);
    } catch {
      return DEFAULT_CALC_STATE;
    }
  });

  useEffect(() => {
    const onOpenConcept = (e) => {
      if (e.detail?.id?.startsWith('concept-')) {
        setSelectedDomain('Tous');
        setConceptSearch('');
      }
    };
    window.addEventListener('bootcamp:open-chapter', onOpenConcept);
    return () => window.removeEventListener('bootcamp:open-chapter', onOpenConcept);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(DORA_SLO_STORAGE_KEY, JSON.stringify(calc));
    } catch {
      // ignore storage errors
    }
  }, [calc]);

  const updateCalc = (field, value) => {
    setCalc((prev) => ({ ...prev, [field]: value }));
  };

  const filteredConcepts = useMemo(() => {
    const normQuery = normalizeText(conceptSearch).trim();
    const tokens = normQuery ? normQuery.split(/\s+/).filter(Boolean) : [];
    return DEVOPS_CONCEPT_MAP_FR.filter((item) => {
      if (selectedDomain !== 'Tous' && item.domain !== selectedDomain) {
        return false;
      }
      if (tokens.length === 0) return true;
      const haystack = normalizeText(
        `${item.concept} ${item.domain} ${item.moduleLabel} ${item.problem} ${item.mechanism} ${item.antiPattern}`
      );
      return tokens.every((t) => haystack.includes(t));
    });
  }, [selectedDomain, conceptSearch]);

  const doraResult = useMemo(() => classifyDora(calc), [calc]);

  const sloResult = useMemo(() => {
    const sloPct = clampFinite(calc.sloTarget, 90, 99.999, DEFAULT_CALC_STATE.sloTarget);
    const errorFraction = (100 - sloPct) / 100;

    const window30dMinutes = 30 * 24 * 60; // 43 200 min
    const window365dMinutes = 365 * 24 * 60; // 525 600 min

    const allowedMinMonth = window30dMinutes * errorFraction;
    const allowedMinYear = window365dMinutes * errorFraction;

    const trafficVal = clampFinite(calc.trafficValue, 0, 1e12, 0);
    const requestsPerDay = calc.trafficMode === 'rps' ? trafficVal * 86400 : trafficVal;
    const requestsPerMonth = requestsPerDay * 30;
    const allowedFailedReqsMonth = Math.floor(requestsPerMonth * errorFraction);

    const obsMin = clampFinite(calc.observedDowntimeMin, 0, 1e9, 0);
    const obsReqs = clampFinite(calc.observedFailedReqs, 0, 1e15, 0);

    let consumedPct = 0;
    if (calc.consumptionMode === 'downtime') {
      consumedPct = allowedMinMonth > 0 ? (obsMin / allowedMinMonth) * 100 : obsMin > 0 ? 100 : 0;
    } else {
      consumedPct =
        allowedFailedReqsMonth > 0
          ? (obsReqs / allowedFailedReqsMonth) * 100
          : obsReqs > 0
          ? 100
          : 0;
    }

    const remainingPct = Math.max(0, 100 - consumedPct);
    const overrunPct = consumedPct > 100 ? consumedPct - 100 : 0;
    const remainingMinMonth = Math.max(0, allowedMinMonth - obsMin);
    const remainingReqsMonth = Math.max(0, allowedFailedReqsMonth - obsReqs);

    const instantErrPct = clampFinite(calc.instantErrorRatePct, 0, 100, 0);
    const burnRate = errorFraction > 0 ? instantErrPct / 100 / errorFraction : 0;

    // At 1.0x burn rate, 100% of 30-day budget burns in 720 hours (null when 0 active errors).
    const hoursToExhaustFullBudget = burnRate > 0 ? 720 / burnRate : null;
    const hoursToExhaustRemaining =
      burnRate > 0 ? (remainingPct / 100) * (720 / burnRate) : null;

    // Multi-window Burn-Rate projections (% of monthly budget burned in 1h, 6h, 24h, 72h)
    const burnWindows = [
      { windowLabel: '1 heure', hours: 1, sreThresholdPct: 2.0, alertKind: 'Page Critique (14.4x)' },
      { windowLabel: '6 heures', hours: 6, sreThresholdPct: 5.0, alertKind: 'Page Rapide (6x)' },
      { windowLabel: '24 heures', hours: 24, sreThresholdPct: 10.0, alertKind: 'Ticket Urgent (3x)' },
      { windowLabel: '72 heures', hours: 72, sreThresholdPct: 10.0, alertKind: 'Tendance Lente (1x)' },
    ].map((w) => {
      const burnedInWindowPct = (w.hours / 720) * burnRate * 100;
      const breached = burnedInWindowPct >= w.sreThresholdPct;
      return { ...w, burnedInWindowPct, breached };
    });

    let governance;
    if (consumedPct >= 100) {
      governance = {
        status: 'exhausted',
        headline: 'Budget épuisé : gel des features, priorité remédiation & tests',
        detail:
          'Le quota d’indisponibilité mensuel est intégralement consommé. Gouvernance SRE : suspension des nouvelles fonctionnalités non critiques, sprint dédié à la fiabilité (tests de contrat, élimination des points de défaillance, durcissement rollback) et Post-Mortem sans blâme obligatoire.',
        toneCls: 'border-[var(--danger-fg)] bg-[var(--danger-subtle)] text-[var(--danger-fg)]',
      };
    } else if (remainingPct <= 25 || burnRate >= 6) {
      governance = {
        status: 'warning',
        headline:
          'Budget sous tension : livraisons sous Canary strict & revue SRE requise',
        detail:
          'Il reste moins de 25 % du budget mensuel ou la vitesse de consommation actuelle (Burn-Rate >= 6x) menace d’épuiser l’objectif SLO rapidement. Autorisez uniquement des petits lots sous Canary progressif (5 % -> 25 % -> 100 %) avec rollback automatique armé.',
        toneCls: 'border-[var(--warn-fg)] bg-[var(--warn-subtle)] text-[var(--warn-fg)]',
      };
    } else {
      governance = {
        status: 'healthy',
        headline: 'Budget sain : livraisons autorisées (déploiement continu & Game Days)',
        detail:
          'La marge d’erreur disponible (> 25 %) et le Burn-Rate maîtrisé (< 6x) permettent d’enchaîner les mises en production Trunk-Based, l’activation graduelle de Feature Flags et les tests de résilience contrôlés.',
        toneCls: 'border-[var(--success-fg)] bg-[var(--success-subtle)] text-[var(--success-fg)]',
      };
    }

    return {
      sloPct,
      errorFraction,
      window30dMinutes,
      window365dMinutes,
      allowedMinMonth,
      allowedMinYear,
      requestsPerDay,
      requestsPerMonth,
      allowedFailedReqsMonth,
      consumedPct,
      remainingPct,
      overrunPct,
      remainingMinMonth,
      remainingReqsMonth,
      burnRate,
      hoursToExhaustFullBudget,
      hoursToExhaustRemaining,
      burnWindows,
      governance,
    };
  }, [calc]);

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-12">
        {/* SECTION 1: Concept Architecture Matrix */}
        <section id="concepts-architecture" className="space-y-6 scroll-mt-6">
          <div className="p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-3">
            <div className="font-mono text-xs text-[var(--accent-fg)] font-semibold flex items-center gap-1.5">
              <Layers className="w-4 h-4" />
              <span>Architecture de Référence · 24 Concepts Fondamentaux &amp; Avancés (Jours 1 à 5 + Addendum)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Cartographie Globale &amp; Matrice d’Architecture des Concepts DevOps (Jours 1 à 5)
            </h2>
            <p className="text-[15.5px] text-[var(--text-secondary)] leading-relaxed max-w-5xl">
              Chaque outil du bootcamp répond à une défaillance précise d’ingénierie logicielle. Utilisez cette matrice transversale pour relier le <strong>problème de production</strong>, son <strong>mécanisme interne sous le capot</strong> et l’<strong>anti-pattern à bannir</strong>, puis naviguez en un clic vers le chapitre complet correspondant.
            </p>
          </div>

          <MermaidDiagram chart={ARCHITECTURE_MERMAID} caption={ARCHITECTURE_CAPTION} />

          {/* Filter Bar */}
          <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {CONCEPT_DOMAINS.map((dom) => {
                  const active = selectedDomain === dom;
                  return (
                    <button
                      key={dom}
                      type="button"
                      onClick={() => setSelectedDomain(dom)}
                      className={`btn text-xs ${
                        active
                          ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {dom}
                    </button>
                  );
                })}
              </div>

              <span className="font-mono text-xs text-[var(--text-secondary)]">
                {filteredConcepts.length} / {DEVOPS_CONCEPT_MAP_FR.length} concepts affichés
              </span>
            </div>

            <div className="relative max-w-xl">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={conceptSearch}
                onChange={(e) => setConceptSearch(e.target.value)}
                placeholder="Filtrer un concept (ex : feature flag, flaky, cosign, gitops, canary, expand, vault)..."
                aria-label="Filtrer les 24 concepts DevOps"
                className="w-full pl-9 pr-9 py-2 text-sm bg-[var(--bg-canvas)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
              />
              {conceptSearch && (
                <button
                  type="button"
                  onClick={() => setConceptSearch('')}
                  aria-label="Effacer le filtre concept"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* 24-Concept Engineering Table */}
          <div className="border border-[var(--border-default)] rounded-md overflow-x-auto bg-[var(--bg-canvas)]">
            <table className="w-full text-left border-collapse min-w-[980px]">
              <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-default)] text-[var(--text-secondary)] text-[14px]">
                <tr>
                  <th className="px-4 py-3 font-semibold w-64">Concept &amp; Domaine</th>
                  <th className="px-4 py-3 font-semibold">Problème résolu</th>
                  <th className="px-4 py-3 font-semibold">Mécanisme sous le capot</th>
                  <th className="px-4 py-3 font-semibold">Anti-pattern à bannir</th>
                  <th className="px-4 py-3 font-semibold w-32 text-right">Cours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-muted)] text-[14.5px] leading-relaxed">
                {filteredConcepts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[var(--text-secondary)]">
                      Aucun concept ne correspond à ce filtre. Réinitialisez la recherche ou choisissez le domaine « Tous ».
                    </td>
                  </tr>
                ) : (
                  filteredConcepts.map((item) => (
                    <tr
                      key={item.id}
                      id={`concept-${item.id}`}
                      className="hover:bg-[var(--bg-surface)] align-top"
                    >
                      <td className="px-4 py-3.5">
                        <div className="font-mono text-xs text-[var(--accent-fg)] font-semibold">
                          {item.moduleLabel}
                        </div>
                        <div className="font-semibold text-[var(--text-primary)] mt-0.5">
                          {item.concept}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] mt-0.5">{item.domain}</div>
                      </td>
                      <td className="px-4 py-3.5 text-[var(--text-secondary)]">{item.problem}</td>
                      <td className="px-4 py-3.5 text-[var(--text-primary)]">{item.mechanism}</td>
                      <td className="px-4 py-3.5 text-[var(--danger-fg)]">{item.antiPattern}</td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {onNavigate && (
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate(item.dayId, item.tab, item.subTab, item.anchorId)
                            }
                            className="btn text-xs"
                            title={`Ouvrir directement : ${item.concept}`}
                          >
                            <span>Explorer</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION 2: Deterministic SRE Calculator (DORA + SLO Error Budget & Burn-Rate) */}
        <section id="dora-slo-calculator" className="space-y-6 scroll-mt-6">
          <div className="p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="font-mono text-xs text-[var(--accent-fg)] font-semibold flex items-center gap-1.5">
                  <Sliders className="w-4 h-4" />
                  <span>Calculateur Mathématique Temps Réel · Sauvegarde Locale (bootcamp_dora_slo_v1)</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  Calculateur d’Ingénierie SRE : Niveau DORA, Budget d’Erreur SLO &amp; Fenêtre de Burn-Rate
                </h2>
                <p className="text-[15.5px] text-[var(--text-secondary)] max-w-4xl leading-relaxed">
                  Évaluez objectivement la performance de livraison logicielle d’une équipe selon les référentiels <strong>DORA</strong> et calculez la marge d’indisponibilité exacte autorisée par votre contrat <strong>SLO</strong> sur 30 jours (`43 200 min`) et 365 jours (`525 600 min`).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {CALC_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setCalc({ ...DEFAULT_CALC_STATE, ...preset.values })}
                    className="btn text-xs"
                  >
                    <span>{preset.label}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCalc(DEFAULT_CALC_STATE)}
                  className="btn text-xs"
                  title="Restaurer les valeurs par défaut"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Réinitialiser</span>
                </button>
              </div>
            </div>
          </div>

          {/* Flat structural 2-pane split: Left = DORA Classifier, Right = SLO & Burn-Rate */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            {/* PANE A: DORA 4-METRIC CLASSIFIER */}
            <div className="border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] overflow-hidden">
              <div className="px-5 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">
                    1. Classificateur des 4 Métriques DORA
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                     Vélocité (Fréquence &amp; Lead Time) croisée avec la Stabilité (CFR &amp; MTTR)
                  </p>
                </div>
                <span
                  className={`font-mono text-xs px-2.5 py-1 rounded border font-semibold ${
                    TIER_META[doraResult.overallTier].borderCls
                  }`}
                >
                  Profil Global : {TIER_META[doraResult.overallTier].label} (
                  {doraResult.avgScore.toFixed(2)}/4)
                </span>
              </div>

              <div className="p-5 space-y-5 text-[15px]">
                {/* Input 1: Deployment Frequency */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="dora-df"
                      className="font-semibold text-[var(--text-primary)] text-sm"
                    >
                      Fréquence de Déploiement (Deployment Frequency)
                    </label>
                    <span
                      className={`font-mono text-xs px-2 py-0.5 rounded border font-semibold ${
                        TIER_META[doraResult.dfScore].borderCls
                      }`}
                    >
                      {TIER_META[doraResult.dfScore].label}
                    </span>
                  </div>
                  <select
                    id="dora-df"
                    value={calc.deployFreq}
                    onChange={(e) => updateCalc('deployFreq', e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
                  >
                    <option value="on-demand">
                      À la demande / Plusieurs déploiements par jour (Élite)
                    </option>
                    <option value="daily-weekly">
                      Entre 1 fois par jour et 1 fois par semaine (Haute)
                    </option>
                    <option value="weekly-monthly">
                      Entre 1 fois par semaine et 1 fois par mois (Moyenne)
                    </option>
                    <option value="less-monthly">
                      Moins d’une fois par mois / Trimestriel (Basse)
                    </option>
                  </select>
                </div>

                {/* Input 2: Lead Time for Changes */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="dora-lt"
                      className="font-semibold text-[var(--text-primary)] text-sm"
                    >
                      Lead Time for Changes (du commit à la prod, en heures)
                    </label>
                    <span
                      className={`font-mono text-xs px-2 py-0.5 rounded border font-semibold ${
                        TIER_META[doraResult.ltScore].borderCls
                      }`}
                    >
                      {TIER_META[doraResult.ltScore].label}
                    </span>
                  </div>
                  <input
                    id="dora-lt"
                    type="number"
                    min="0.1"
                    max="8760"
                    step="0.5"
                    value={calc.leadTimeHours}
                    onChange={(e) => updateCalc('leadTimeHours', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
                  />
                  <div className="text-xs font-mono text-[var(--text-muted)]">
                    Seuils DORA : &lt;= 1 h (Élite) · &lt;= 168 h / 7j (Haute) · &lt;= 720 h / 30j (Moyenne) · &gt; 720 h (Basse)
                  </div>
                </div>

                {/* Input 3: Change Failure Rate */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="dora-cfr"
                      className="font-semibold text-[var(--text-primary)] text-sm"
                    >
                      Taux d’Échec des Changements — Change Failure Rate (%)
                    </label>
                    <span
                      className={`font-mono text-xs px-2 py-0.5 rounded border font-semibold ${
                        TIER_META[doraResult.cfrScore].borderCls
                      }`}
                    >
                      {TIER_META[doraResult.cfrScore].label}
                    </span>
                  </div>
                  <input
                    id="dora-cfr"
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={calc.changeFailureRate}
                    onChange={(e) => updateCalc('changeFailureRate', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
                  />
                  <div className="text-xs font-mono text-[var(--text-muted)]">
                    Seuils DORA : &lt;= 5 % (Élite) · &lt;= 15 % (Haute) · &lt;= 30 % (Moyenne) · &gt; 30 % (Basse)
                  </div>
                </div>

                {/* Input 4: MTTR */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="dora-mttr"
                      className="font-semibold text-[var(--text-primary)] text-sm"
                    >
                      Temps Moyen de Restauration — MTTR (en minutes)
                    </label>
                    <span
                      className={`font-mono text-xs px-2 py-0.5 rounded border font-semibold ${
                        TIER_META[doraResult.mttrScore].borderCls
                      }`}
                    >
                      {TIER_META[doraResult.mttrScore].label}
                    </span>
                  </div>
                  <input
                    id="dora-mttr"
                    type="number"
                    min="0.1"
                    max="43200"
                    step="1"
                    value={calc.mttrMinutes}
                    onChange={(e) => updateCalc('mttrMinutes', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
                  />
                  <div className="text-xs font-mono text-[var(--text-muted)]">
                    Seuils DORA : &lt; 60 min (Élite) · &lt;= 1440 min / 24h (Haute) · &lt;= 10080 min / 7j (Moyenne) · &gt; 7j (Basse)
                  </div>
                </div>

                {/* Bottleneck Recommendation Box */}
                <div className="p-4 bg-[var(--bg-surface)] border-l-3 border-l-[var(--accent-fg)] border border-[var(--border-default)] rounded-r-md space-y-2.5">
                  <div className="flex items-center gap-2 font-semibold text-sm text-[var(--text-primary)]">
                    <Activity className="w-4 h-4 text-[var(--accent-fg)] shrink-0" />
                    <span>{doraResult.bottleneck.title}</span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {doraResult.bottleneck.diagnosis}
                  </p>
                  {onNavigate && (
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(
                            doraResult.bottleneck.target.dayId,
                            doraResult.bottleneck.target.tab,
                            doraResult.bottleneck.target.subTab,
                            doraResult.bottleneck.target.anchorId
                          )
                        }
                        className="btn text-xs"
                      >
                        <span>{doraResult.bottleneck.actionLabel}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* PANE B: SLO ERROR BUDGET & BURN-RATE CALCULATOR */}
            <div className="border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] overflow-hidden">
              <div className="px-5 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">
                    2. Budget d’Erreur SLO &amp; Fenêtre de Burn-Rate
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Fenêtres normalisées : 30 jours (`43 200 min`) &amp; 365 jours (`525 600 min`)
                  </p>
                </div>
                <span className="font-mono text-xs px-2.5 py-1 rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-semibold">
                  Budget = {(100 - sloResult.sloPct).toFixed(3).replace(/\.?0+$/, '')} %
                </span>
              </div>

              <div className="p-5 space-y-5 text-[15px]">
                {/* Target SLO selector + fine input */}
                <div className="space-y-2">
                  <label
                    htmlFor="slo-target-input"
                    className="block font-semibold text-sm text-[var(--text-primary)]"
                  >
                    Objectif de Niveau de Service — Cible SLO (%)
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[99.0, 99.5, 99.9, 99.95, 99.99].map((presetSlo) => (
                      <button
                        key={presetSlo}
                        type="button"
                        onClick={() => updateCalc('sloTarget', presetSlo)}
                        className={`btn text-xs font-mono ${
                          String(calc.sloTarget).trim() !== '' && Number(calc.sloTarget) === presetSlo
                            ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)]'
                            : ''
                        }`}
                      >
                        {presetSlo} %
                      </button>
                    ))}
                    <input
                      id="slo-target-input"
                      type="number"
                      min="90"
                      max="99.999"
                      step="0.01"
                      value={calc.sloTarget}
                      onChange={(e) => updateCalc('sloTarget', e.target.value)}
                      aria-label="Saisir un SLO personnalisé en pourcentage"
                      className="w-28 px-2.5 py-1.5 text-sm font-mono bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
                    />
                  </div>
                </div>

                {/* Traffic Volume */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="slo-traffic-mode"
                      className="block font-semibold text-sm text-[var(--text-primary)]"
                    >
                      Unité de trafic
                    </label>
                    <select
                      id="slo-traffic-mode"
                      value={calc.trafficMode}
                      onChange={(e) => updateCalc('trafficMode', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
                    >
                      <option value="rps">Requêtes / seconde (req/s)</option>
                      <option value="rpd">Requêtes / jour (req/jour)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="slo-traffic-val"
                      className="block font-semibold text-sm text-[var(--text-primary)]"
                    >
                      Volume ({calc.trafficMode === 'rps' ? 'req/s' : 'req/jour'})
                    </label>
                    <input
                      id="slo-traffic-val"
                      type="number"
                      min="1"
                      step="1"
                      value={calc.trafficValue}
                      onChange={(e) => updateCalc('trafficValue', e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
                    />
                  </div>
                </div>

                {/* Observed Failures / Downtime + Live Error Rate */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="slo-observed-val"
                        className="font-semibold text-sm text-[var(--text-primary)]"
                      >
                        Pannes observées (30j)
                      </label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateCalc('consumptionMode', 'downtime')}
                          className={`px-2 py-0.5 text-xs font-mono rounded border cursor-pointer ${
                            calc.consumptionMode === 'downtime'
                              ? 'border-[var(--accent-fg)] bg-[var(--bg-active)] font-semibold text-[var(--text-primary)]'
                              : 'border-[var(--border-default)] text-[var(--text-secondary)]'
                          }`}
                        >
                          min
                        </button>
                        <button
                          type="button"
                          onClick={() => updateCalc('consumptionMode', 'failures')}
                          className={`px-2 py-0.5 text-xs font-mono rounded border cursor-pointer ${
                            calc.consumptionMode === 'failures'
                              ? 'border-[var(--accent-fg)] bg-[var(--bg-active)] font-semibold text-[var(--text-primary)]'
                              : 'border-[var(--border-default)] text-[var(--text-secondary)]'
                          }`}
                        >
                          req 5xx
                        </button>
                      </div>
                    </div>

                    {calc.consumptionMode === 'downtime' ? (
                      <input
                        id="slo-observed-val"
                        type="number"
                        min="0"
                        step="0.5"
                        value={calc.observedDowntimeMin}
                        onChange={(e) => updateCalc('observedDowntimeMin', e.target.value)}
                        aria-label="Minutes d'indisponibilité observées sur 30 jours"
                        className="w-full px-3 py-2 text-sm font-mono bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
                      />
                    ) : (
                      <input
                        id="slo-observed-val"
                        type="number"
                        min="0"
                        step="100"
                        value={calc.observedFailedReqs}
                        onChange={(e) => updateCalc('observedFailedReqs', e.target.value)}
                        aria-label="Requêtes en échec observées sur 30 jours"
                        className="w-full px-3 py-2 text-sm font-mono bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
                      />
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="slo-instant-err"
                      className="block font-semibold text-sm text-[var(--text-primary)]"
                    >
                      Taux d’erreur 5xx actuel (%) — Burn-Rate
                    </label>
                    <input
                      id="slo-instant-err"
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={calc.instantErrorRatePct}
                      onChange={(e) => updateCalc('instantErrorRatePct', e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-md focus:outline-none focus:border-[var(--accent-fg)]"
                    />
                  </div>
                </div>

                {/* Key Computed Metrics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="p-3.5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md">
                    <div className="text-xs text-[var(--text-secondary)]">
                      Indisponibilité max autorisée (30j / 365j)
                    </div>
                    <div className="font-mono font-bold text-base text-[var(--text-primary)] mt-1">
                      {sloResult.allowedMinMonth.toFixed(2)} min/mois
                    </div>
                    <div className="font-mono text-xs text-[var(--text-muted)] mt-0.5">
                      {formatMinutesHuman(sloResult.allowedMinMonth)} / mois ·{' '}
                      {sloResult.allowedMinYear.toFixed(1)} min/an (
                      {formatMinutesHuman(sloResult.allowedMinYear)})
                    </div>
                  </div>

                  <div className="p-3.5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md">
                    <div className="text-xs text-[var(--text-secondary)]">
                      Requêtes en erreur tolérées / mois (30j)
                    </div>
                    <div className="font-mono font-bold text-base text-[var(--text-primary)] mt-1">
                      {formatIntFr(sloResult.allowedFailedReqsMonth)} req/mois
                    </div>
                    <div className="font-mono text-xs text-[var(--text-muted)] mt-0.5">
                      Sur {formatIntFr(sloResult.requestsPerMonth)} req/mois (
                      {formatIntFr(sloResult.requestsPerDay)} req/j)
                    </div>
                  </div>
                </div>

                {/* Remaining Error Budget Bar */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-[var(--text-primary)]">
                      Budget d’Erreur Restant (30 jours)
                    </span>
                    <span className="font-mono font-bold text-[var(--text-primary)]">
                      {sloResult.remainingPct.toFixed(1)} % restants
                      {sloResult.overrunPct > 0
                        ? ` (Dépassement : +${sloResult.overrunPct.toFixed(1)} %)`
                        : ` (${
                            calc.consumptionMode === 'downtime'
                              ? `${sloResult.remainingMinMonth.toFixed(2)} min disponibles`
                              : `${formatIntFr(sloResult.remainingReqsMonth)} req disponibles`
                          })`}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[var(--bg-subtle)] rounded overflow-hidden border border-[var(--border-muted)]">
                    <div
                      className={`h-full transition-all duration-200 ${
                        sloResult.remainingPct <= 0
                          ? 'bg-[var(--danger-fg)]'
                          : sloResult.remainingPct <= 25
                          ? 'bg-[var(--warn-fg)]'
                          : 'bg-[var(--success-fg)]'
                      }`}
                      style={{ width: `${Math.max(2, sloResult.remainingPct)}%` }}
                    />
                  </div>
                </div>

                {/* Burn-Rate Multi-Window Table */}
                <div className="border border-[var(--border-default)] rounded-md overflow-hidden">
                  <div className="px-3.5 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="font-semibold text-[var(--text-primary)]">
                      Burn-Rate Actuel : {sloResult.burnRate.toFixed(2)}x
                    </span>
                    <span className="text-[var(--text-secondary)]">
                      {sloResult.hoursToExhaustRemaining !== null &&
                      Number.isFinite(sloResult.hoursToExhaustRemaining)
                        ? sloResult.remainingPct <= 0
                          ? 'Budget déjà à 0 %'
                          : `Épuisement du budget restant en ${formatMinutesHuman(
                              sloResult.hoursToExhaustRemaining * 60
                            )}`
                        : '0 erreur active (épuisement infini)'}
                    </span>
                  </div>
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-[var(--bg-canvas)] border-b border-[var(--border-muted)] text-[var(--text-secondary)]">
                      <tr>
                        <th className="px-3.5 py-2 font-semibold">Fenêtre SRE</th>
                        <th className="px-3.5 py-2 font-semibold">Budget brûlé</th>
                        <th className="px-3.5 py-2 font-semibold">Seuil Google SRE</th>
                        <th className="px-3.5 py-2 font-semibold text-right">État Alerte</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-muted)] font-mono">
                      {sloResult.burnWindows.map((w) => (
                        <tr key={w.windowLabel}>
                          <td className="px-3.5 py-2 text-[var(--text-primary)]">
                            {w.windowLabel}
                          </td>
                          <td className="px-3.5 py-2 text-[var(--text-primary)]">
                            {w.burnedInWindowPct.toFixed(2)} %
                          </td>
                          <td className="px-3.5 py-2 text-[var(--text-secondary)]">
                            &gt;= {w.sreThresholdPct.toFixed(1)} % ({w.alertKind})
                          </td>
                          <td className="px-3.5 py-2 text-right font-semibold">
                            {w.breached ? (
                              <span className="text-[var(--danger-fg)]">ALERTE ACTIVE</span>
                            ) : (
                              <span className="text-[var(--success-fg)]">NOMINAL</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Engineering Governance Decision Callout */}
                <div className={`p-4 rounded-md border ${sloResult.governance.toneCls} space-y-1.5`}>
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {sloResult.governance.status === 'exhausted' ? (
                      <XCircle className="w-4 h-4 shrink-0" />
                    ) : sloResult.governance.status === 'warning' ? (
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    )}
                    <span>{sloResult.governance.headline}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                    {sloResult.governance.detail}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
