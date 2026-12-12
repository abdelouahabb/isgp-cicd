import React, { useState, useEffect, useCallback } from 'react';
import {
  GitFork,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  Terminal,
  BookOpen,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { MermaidDiagram } from './MermaidDiagram.jsx';
import { CodePre } from './CodeBlock.jsx';

const DECISION_TREES_STORAGE_KEY = 'bootcamp_decision_trees_v1';

const DECISION_OVERVIEW_MERMAID = `flowchart LR
  T1["1. Hygiène Git & Sauvetage (restore / revert / reflog)"] --> T6["2. Automatisation Cible (OpenTofu / Ansible / CI / GitOps)"]
  T6 --> T4["3. Secrets & Identités (ConfigMap / Vault / PKI mTLS)"]
  T4 --> T5["4. Schéma SQL Sans Coupure (Expand / Dual-Write / Contract)"]
  T5 --> T3["5. Sondes de Santé HTTP (Startup / Readiness / Liveness)"]
  T3 --> T2["6. Mise en Production (Blue-Green / Canary / Feature Flag)"]`;

const DECISION_OVERVIEW_CAPTION =
  'Chaîne de décision bout-en-bout : chaque arbitrage technique (de la correction locale Git jusqu’à l’exposition progressive du trafic) conditionne la stabilité et le temps de restauration (MTTR) en production.';

export const DECISION_TREES_FR = [
  // ============================================================================
  // 1. GIT UNDO, FIX & FORENSIC RESCUE
  // ============================================================================
  {
    id: 'tree-git-undo',
    numberLabel: 'Arbre 1 / 6 · Jour 1 (Git & Gouvernance)',
    shortNavLabel: '1. Git : Annuler & Sauver',
    title: 'Annuler, Corriger ou Sauver dans Git sans Casser l’Équipe',
    subtitle:
      'Choisir la commande exacte selon les 4 zones de Git et la frontière critique entre historique strictement local et historique déjà partagé.',
    startNodeId: 'q1',
    nodes: {
      q1: {
        question: 'Quelle est la nature exacte de la situation Git à corriger ?',
        hint: 'Identifiez d’abord s’il s’agit d’une fuite de secret, d’un fichier non commité, de commits disparus ou de commits existants.',
        options: [
          {
            shortLabel: 'Secret sensible détecté',
            label: 'Un secret (mot de passe, clé API, token privé, fichier .env) a été indexé ou commité',
            detail: 'Risque de compromission de sécurité immédiate si l’objet existe dans .git/objects.',
            nextNodeId: 'q2_secret',
          },
          {
            shortLabel: 'Modification non commitée',
            label: 'Aucun commit n’a encore été créé : l’erreur est dans le Working Directory ou l’Index',
            detail: 'Fichiers modifiés localement ou déjà passés par git add.',
            nextNodeId: 'q2_uncommitted',
          },
          {
            shortLabel: 'Commits perdus / branche supprimée',
            label: 'Des commits semblent avoir disparu après un reset --hard, un rebase ou une suppression de branche',
            detail: 'Besoin d’un sauvetage forensique dans le journal local des références.',
            nextNodeId: 'q2_lost',
          },
          {
            shortLabel: 'Corriger ou annuler des commits',
            label: 'Un ou plusieurs commits existent déjà et vous devez les modifier ou les annuler',
            detail: 'Le choix dépendra du caractère public (poussé) ou privé (local) de ces commits.',
            nextNodeId: 'q2_committed',
          },
        ],
      },
      q2_secret: {
        question: 'Ce secret a-t-il déjà été enregistré par au moins un git commit ?',
        hint: 'Un simple git rm dans un commit suivant laisse le secret lisible en clair dans le commit parent.',
        options: [
          {
            shortLabel: 'Oui, déjà commité',
            label: 'Oui : le secret figure dans l’historique d’au moins un commit (local ou poussé sur la forge)',
            detail: 'L’objet blob contenant le secret est stocké dans .git/objects.',
            leafId: 'leaf-git-secret-leak',
          },
          {
            shortLabel: 'Non, seulement indexé (git add)',
            label: 'Non : j’ai uniquement exécuté git add sur le fichier sensible avant de commiter',
            detail: 'Le fichier est dans la Staging Area mais aucun commit ne le référence dans l’historique.',
            leafId: 'leaf-git-restore-staged',
          },
        ],
      },
      q2_uncommitted: {
        question: 'Dans quelle zone locale de Git se trouve le changement indésirable ?',
        hint: 'Vérifiez avec git status si le fichier est « Changes not staged for commit » ou « Changes to be committed ».',
        options: [
          {
            shortLabel: 'Working Directory uniquement',
            label: 'Modification non indexée dans le répertoire de travail : je veux jeter mes éditions locales',
            detail: 'Retourner instantanément au contenu exact du dernier commit HEAD pour ce fichier.',
            leafId: 'leaf-git-restore',
          },
          {
            shortLabel: 'Staging Area (après git add)',
            label: 'Fichier ajouté par erreur à l’Index (git add) : je veux le désindexer SANS perdre mon code',
            detail: 'Sortir le fichier du prochain commit tout en conservant les lignes écrites sur le disque.',
            leafId: 'leaf-git-restore-staged',
          },
        ],
      },
      q2_lost: {
        question: 'Le travail disparu avait-il été validé par au moins un git commit local avant l’accident ?',
        hint: 'Git conserve pendant 90 jours chaque déplacement de HEAD dans .git/logs/HEAD.',
        options: [
          {
            shortLabel: 'Oui, commité avant le reset/delete',
            label: 'Oui : un commit local existait avant le git reset --hard ou git branch -D',
            detail: 'L’objet commit est toujours intact dans .git/objects tant que git gc ne l’a pas purgé.',
            leafId: 'leaf-git-reflog',
          },
          {
            shortLabel: 'Prévenir la perte sur commits locaux',
            label: 'Je veux défaire des commits locaux en gardant mes fichiers intacts sans jamais invoquer --hard',
            detail: 'Reculer le pointeur de branche tout en préservant l’intégralité du répertoire de travail.',
            leafId: 'leaf-git-reset-local',
          },
        ],
      },
      q2_committed: {
        question: 'Ces commits ont-ils déjà été poussés (git push) sur une branche partagée avec l’équipe ?',
        hint: 'Règle d’Or Git : on ne réécrit jamais les SHA-1 d’une branche publique déjà tirée par des collègues.',
        options: [
          {
            shortLabel: 'Oui, déjà poussés / partagés',
            label: 'Oui : le commit fautif est sur main ou sur une branche distante partagée',
            detail: 'Toute réécriture d’historique casserait les dépôts locaux des autres développeurs et la traçabilité CI.',
            leafId: 'leaf-git-revert',
          },
          {
            shortLabel: 'Non, strictement locaux',
            label: 'Non : les commits n’existent que sur mon poste (ahead of origin)',
            detail: 'Vous pouvez réorganiser ou amender vos commits proprement avant d’ouvrir la Pull Request.',
            nextNodeId: 'q3_local_commits',
          },
        ],
      },
      q3_local_commits: {
        question: 'Quelle portée de retouche souhaitez-vous appliquer à vos commits locaux ?',
        hint: 'Distinguez la retouche rapide du sommet HEAD et la refonte de plusieurs commits intermédiaires.',
        options: [
          {
            shortLabel: 'Uniquement le dernier commit (HEAD)',
            label: 'Corriger le message du tout dernier commit ou y intégrer un fichier oublié',
            detail: 'Remplacement atomique du commit au sommet de votre branche locale.',
            leafId: 'leaf-git-amend',
          },
          {
            shortLabel: 'Défaire N commits locaux',
            label: 'Remonter de 2 à N commits locaux (HEAD~N) en gardant tout le code modifié sur le disque',
            detail: 'Idéal pour redécouper un brouillon de plusieurs commits en unités atomiques propres.',
            leafId: 'leaf-git-reset-local',
          },
        ],
      },
    },
    leaves: {
      'leaf-git-restore': {
        title: 'git restore <fichier> — Réinitialiser le Working Directory depuis l’Index/HEAD',
        summary:
          'Écrase uniquement les modifications locales non indexées des fichiers ciblés pour restaurer leur état propre, sans toucher au reste du dépôt ni déplacer HEAD.',
        codeLabel: 'Bash · Annulation ciblée dans le Working Directory',
        code: `# 1. Vérifier exactement les lignes qui seront jetées
git diff src/handlers.py

# 2. Restaurer uniquement ce fichier à son état propre (syntaxe moderne Git >= 2.23)
git restore src/handlers.py

# 3. Confirmer la propreté de l'arbre de travail
git status -sb`,
        whyNotOthers:
          'Évitez git reset --hard HEAD pour annuler un seul fichier : reset --hard détruit irrémédiablement toutes les modifications non commitées de l’ensemble du projet, et l’ancien git checkout -- mélangeait dangereusement changement de branche et écrasement de fichiers.',
        link: {
          dayId: 'day-01',
          tab: 'theory',
          anchorId: 'ch2',
          label: 'Jour 1 · Chapitre 2 (Les 4 Zones de Git)',
        },
      },
      'leaf-git-restore-staged': {
        title: 'git restore --staged <fichier> — Désindexer sans toucher au fichier sur le disque',
        summary:
          'Retire le fichier de la Staging Area (Index) pour qu’il ne parte pas dans le prochain commit, tout en préservant 100 % de vos éditions dans le Working Directory.',
        codeLabel: 'Bash · Retrait propre de la Staging Area (Index)',
        code: `# 1. Retirer le fichier de l'Index tout en conservant son contenu local intact
git restore --staged .env config/local_override.py

# 2. Si c'est un fichier local sensible, verrouiller immédiatement .gitignore
grep -qxF '.env' .gitignore || printf '%s\\n' '.env' >> .gitignore

# 3. Vérifier que le fichier est redevenu non suivi / non indexé
git status -sb`,
        whyNotOthers:
          'N’utilisez jamais git rm -f <fichier> pour désindexer un fichier : git rm sans --cached supprime physiquement votre fichier du disque dur !',
        link: {
          dayId: 'day-01',
          tab: 'theory',
          anchorId: 'ch2',
          label: 'Jour 1 · Chapitre 2 (Index & Staging Area)',
        },
      },
      'leaf-git-amend': {
        title: 'git commit --amend — Corriger le dernier commit strictement local',
        summary:
          'Forge un nouveau commit remplaçant HEAD avec votre fichier oublié ou un message conventionnel corrigé, tant que ce commit n’a pas encore été partagé.',
        codeLabel: 'Bash · Amendement du sommet HEAD local',
        code: `# Vérifier au préalable que HEAD n'est pas déjà poussé sur la branche partagée
git status -sb

# Cas A : Ajouter un fichier oublié sans changer le message du dernier commit
git add tests/test_orders.py
git commit --amend --no-edit

# Cas B : Réécrire proprement le message selon Conventional Commits
git commit --amend -m "fix(orders): validate positive quantity before stock lock"`,
        whyNotOthers:
          'Créer un second commit « fix typo / oubli fichier » pollue l’historique git bisect ; à l’inverse, amender un commit déjà poussé sur main change son SHA-1 et provoque une divergence forcée chez toute l’équipe.',
        link: {
          dayId: 'day-01',
          tab: 'conflicts',
          anchorId: 'sec-rescue-matrix',
          label: 'Jour 1 · Matrice de Survie Git',
        },
      },
      'leaf-git-reset-local': {
        title: 'git reset --soft / --mixed HEAD~N — Redécouper des commits locaux sans perdre de code',
        summary:
          'Déplace uniquement le pointeur de branche locale vers l’arrière en conservant vos modifications soit prêtes dans l’Index (--soft), soit dans le Working Directory (--mixed).',
        codeLabel: 'Bash · Réorganisation sûre de commits non poussés',
        code: `# Option 1 (--soft) : regrouper les 3 derniers commits locaux en un seul commit propre
git reset --soft HEAD~3
git commit -m "feat(api): add idempotency key validation on /orders"

# Option 2 (--mixed, défaut) : défaire 2 commits locaux et ré-indexer fichier par fichier
git reset --mixed HEAD~2
git status -sb`,
        whyNotOthers:
          'Bannissez git reset --hard lors d’un simple redécoupage : --hard écrase l’Index ET le Working Directory. Avec --soft ou --mixed, zéro octet de code écrit n’est effacé du disque.',
        link: {
          dayId: 'day-01',
          tab: 'conflicts',
          anchorId: 'sec-rescue-matrix',
          label: 'Jour 1 · Guide de Survie Git',
        },
      },
      'leaf-git-revert': {
        title: 'git revert <sha> — Annulation compensatoire immuable sur branche partagée',
        summary:
          'Génère un nouveau commit inverse qui annule mathématiquement le diff du commit défectueux tout en préservant l’intégrité du graphe DAG public et la piste d’audit.',
        codeLabel: 'Bash · Rollback Git sûr sur main / branche partagée',
        code: `# 1. Identifier le SHA exact du commit fautif sur la branche partagée
git log --oneline -n 5

# 2. Créer un commit compensatoire sans réécrire l'historique public
git revert --no-edit 8f4c2a1

# 3. Pour annuler un commit de merge (2 parents), cibler la branche principale (-m 1)
# git revert -m 1 <merge_commit_sha>

# 4. Pousser en fast-forward standard (zéro --force requis)
git push origin main`,
        whyNotOthers:
          'Faire git reset + git push --force sur main écrase les commits poussés entre-temps par vos collègues, casse les références SHA-256 des pipelines CI/CD et détruit l’auditabilité réglementaire.',
        link: {
          dayId: 'day-01',
          tab: 'conflicts',
          anchorId: 'cat-2-shared-rebase',
          label: 'Jour 1 · Catastrophe : Réécriture d’Historique Partagé',
        },
      },
      'leaf-git-reflog': {
        title: 'git reflog + git switch -c — Sauvetage forensique d’objets commits orphelins',
        summary:
          'Interroge le journal chronologique local .git/logs/HEAD pour retrouver le SHA exact antérieur au reset --hard ou à la suppression de branche, puis rattache une branche neuve dessus.',
        codeLabel: 'Bash · Restauration d’un commit disparu via reflog',
        code: `# 1. Inspecter l'historique chronologique de tous les mouvements locaux de HEAD
git reflog -n 10

# Exemple repéré : a91d3e4 HEAD@{2}: commit: feat(payments): add retry backoff

# 2. Recréer immédiatement une branche de sauvetage pointant sur ce SHA intact
git switch -c rescue/payments-backoff a91d3e4

# 3. Vérifier l'intégrité complète des fichiers restaurés
git log --stat -n 1`,
        whyNotOthers:
          'Ne lancez surtout JAMAIS git gc --prune=now ni rm -rf .git après une fausse manipulation : tant que le ramasse-miettes n’est pas forcé, vos commits « perdus » sont intacts pendant 90 jours dans .git/objects.',
        link: {
          dayId: 'day-01',
          tab: 'conflicts',
          anchorId: 'cat-1-wipe-history',
          label: 'Jour 1 · Sauvetage après git reset --hard',
        },
      },
      'leaf-git-secret-leak': {
        title: 'Rotation Immédiate du Secret + Purge d’Historique git filter-repo',
        summary:
          'Tout secret entré dans Git doit être considéré comme grillé à la seconde même : révoquez la clé côté fournisseur/Vault EN PREMIER, puis purgez tous les arbres historiques avec git filter-repo.',
        codeLabel: 'Bash · Révocation prioritaire + purge intégrale du DAG Git',
        code: `# ÉTAPE 1 (PRIORITÉ ABSOLUE) : Révoquer immédiatement le secret compromis
vault lease revoke -prefix database/creds/pulse-order-prod

# ÉTAPE 2 : Purger le fichier de 100 % des commits, branches et tags sur un clone frais
git clone --mirror http://127.0.0.1:3000/org/pulse-order.git pulse-order-clean.git
cd pulse-order-clean.git
git filter-repo --path .env.prod --invert-paths

# ÉTAPE 3 : Pousser l'historique assaini et activer un hook pre-commit anti-secrets
git push --force --mirror`,
        whyNotOthers:
          'Un simple git rm .env.prod suivi d’un nouveau commit est une illusion dangereuse : n’importe qui exécutant git log -p ou consultant le premier commit lit toujours le mot de passe en clair. Et purger Git sans révoquer la clé ne protège pas contre les clones/webhooks qui l’ont déjà aspirée.',
        link: {
          dayId: 'day-01',
          tab: 'conflicts',
          anchorId: 'cat-7-leaked-secret',
          label: 'Jour 1 · Catastrophe : Secret Poussé dans Git',
        },
      },
    },
  },

  // ============================================================================
  // 2. PRODUCTION DELIVERY STRATEGY
  // ============================================================================
  {
    id: 'tree-delivery-strategy',
    numberLabel: 'Arbre 2 / 6 · Jour 5 (Progressive Delivery & SRE)',
    shortNavLabel: '2. Stratégie Déploiement',
    title: 'Choisir sa Stratégie de Mise en Production',
    subtitle:
      'Arbitrer entre Feature Flags, Shadow Mirroring, Canary pondéré, Blue/Green Nginx (< 1s) et Rolling Update Kubernetes selon le profil de risque.',
    startNodeId: 'q1',
    nodes: {
      q1: {
        question: 'Les utilisateurs finaux doivent-ils recevoir les réponses calculées par la nouvelle logique dès ce déploiement ?',
        hint: 'En Trunk-Based Development, déployer un binaire (Deployment) et activer une fonctionnalité (Release) sont deux décisions distinctes.',
        options: [
          {
            shortLabel: 'Non : déployer sans exposer la réponse',
            label: 'Non : je veux livrer le code en production sans que le client final ne voie encore le nouveau comportement',
            detail: 'Idéal pour intégrer quotidiennement sur main ou qualifier la performance sous charge réelle sans risque.',
            nextNodeId: 'q2_hidden',
          },
          {
            shortLabel: 'Oui : basculer le trafic client',
            label: 'Oui : les requêtes clients réelles doivent être servies par la nouvelle version sans coupure (Zero-Downtime)',
            detail: 'Le choix dépendra de la progressivité souhaitée et du budget mémoire/infrastructure.',
            nextNodeId: 'q2_live',
          },
        ],
      },
      q2_hidden: {
        question: 'Quel est votre objectif en masquant la nouvelle version aux clients ?',
        hint: 'Choisissez entre le pilotage fonctionnel par configuration et le banc d’essai réseau en doublon.',
        options: [
          {
            shortLabel: 'Découpler Déploiement & Release métier',
            label: 'Livrer une fonctionnalité en cours sur main et l’ouvrir plus tard (ou uniquement aux testeurs internes)',
            detail: 'Activation/désactivation instantanée par configuration sans redéployer le conteneur.',
            leafId: 'leaf-feature-flag',
          },
          {
            shortLabel: 'Tester v2 sous 100 % du trafic réel',
            label: 'Mesurer CPU, mémoire, latence p99 et erreurs de v2 sur une copie du trafic réel sans renvoyer sa réponse au client',
            detail: 'Idéal lors d’une réécriture critique de moteur de tarification ou de sérialisation.',
            leafId: 'leaf-shadow-traffic',
          },
        ],
      },
      q2_live: {
        question: 'Comment souhaitez-vous gérer le rayon d’impact (Blast Radius) lors de l’ouverture du trafic ?',
        hint: 'Une régression subtile (fuite mémoire, cas limite métier) n’apparaît souvent que sur du trafic réel varié.',
        options: [
          {
            shortLabel: 'Exposition graduelle (5 % -> 25 % -> 100 %)',
            label: 'Limiter le risque initial à 5 % des requêtes et promouvoir par paliers selon les 4 Golden Signals',
            detail: 'Protège 95 % du budget d’erreur SLO en cas d’anomalie fonctionnelle ou de latence p95 dégradée.',
            leafId: 'leaf-canary-weighted',
          },
          {
            shortLabel: 'Version homogène / remplacement déterministe',
            label: 'Servir une version claire avec commutation atomique ou renouvellement contrôlé du parc de Pods',
            detail: 'Arbitrage entre vitesse de rollback sub-seconde et consommation de ressources serveur.',
            nextNodeId: 'q3_infra_tradeoff',
          },
        ],
      },
      q3_infra_tradeoff: {
        question: 'Quelle contrainte opérationnelle est prioritaire sur votre environnement cible ?',
        hint: 'Blue/Green double temporairement les instances applicatives pour garantir un retour arrière en moins d’une seconde.',
        options: [
          {
            shortLabel: 'Rollback atomique < 1s (Nginx Blue/Green)',
            label: 'Pouvoir valider toute la pile Green hors trafic puis basculer (ou annuler) atomiquement en moins d’une seconde',
            detail: 'Deux piles complètes côte-à-côte (Blue :8881 et Green :8882) derrière un reverse-proxy Nginx.',
            leafId: 'leaf-blue-green',
          },
          {
            shortLabel: 'Économie RAM sur cluster Kubernetes',
            label: 'Remplacer les Pods réplica par réplica sur Kubernetes sans doubler l’empreinte mémoire totale du cluster',
            detail: 'Contrôlé par maxUnavailable: 0, maxSurge: 1 et protégé par readinessProbe + PodDisruptionBudget.',
            leafId: 'leaf-k8s-rolling',
          },
        ],
      },
    },
    leaves: {
      'leaf-feature-flag': {
        title: 'Feature Flag Applicatif — Découpler Déploiement Technique et Release Métier',
        summary:
          'Permet de fusionner sur main plusieurs fois par jour (Trunk-Based) en gardant le nouveau chemin d’exécution inactif par défaut, puis de l’activer par cohorte ou de le couper en millisecondes (Kill Switch).',
        codeLabel: 'Python (Tornado) · Évaluation déterministe d’un Feature Toggle 12-Factor',
        code: `import os

def is_instant_discount_enabled(tenant_id: str) -> bool:
    # Kill-switch global pilotable sans rebuild d'image OCI
    mode = os.getenv("FF_INSTANT_DISCOUNT", "off").strip().lower()
    if mode == "all":
        return True
    if mode == "canary_tenants":
        allowlist = {
            t.strip() for t in os.getenv("FF_DISCOUNT_TENANTS", "").split(",") if t.strip()
        }
        return tenant_id in allowlist
    return False`,
        whyNotOthers:
          'Maintenir une branche Git feature/nouveau-panier isolée pendant 3 semaines au lieu d’un Feature Flag provoque un Merge Hell violent et empêche de tester l’intégration continue réelle du binaire commun.',
        link: {
          dayId: 'day-01',
          tab: 'theory',
          anchorId: 'ch11-branching',
          label: 'Jour 1 · Chapitre 14 (Trunk-Based & Feature Flags)',
        },
      },
      'leaf-shadow-traffic': {
        title: 'Shadow Traffic (Nginx Mirroring) — Qualification Grandeur Nature à Risque Client Nul',
        summary:
          'Le reverse-proxy sert 100 % des clients via la production stable (v1), tout en dupliquant de manière asynchrone les requêtes entrantes vers l’instance Shadow (v2) dont la réponse est ignorée côté client.',
        codeLabel: 'Nginx · Duplication asynchrone du trafic (ngx_http_mirror_module)',
        code: `location /api/v1/quote {
    mirror /_shadow_v2;
    mirror_request_body on;

    proxy_connect_timeout 2s;
    proxy_read_timeout 5s;
    proxy_pass http://127.0.0.1:8881; # Production stable Blue (seule réponse renvoyée)
}

location = /_shadow_v2 {
    internal;
    proxy_connect_timeout 1s;
    proxy_read_timeout 3s;
    proxy_pass http://127.0.0.1:8882$request_uri; # Instance Shadow v2 (mode lecture/bac à sable)
}`,
        whyNotOthers:
          'Attention critique sur les requêtes mutantes (POST /orders) : l’instance Shadow doit pointer vers un bac à sable isolé ou des mocks d’effets de bord pour ne jamais facturer deux fois une carte bancaire ni envoyer deux e-mails !',
        link: {
          dayId: 'day-05',
          tab: 'theory',
          anchorId: 'd5-ch7-progressive-dora',
          label: 'Jour 5 · Chapitre 8 (Progressive Delivery & Shadowing)',
        },
      },
      'leaf-canary-weighted': {
        title: 'Canary Pondéré (5 % -> 25 % -> 100 %) — Livraison Progressive Gouvernée par les SLIs',
        summary:
          'Route d’abord une fraction minimale du trafic réel vers Canary, compare automatiquement le taux d’erreur 5xx et la latence p95 aux seuils SLO, puis promeut graduellement ou coupe le poids Canary immédiatement.',
        codeLabel: 'Nginx · Répartition pondérée 95 % Stable / 5 % Canary',
        code: `upstream pulse_order_canary {
    server 127.0.0.1:8881 weight=95 max_fails=2 fail_timeout=5s; # v1.4 Stable (95 %)
    server 127.0.0.1:8882 weight=5  max_fails=1 fail_timeout=5s; # v1.5 Canary (5 %)
    keepalive 32;
}

# Commande de validation avant promotion au palier 25 % puis 100 % :
# nginx -t && sudo systemctl reload nginx`,
        whyNotOthers:
          'Un déploiement Big Bang à 100 % expose instantanément toute votre base clients à une régression imprévue et peut brûler l’intégralité des 43,2 minutes mensuelles d’un SLO à 99,9 % en quelques minutes.',
        link: {
          dayId: 'day-05',
          tab: 'theory',
          anchorId: 'd5-ch7-progressive-dora',
          label: 'Jour 5 · Chapitre 8 (Canary, Golden Signals & DORA)',
        },
      },
      'leaf-blue-green': {
        title: 'Blue/Green Nginx Atomique — Bascule Zéro-Coupure et Rollback < 1 Seconde',
        summary:
          'Démarre la nouvelle version sur le port passif (Green :8882), exécute les smoke tests HTTP réels hors trafic public, puis commute l’upstream Nginx via un reload atomique des workers.',
        codeLabel: 'Bash + Nginx · Protocole de bascule Blue -> Green avec garde-fou',
        code: `#!/usr/bin/env bash
set -euo pipefail

# 1. Vérifier que la pile passive Green (:8882) est 100 % prête avant toute bascule
curl -fsS --max-time 2 http://127.0.0.1:8882/readyz >/dev/null

# 2. Pointer le lien symbolique d'upstream actif vers Green et tester la syntaxe Nginx
sudo ln -sfn /etc/nginx/upstreams/pulse-green.conf /etc/nginx/upstreams/pulse-active.conf
sudo nginx -t
sudo systemctl reload nginx

# Rollback < 1s en cas d'alerte 5xx (Blue :8881 tourne toujours chaud en attente) :
# sudo ln -sfn /etc/nginx/upstreams/pulse-blue.conf /etc/nginx/upstreams/pulse-active.conf && sudo systemctl reload nginx`,
        whyNotOthers:
          'Ne tuez jamais le conteneur Blue à la seconde même de la bascule : conservez Blue chaud pendant la fenêtre d’observation afin de disposer d’un rollback instantané sans temps de pull ni de cold-start.',
        link: {
          dayId: 'day-05',
          tab: 'theory',
          anchorId: 'd5-ch3',
          label: 'Jour 5 · Chapitre 3 (Stratégies Zero-Downtime & Blue/Green)',
        },
      },
      'leaf-k8s-rolling': {
        title: 'Rolling Update Kubernetes + PodDisruptionBudget — Continuité Multi-Réplicas',
        summary:
          'Crée un Pod neuf (maxSurge: 1), attend que sa readinessProbe passe au vert avant de terminer un ancien Pod (maxUnavailable: 0), garantissant à chaque seconde 100 % de la capacité nominale.',
        codeLabel: 'Kubernetes YAML · Stratégie RollingUpdate zéro indisponibilité',
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: pulse-order
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 0
      maxSurge: 1
  template:
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: app
          image: registry.local:5000/pulse-order@sha256:4b8e9c1d2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c`,
        whyNotOthers:
          'Un RollingUpdate configuré avec replicas: 1 ou sans readinessProbe crée une coupure franche : Kubernetes envoie immédiatement du trafic au Pod fraîchement créé avant même que le serveur HTTP Tornado n’écoute sur son socket !',
        link: {
          dayId: 'addendum',
          tab: 'add-k8s',
          anchorId: 'add-k8s-intro',
          label: 'Addendum · Kubernetes Deployment, Probes & Rollout',
        },
      },
    },
  },

  // ============================================================================
  // 3. HTTP & KUBERNETES HEALTH PROBES
  // ============================================================================
  {
    id: 'tree-k8s-probes',
    numberLabel: 'Arbre 3 / 6 · Jour 5 & Addendum K8s (Résilience Runtime)',
    shortNavLabel: '3. Sondes K8s / HTTP',
    title: 'Configurer les Sondes de Santé HTTP & Kubernetes (Startup vs Readiness vs Liveness)',
    subtitle:
      'Éviter les tempêtes de redémarrages en cascade (CrashLoopBackOff collectif) lorsqu’une base de données ralentit, tout en détectant les vrais deadlocks applicatifs.',
    startNodeId: 'q1',
    nodes: {
      q1: {
        question: 'À quel moment du cycle de vie du conteneur le problème ou le besoin de supervision se manifeste-t-il ?',
        hint: 'Chaque sonde Kubernetes déclenche une action radicalement différente de kubelet ou de kube-proxy.',
        options: [
          {
            shortLabel: 'Au démarrage ou à l’arrêt du Pod',
            label: 'Lors de l’initialisation initiale (cold-start lent) ou lors de la coupure SIGTERM d’un déploiement',
            detail: 'Le conteneur est tué trop tôt au boot ou perd des requêtes en vol pendant sa fermeture.',
            nextNodeId: 'q2_lifecycle_edges',
          },
          {
            shortLabel: 'En plein trafic de production',
            label: 'Pendant l’exécution normale du service : ralentissement PostgreSQL/Vault ou blocage du processus',
            detail: 'Il faut décider si Kubernetes doit couper le routage réseau ou tuer le processus.',
            nextNodeId: 'q2_runtime_fault',
          },
        ],
      },
      q2_lifecycle_edges: {
        question: 'Quelle extrémité du cycle de vie du Pod devez-vous sécuriser ?',
        hint: 'Ne gonflez jamais artificiellement le periodSeconds de livenessProbe pour masquer un démarrage lent.',
        options: [
          {
            shortLabel: 'Démarrage à froid lent (20s à 90s)',
            label: 'L’application met 30 à 90 secondes à préchauffer ses caches au boot et se fait tuer en boucle avant d’écouter',
            detail: 'Besoin d’un budget de démarrage dédié sans dégrader la détection rapide des pannes ensuite.',
            leafId: 'leaf-probe-startup',
          },
          {
            shortLabel: 'Erreurs 502 à l’arrêt (SIGTERM)',
            label: 'Quelques requêtes échouent en 502 Bad Gateway pendant 2 à 5 secondes à chaque remplacement de Pod',
            detail: 'Course critique (Race Condition) entre le retrait des Endpoints iptables/IPVS et l’arrêt du serveur HTTP.',
            leafId: 'leaf-probe-graceful-drain',
          },
        ],
      },
      q2_runtime_fault: {
        question: 'Quelle est la cause racine de la défaillance que la sonde doit traiter en production ?',
        hint: 'Posez-vous toujours la question décisive : « Tuer et redémarrer mon conteneur va-t-il réparer cette panne ? »',
        options: [
          {
            shortLabel: 'Dépendance externe lente (SQL / Vault)',
            label: 'Une dépendance aval partagée (PostgreSQL, Redis, HashiCorp Vault) est saturée ou injoignable pendant 20 secondes',
            detail: 'Redémarrer tous les Pods applicatifs ne réparera pas PostgreSQL et provoquera une tempête de reconnexions.',
            nextNodeId: 'q3_dependency_reaction',
          },
          {
            shortLabel: 'Deadlock interne du processus',
            label: 'La boucle d’événements du processus applicatif est figée (deadlock, famine de threads) et seul un restart la débloque',
            detail: 'Ici, redémarrer le conteneur localement répare effectivement l’instance bloquée.',
            leafId: 'leaf-probe-liveness-deadlock',
          },
        ],
      },
      q3_dependency_reaction: {
        question: 'Quel mécanisme exact voulez-vous configurer face à l’indisponibilité temporaire de PostgreSQL ou Vault ?',
        hint: 'Séparez toujours l’endpoint /readyz (éligibilité au trafic) de l’endpoint /livez (survie du processus).',
        options: [
          {
            shortLabel: 'Isoler le routage via readinessProbe',
            label: 'Retirer temporairement le Pod du Service Load-Balancer dès que la dépendance critique échoue, sans tuer le Pod',
            detail: 'Dès que PostgreSQL revient, /readyz repasse à HTTP 200 et le Pod reprend le trafic instantanément.',
            leafId: 'leaf-probe-readiness-deps',
          },
          {
            shortLabel: 'Protéger /livez contre tout appel externe',
            label: 'Auditer et coder l’endpoint /livez pour qu’il n’interroge JAMAIS aucune base externe',
            detail: 'Garantit zéro CrashLoopBackOff en cascade lors d’une micro-coupure réseau ou base de données.',
            leafId: 'leaf-probe-liveness-deadlock',
          },
        ],
      },
    },
    leaves: {
      'leaf-probe-startup': {
        title: 'startupProbe Dédiée — Absorber les Cold-Starts Lents sans Affaiblir Liveness',
        summary:
          'Kubernetes suspend automatiquement livenessProbe et readinessProbe tant que startupProbe n’a pas réussi une première fois : l’application dispose d’un plafond de démarrage confortable, puis d’une surveillance réactive.',
        codeLabel: 'Kubernetes YAML · startupProbe + livenessProbe rapide post-démarrage',
        code: `startupProbe:
  httpGet:
    path: /livez
    port: 8888
  periodSeconds: 3
  failureThreshold: 30   # Tolère jusqu'à 90s (30 x 3s) au démarrage initial uniquement
  timeoutSeconds: 2
livenessProbe:
  httpGet:
    path: /livez
    port: 8888
  periodSeconds: 10
  failureThreshold: 3    # Dès le boot terminé, détecte un vrai blocage en 30s`,
        whyNotOthers:
          'Mettre initialDelaySeconds: 90 sur livenessProbe au lieu d’utiliser startupProbe force même les conteneurs qui démarrent en 4 secondes à attendre inutilement ou retarde toute détection précoce.',
        link: {
          dayId: 'addendum',
          tab: 'add-k8s',
          anchorId: 'add-k8s-intro',
          label: 'Addendum · Architecture des Sondes Kubernetes',
        },
      },
      'leaf-probe-readiness-deps': {
        title: 'readinessProbe sur /readyz — Débrancher le Trafic sans Redémarrer le Conteneur',
        summary:
          'Quand readinessProbe échoue (HTTP 503), le contrôleur Endpoints retire l’IP du Pod du Service Kubernetes : les clients ne sont plus routés vers un nœud aveugle, mais le processus reste chaud et reconnecte son pool dès le retour de SQL.',
        codeLabel: 'Python (Tornado) + YAML · /readyz vérifiant le pool local avec timeout strict',
        code: `# Dans src/handlers.py : /readyz vérifie la disponibilité locale des dépendances critiques
class ReadyzHandler(tornado.web.RequestHandler):
    async def get(self):
        db_ok = await self.application.db_pool.ping(timeout_sec=0.8)
        if not db_ok:
            self.set_status(503)
            self.write({"status": "not_ready", "reason": "db_unreachable"})
            return
        self.set_status(200)
        self.write({"status": "ready"})

# Dans deployment.yaml : readinessProbe dédiée à /readyz (distincte de /livez !)
# readinessProbe:
#   httpGet: { path: /readyz, port: 8888 }
#   periodSeconds: 5
#   timeoutSeconds: 1
#   failureThreshold: 2`,
        whyNotOthers:
          'Brancher livenessProbe sur ce même endpoint /readyz est l’un des pires anti-patterns SRE : une latence PostgreSQL de 3 secondes ferait tuer simultanément 100 % de vos Pods par kubelet, provoquant une panne totale auto-infligée !',
        link: {
          dayId: 'day-05',
          tab: 'theory',
          anchorId: 'd5-ch4',
          label: 'Jour 5 · Chapitre 4 (Sondes /livez vs /readyz)',
        },
      },
      'leaf-probe-liveness-deadlock': {
        title: 'livenessProbe Pure sur /livez — Détecter Uniquement un Processus Local Figé',
        summary:
          'L’endpoint /livez s’exécute intégralement en mémoire dans la boucle d’événements applicative (zéro I/O réseau, zéro SQL) : s’il ne répond plus en moins de 2 secondes, le processus est réellement bloqué et kubelet a raison de le recycler.',
        codeLabel: 'Python (Tornado) + YAML · Sonde /livez sans aucune dépendance externe',
        code: `# Dans src/handlers.py : prouve que l'IOLoop Tornado ordonnance bien les coroutines
class LivezHandler(tornado.web.RequestHandler):
    async def get(self):
        self.set_status(200)
        self.write({"status": "alive", "pid": os.getpid()})

# Dans deployment.yaml :
# livenessProbe:
#   httpGet:
#     path: /livez
#     port: 8888
#   periodSeconds: 10
#   timeoutSeconds: 2
#   failureThreshold: 3`,
        whyNotOthers:
          'Une sonde TCP (tcpSocket) seule peut réussir même si le processus Python est totalement en deadlock, car c’est la pile noyau Linux qui accepte le handshake SYN/ACK dans la file listen() avant que l’application ne lise la socket !',
        link: {
          dayId: 'day-05',
          tab: 'theory',
          anchorId: 'd5-ch4',
          label: 'Jour 5 · Chapitre 4 (Sondes HTTP & Résilience)',
        },
      },
      'leaf-probe-graceful-drain': {
        title: 'preStop + Arrêt Gracieux SIGTERM — Éliminer les 502 lors des Rollouts',
        summary:
          'La suppression d’un Pod et la mise à jour asynchrone des règles kube-proxy/Ingress ont lieu en parallèle : un court hook preStop laisse le temps au réseau de retirer l’IP du Pod avant que Tornado ne ferme son socket d’écoute.',
        codeLabel: 'Kubernetes YAML · Drain réseau sans perte de requêtes en vol',
        code: `spec:
  terminationGracePeriodSeconds: 30
  containers:
    - name: pulse-order
      lifecycle:
        preStop:
          exec:
            # Laisse 4s à kube-proxy / Ingress pour purger l'endpoint avant SIGTERM applicatif
            command: ["sh", "-c", "sleep 4"]
      readinessProbe:
        httpGet:
          path: /readyz
          port: 8888
        periodSeconds: 3
        failureThreshold: 1`,
        whyNotOthers:
          'Fermer brutalement le serveur HTTP dès la milliseconde où SIGTERM arrive coupe les connexions envoyées par des nœuds Ingress dont la table d’endpoints a 500 ms de retard, générant des pics 502 à chaque livraison.',
        link: {
          dayId: 'day-05',
          tab: 'theory',
          anchorId: 'd5-ch3',
          label: 'Jour 5 · Chapitre 3 (Zero-Downtime & Drain Gracieux)',
        },
      },
    },
  },

  // ============================================================================
  // 4. SECRETS & CONFIGURATION STORAGE
  // ============================================================================
  {
    id: 'tree-secrets-storage',
    numberLabel: 'Arbre 4 / 6 · Jours 4 & 5 (12-Factor, Vault & Zero-Trust)',
    shortNavLabel: '4. Secrets & Configuration',
    title: 'Où Stocker une Configuration ou un Secret ?',
    subtitle:
      'Sélectionner l’architecture juste entre Variables 12-Factor / ConfigMap, Vault KV v2 + AppRole, identifiants SQL dynamiques à bail court et PKI mTLS interne.',
    startNodeId: 'q1',
    nodes: {
      q1: {
        question: 'La donnée à injecter accorde-t-elle un privilège d’accès, de signature ou de chiffrement ?',
        hint: 'Un test simple : si cette valeur était publiée en lecture seule à toute l’entreprise, la sécurité de la production serait-elle compromise ?',
        options: [
          {
            shortLabel: 'Non : configuration opérationnelle',
            label: 'Non : paramètre non sensible (LOG_LEVEL, PORT, timeout HTTP, URL interne, Feature Flag)',
            detail: 'Doit varier entre Dev, Staging et Prod sans recompiler l’image Docker.',
            nextNodeId: 'q2_config_scope',
          },
          {
            shortLabel: 'Oui : secret ou identité cryptographique',
            label: 'Oui : mot de passe base de données, clé API partenaire, jeton HMAC ou certificat privé TLS',
            detail: 'Interdiction absolue de figurer dans Git, dans une couche Dockerfile ENV/ARG ou dans un fichier en clair.',
            nextNodeId: 'q2_secret_type',
          },
        ],
      },
      q2_config_scope: {
        question: 'Comment ce paramètre non sensible est-il consommé par vos conteneurs immuables ?',
        hint: 'Principe III de la méthodologie 12-Factor App : séparer strictement le code de la configuration d’environnement.',
        options: [
          {
            shortLabel: 'Variables d’env / ConfigMap K8s',
            label: 'Lu au démarrage via os.environ (injecté par systemd EnvironmentFile, Docker Compose ou ConfigMap Kubernetes)',
            detail: 'Permet de promouvoir exactement le même digest @sha256 de Dev jusqu’en Production.',
            leafId: 'leaf-config-12factor',
          },
          {
            shortLabel: 'Catalogue de paramètres structurés',
            label: 'Ensemble de clés/valeurs non secrètes versionnées dans le dépôt GitOps par environnement',
            detail: 'Auditabilité complète dans Git sans exposer aucun secret.',
            leafId: 'leaf-config-12factor',
          },
        ],
      },
      q2_secret_type: {
        question: 'Quelle est la fonction cryptographique ou d’authentification de ce secret ?',
        hint: 'Préférez toujours une identité éphémère générée à la demande plutôt qu’un secret statique longue durée.',
        options: [
          {
            shortLabel: 'Chiffrement & identité réseau (TLS / mTLS)',
            label: 'Authentifier mutuellement deux services internes (Zero-Trust) ou chiffrer le flux HTTPS On-Premise',
            detail: 'Nécessite des certificats X.509 signés par une Autorité de Certification (PKI) interne à courte durée de vie.',
            leafId: 'leaf-vault-pki-mtls',
          },
          {
            shortLabel: 'Accès Base de Données ou Clé API',
            label: 'Authentifier l’application auprès d’une base SQL ou d’un service tiers (paiement, SMTP, webhook)',
            detail: 'Le choix optimal dépend de la capacité du système cible à créer des comptes éphémères.',
            nextNodeId: 'q3_dynamic_capability',
          },
        ],
      },
      q3_dynamic_capability: {
        question: 'Le système cible permet-il à HashiCorp Vault de provisionner et révoquer des comptes à la volée ?',
        hint: 'Un mot de passe qui expire automatiquement au bout d’une heure réduit drastiquement la fenêtre d’exploitation en cas de fuite.',
        options: [
          {
            shortLabel: 'Oui : Base SQL interne (PostgreSQL / MySQL)',
            label: 'Oui : Vault peut se connecter au moteur SQL pour générer un couple user/password unique par Pod avec TTL court',
            detail: 'Zéro mot de passe partagé entre instances et révocation instantanée du bail (lease) à l’arrêt.',
            leafId: 'leaf-vault-dynamic-db',
          },
          {
            shortLabel: 'Non : Clé API tierce / Secret fourni',
            label: 'Non : le secret est émis par un partenaire externe (clé API Stripe, secret webhook HMAC, clé privée tiers)',
            detail: 'Stockage chiffré et versionné dans Vault KV v2 avec accès machine-à-machine AppRole à moindre privilège.',
            leafId: 'leaf-vault-kv-approle',
          },
        ],
      },
    },
    leaves: {
      'leaf-config-12factor': {
        title: 'Variables 12-Factor & ConfigMap Kubernetes — Configuration Externe à l’Artefact',
        summary:
          'L’image conteneur ne contient aucune configuration d’environnement codée en dur : les paramètres non sensibles sont injectés par la plateforme au lancement et versionnés en clair dans le dépôt d’infrastructure.',
        codeLabel: 'Kubernetes YAML · ConfigMap déclaratif injecté dans un conteneur immuable',
        code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: pulse-order-config
data:
  APP_ENV: "production"
  LOG_LEVEL: "INFO"
  HTTP_TIMEOUT_SECONDS: "3.5"
  FF_INSTANT_DISCOUNT: "canary_tenants"
---
# Dans le Deployment : injection propre sans recompiler l'image @sha256
# envFrom:
#   - configMapRef:
#       name: pulse-order-config`,
        whyNotOthers:
          'Ne placez jamais de mots de passe dans un ConfigMap ni dans une directive ENV du Dockerfile (lisible par toute personne exécutant docker inspect ou accédant au Registry), et ne maintenez jamais un fichier config_prod.py distinct qui obligerait à reconstruire une image différente pour la prod.',
        link: {
          dayId: 'day-05',
          tab: 'theory',
          anchorId: 'd5-ch4',
          label: 'Jour 5 · Chapitre 4 (Configuration 12-Factor)',
        },
      },
      'leaf-vault-kv-approle': {
        title: 'HashiCorp Vault KV v2 + AppRole à Bail Court — Secrets Tiers Chiffrés & Audités',
        summary:
          'Le pipeline ou l’agent applicatif s’authentifie via AppRole (RoleID + SecretID à usage/durée bornés), reçoit un jeton Vault éphémère limité par une policy stricte et lit le secret en mémoire sans jamais l’écrire dans Git.',
        codeLabel: 'Bash · Authentification AppRole et lecture d’un secret KV v2 sans fuite de logs',
        code: `#!/usr/bin/env bash
set -euo pipefail
# Interdire set -x ici pour ne jamais imprimer les jetons dans la sortie console CI !

VAULT_TOKEN="$(vault write -field=token auth/approle/login \\
  role_id="\${VAULT_ROLE_ID}" \\
  secret_id="\${VAULT_SECRET_ID}")"

WEBHOOK_HMAC="$(VAULT_TOKEN="\${VAULT_TOKEN}" \\
  vault kv get -field=hmac_secret secret/pulse-order/prod/payment-gateway)"

# Révoquer explicitement le jeton éphémère dès la fin de l'opération CI
VAULT_TOKEN="\${VAULT_TOKEN}" vault token revoke -self`,
        whyNotOthers:
          'Stocker des secrets permanents en variables globales non scopées dans le serveur CI ou dans des fichiers .env copiés à la main en SSH empêche toute piste d’audit (qui a lu quel secret et quand ?) et rend la rotation manuelle périlleuse.',
        link: {
          dayId: 'day-04',
          tab: 'theory',
          anchorId: 'd4-ch3',
          label: 'Jour 4 · Chapitre 3 (HashiCorp Vault & AppRole)',
        },
      },
      'leaf-vault-dynamic-db': {
        title: 'Vault Database Secrets Engine — Identifiants SQL Dynamiques Éphémères (TTL 1h)',
        summary:
          'Chaque instance applicative obtient son propre compte SQL généré dynamiquement par Vault avec des droits minimaux (SELECT, INSERT, UPDATE) ; à l’expiration du bail ou en cas d’alerte, Vault exécute automatiquement DROP ROLE.',
        codeLabel: 'Bash (Vault CLI) · Rôle PostgreSQL dynamique à révocation automatique',
        code: `# 1. Définir un rôle SQL dynamique à bail court (1h, renouvelable jusqu'à 4h max)
vault write database/roles/pulse-order-app \\
  db_name="postgres-prod" \\
  creation_statements="CREATE ROLE \\"{{name}}\\" WITH LOGIN PASSWORD '{{password}}' VALID UNTIL '{{expiration}}'; GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO \\"{{name}}\\";" \\
  default_ttl="1h" \\
  max_ttl="4h"

# 2. Chaque instance obtient un couple username/password unique et traçable
vault read database/creds/pulse-order-app`,
        whyNotOthers:
          'Un mot de passe PostgreSQL statique unique partagé depuis 3 ans par 20 microservices est impossible à changer un mardi après-midi sans risquer une panne générale, et ne permet pas d’identifier quelle instance a fuité.',
        link: {
          dayId: 'addendum',
          tab: 'add-onprem',
          subTab: 'vault',
          anchorId: 'add-onprem-tut-vault',
          label: 'Addendum · Atelier HashiCorp Vault On-Premise',
        },
      },
      'leaf-vault-pki-mtls': {
        title: 'PKI Interne Souveraine & mTLS Courte Durée — Authentification Mutuelle Zero-Trust',
        summary:
          'Émet automatiquement des certificats X.509 signés par votre Autorité de Certification privée avec une durée de vie de 24h à 72h : chaque flux inter-services est chiffré et l’identité du client comme du serveur est prouvée cryptographiquement.',
        codeLabel: 'Vault PKI + Nginx · Émission d’un certificat 72h et vérification mTLS',
        code: `# 1. Émettre un certificat TLS interne à courte durée de vie (72h) via Vault PKI
vault write -format=json pki_int/issue/pulse-internal \\
  common_name="orders.internal.pulse.lan" \\
  ttl="72h" > /run/secrets/orders-cert.json

# 2. Extrait Nginx exigeant l'authentification mutuelle mTLS (TLS 1.3 uniquement) :
# ssl_protocols TLSv1.3;
# ssl_client_certificate /etc/nginx/pki/internal-ca-chain.pem;
# ssl_verify_client on;`,
        whyNotOthers:
          'Désactiver TLS sur le réseau privé (« on est derrière le pare-feu interne ») ou utiliser curl -k / verify=False avec des certificats auto-signés de 10 ans ouvre la voie aux mouvements latéraux silencieux dès qu’un seul conteneur périphérique est compromis.',
        link: {
          dayId: 'day-05',
          tab: 'theory',
          anchorId: 'd5-ch2',
          label: 'Jour 5 · Chapitre 2 (Nginx, TLS & Sécurité Production)',
        },
      },
    },
  },

  // ============================================================================
  // 5. ZERO-DOWNTIME SQL SCHEMA MIGRATIONS
  // ============================================================================
  {
    id: 'tree-db-migration',
    numberLabel: 'Arbre 5 / 6 · Jour 5 & Addendum IaC/SQL (Persistance Stateful)',
    shortNavLabel: '5. Migrations SQL',
    title: 'Faire Évoluer un Schéma SQL sans Interruption de Service',
    subtitle:
      'Garantir la compatibilité ascendante et descendante de la base de données pendant une bascule Blue/Green ou Canary, tout en préservant le rollback < 1s.',
    startNodeId: 'q1',
    nodes: {
      q1: {
        question: 'Quel type de changement de schéma SQL devez-vous appliquer sur la base de production active ?',
        hint: 'Pendant un déploiement Blue/Green ou RollingUpdate, les binaires v1 et v2 interrogent simultanément la même base SQL !',
        options: [
          {
            shortLabel: 'Changement purement additif',
            label: 'Ajouter une nouvelle colonne optionnelle ou créer un nouvel index sans modifier ni supprimer l’existant',
            detail: 'Les colonnes existantes lues par v1 conservent leur nom et leur type.',
            nextNodeId: 'q2_additive_kind',
          },
          {
            shortLabel: 'Changement cassant (renommer / typer / supprimer)',
            label: 'Renommer une colonne, changer son type/unité (ex: EUR -> centimes), ajouter NOT NULL ou supprimer une colonne',
            detail: 'Une commande DDL directe casserait immédiatement les instances v1 actives et tout rollback.',
            nextNodeId: 'q2_breaking_stage',
          },
        ],
      },
      q2_additive_kind: {
        question: 'Quel objet SQL ajoutez-vous et quel est l’impact des verrous (locks) sur la table ?',
        hint: 'Sur PostgreSQL, un CREATE INDEX standard pose un verrou SHARE qui bloque tous les INSERT/UPDATE/DELETE pendant la construction.',
        options: [
          {
            shortLabel: 'Nouvelle colonne NULL-able',
            label: 'Ajouter une colonne NULL-able (sans réécriture physique des lignes existantes)',
            detail: 'Opération de métadonnées quasi instantanée, invisible pour les SELECT explicites de v1.',
            leafId: 'leaf-sql-nullable-add',
          },
          {
            shortLabel: 'Index ou contrainte sur grosse table',
            label: 'Créer un index ou une contrainte CHECK / FOREIGN KEY sur une table sous fort trafic transactionnel',
            detail: 'Exige une construction non bloquante pour éviter de figer les commandes clients pendant plusieurs minutes.',
            leafId: 'leaf-sql-concurrent-index',
          },
        ],
      },
      q2_breaking_stage: {
        question: 'Où en êtes-vous dans la transition entre l’ancienne structure et la nouvelle ?',
        hint: 'Une migration cassante ne se fait jamais en 1 seul déploiement, mais en 3 à 4 étapes rétro-compatibles.',
        options: [
          {
            shortLabel: 'Démarrage de la transformation',
            label: 'La production v1 lit et écrit encore l’ancienne colonne aujourd’hui : je dois lancer la migration sans coupure',
            detail: 'Nécessite une phase transitoire où v1 et v2 cohabitent sans perte de données.',
            leafId: 'leaf-sql-expand-contract',
          },
          {
            shortLabel: 'Suppression de l’ancienne colonne (Contract)',
            label: 'La version v2 tourne déjà sur la nouvelle colonne et je veux nettoyer l’ancienne colonne obsolète',
            detail: 'Attention critique : DROP COLUMN est irréversible vis-à-vis d’un rollback applicatif.',
            nextNodeId: 'q3_rollback_window',
          },
        ],
      },
      q3_rollback_window: {
        question: 'La fenêtre de rollback vers l’ancienne version applicative est-elle définitivement fermée ?',
        hint: 'Si vous exécutez DROP COLUMN aujourd’hui et devez revenir au binaire précédent dans 20 minutes, le rollback échouera avec SQL OperationalError.',
        options: [
          {
            shortLabel: 'Oui : SLO stable & zéro lecture confirmé',
            label: 'Oui : v2 est stable depuis plusieurs jours, le dual-write vers l’ancienne colonne a été retiré et 0 requête ne la lit',
            detail: 'Vous pouvez exécuter la phase finale Contract en toute sécurité.',
            leafId: 'leaf-sql-deferred-drop',
          },
          {
            shortLabel: 'Non : même release / rollback requis',
            label: 'Non : nous venons tout juste de basculer v2 et devons garder un rollback Blue/Green < 1s opérationnel',
            detail: 'Conservez impérativement le Dual-Write pendant toute la fenêtre de sécurité avant de contracter.',
            leafId: 'leaf-sql-expand-contract',
          },
        ],
      },
    },
    leaves: {
      'leaf-sql-nullable-add': {
        title: 'Ajout Additif NULL-able avec lock_timeout — Phase Expand Instantanée',
        summary:
          'Ajoute la nouvelle colonne en tant que colonne optionnelle (NULL) protégée par un lock_timeout court : PostgreSQL/SQLite met à jour le catalogue en quelques millisecondes sans bloquer le trafic de v1.',
        codeLabel: 'SQL · Migration additive protégée contre les files d’attente de verrous',
        code: `-- Toujours borner l'attente d'acquisition du verrou DDL pour ne pas bloquer le pool applicatif
SET lock_timeout = '2s';
SET statement_timeout = '5s';

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS currency_code VARCHAR(3) NULL;

-- Règle côté code v1 : toujours lister les colonnes explicitement (SELECT id, total_cents FROM orders)
-- et ne jamais dépendre de SELECT * avec déballage positionnel !`,
        whyNotOthers:
          'Ajouter une colonne NOT NULL sans valeur par défaut constante (ou déclencher une réécriture complète de table sur un vieux moteur) bloque toutes les transactions entrantes et fait planter instantanément les INSERT émis par les Pods v1 encore actifs.',
        link: {
          dayId: 'day-05',
          tab: 'theory',
          anchorId: 'd5-ch4',
          label: 'Jour 5 · Chapitre 4 (Migrations SQL Sans Coupure)',
        },
      },
      'leaf-sql-expand-contract': {
        title: 'Protocole Expand -> Dual-Write & Backfill -> Cutover -> Contract',
        summary:
          'Décompose un changement cassant (ex: total_eur -> total_cents) en étapes 100 % rétro-compatibles : ajout de la nouvelle colonne, double écriture par v1.1, rattrapage par petits lots (Backfill), bascule de lecture v2.0 avec rollback < 1s préservé, puis nettoyage différé.',
        codeLabel: 'SQL + Python · Double écriture transitoire et Backfill idempotent par lots',
        code: `-- Release 1 (Expand) : ajouter la nouvelle colonne sans toucher à l'ancienne
ALTER TABLE orders ADD COLUMN total_cents INTEGER NULL;

# Release 2 (v1.1 Dual-Write + Backfill par lots de 1 000 lignes sans verrou long) :
# INSERT INTO orders (id, total_eur, total_cents) VALUES (?, ?, ?)
# Batch Backfill idempotent :
# UPDATE orders SET total_cents = CAST(ROUND(total_eur * 100) AS INTEGER)
# WHERE id IN (SELECT id FROM orders WHERE total_cents IS NULL LIMIT 1000);

# Release 3 (v2.0 Switch Read) : lit total_cents, continue d'écrire total_eur pendant 48h
# -> Si rollback Nginx < 1s vers v1.1 : 0 ligne nulle, 0 commande perdue !`,
        whyNotOthers:
          'Exécuter ALTER TABLE orders RENAME COLUMN total_eur TO total_cents pendant un déploiement provoque une pluie immédiate d’erreurs HTTP 500 sur tous les Pods Blue v1 encore en ligne et rend le rollback applicatif impossible sans restaurer une sauvegarde.',
        link: {
          dayId: 'addendum',
          tab: 'add-iac-sql',
          anchorId: 'add-sql-expand-contract',
          label: 'Addendum · Atelier Pratique SQL Expand & Contract',
        },
      },
      'leaf-sql-concurrent-index': {
        title: 'CREATE INDEX CONCURRENTLY & Contraintes NOT VALID — Zéro Verrou d’Écriture',
        summary:
          'Construit l’index en arrière-plan sans bloquer les INSERT/UPDATE/DELETE concurrents, et sépare l’application d’une contrainte sur les nouvelles lignes (NOT VALID) de la validation progressive de l’historique (VALIDATE CONSTRAINT).',
        codeLabel: 'PostgreSQL · Indexation concurrente et validation de contrainte non bloquante',
        code: `-- 1. Construire l'index sans verrouiller les écritures (hors bloc transactionnel BEGIN/COMMIT)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_customer_created
  ON orders (customer_id, created_at DESC);

-- 2. Imposer une contrainte immédiatement aux nouvelles lignes sans scanner toute la table sous verrou fort
ALTER TABLE orders
  ADD CONSTRAINT chk_orders_total_positive CHECK (total_cents >= 0) NOT VALID;

-- 3. Valider l'historique existant sous verrou léger SHARE UPDATE EXCLUSIVE
ALTER TABLE orders VALIDATE CONSTRAINT chk_orders_total_positive;`,
        whyNotOthers:
          'Un CREATE INDEX classique sur une table de 30 millions de lignes fige toutes les écritures pendant plusieurs minutes : le pool de connexions Tornado sature en quelques secondes et déclenche une panne globale.',
        link: {
          dayId: 'day-05',
          tab: 'theory',
          anchorId: 'd5-ch-traps',
          label: 'Jour 5 · Chapitre 6 (Pièges SQL & Production)',
        },
      },
      'leaf-sql-deferred-drop': {
        title: 'Destruction Différée (Phase Contract Isolée) — Nettoyage Après Fenêtre de Rollback',
        summary:
          'Une fois la version v2 validée en production au-delà de la fenêtre de rollback et toute référence code supprimée, une migration dédiée retire l’ancienne colonne sous lock_timeout strict.',
        codeLabel: 'SQL · Phase Contract sécurisée dans une release postérieure dédiée',
        code: `-- Prérequis vérifiés :
-- 1. Aucune instance v1 ni dual-write ne tourne plus dans aucun cluster
-- 2. Fenêtre de rollback v2 close (SLO nominal validé)
SET lock_timeout = '2s';

ALTER TABLE orders
  ALTER COLUMN total_cents SET NOT NULL;

ALTER TABLE orders
  DROP COLUMN IF EXISTS total_eur;`,
        whyNotOthers:
          'Coupler l’étape DROP COLUMN dans le même pipeline que le déploiement du code v2 détruit votre filet de sécurité : un rollback d’image Docker prend 1 seconde, mais récupérer une colonne supprimée en production prend des heures.',
        link: {
          dayId: 'addendum',
          tab: 'add-iac-sql',
          anchorId: 'add-sql-expand-contract',
          label: 'Addendum · Phase Contract & Fenêtre de Rollback',
        },
      },
    },
  },

  // ============================================================================
  // 6. AUTOMATION TOOLING: OPENTOFU vs ANSIBLE vs CI PIPELINE vs GITOPS ARGOCD
  // ============================================================================
  {
    id: 'tree-ci-vs-gitops',
    numberLabel: 'Arbre 6 / 6 · Jour 4, Jour 5 & Addendum IaC (Architecture d’Automatisation)',
    shortNavLabel: '6. OpenTofu / Ansible / CI / GitOps',
    title: 'Quel Outil d’Automatisation Choisir ? (OpenTofu vs Ansible vs CI Push vs GitOps Pull)',
    subtitle:
      'Attribuer à chaque outil sa responsabilité exacte sans détourner un serveur CI en script SSH fragile ni utiliser Ansible pour gérer un graphe d’état cloud.',
    startNodeId: 'q1',
    nodes: {
      q1: {
        question: 'Quelle couche de votre plateforme cherchez-vous à automatiser ?',
        hint: 'Séparez le provisionnement du socle (Infra/OS) du cycle de fabrication et de déploiement applicatif.',
        options: [
          {
            shortLabel: 'Socle Infrastructure & Serveurs Linux',
            label: 'Provisionner des ressources d’infrastructure (réseaux, VMs, volumes, bases) ou configurer des OS Ubuntu',
            detail: 'Couche socle sur laquelle reposeront ensuite les moteurs d’exécution.',
            nextNodeId: 'q2_infra_vs_os',
          },
          {
            shortLabel: 'Build Applicatif & Déploiement Cluster',
            label: 'Valider/construire un artefact logiciel à chaque commit ou synchroniser l’état de déploiement en production',
            detail: 'Couche CI (intégration, sécurité, packaging OCI) et CD (livraison, anti-drift).',
            nextNodeId: 'q2_ci_vs_cd',
          },
        ],
      },
      q2_infra_vs_os: {
        question: 'S’agit-il du cycle de vie déclaratif d’objets d’infrastructure (avec état .tfstate) ou de la configuration interne d’hôtes Linux ?',
        hint: 'OpenTofu/Terraform excelle à calculer le graphe de création/destruction via API ; Ansible excelle à converger les fichiers et services dans un OS.',
        options: [
          {
            shortLabel: 'Cycle de vie Infra & Graphe d’état (.tfstate)',
            label: 'Créer, modifier ou détruire des réseaux, VMs, DNS, buckets, clusters ou conteneurs socles avec calcul de plan avant exécution',
            detail: 'Nécessite le suivi d’un fichier d’état pour savoir quelles ressources supprimer lorsqu’elles sortent du code.',
            leafId: 'leaf-tool-opentofu',
          },
          {
            shortLabel: 'Configuration OS & Middlewares (SSH sans agent)',
            label: 'Durcir Ubuntu (sysctl, ufw, SSH), installer des paquets, générer /etc/nginx et piloter systemd sur 10 à 100 serveurs',
            detail: 'Exécution idempotente sans agent installé sur les cibles.',
            leafId: 'leaf-tool-ansible',
          },
        ],
      },
      q2_ci_vs_cd: {
        question: 'La tâche est-elle un job événementiel déclenché par un commit, ou le maintien continu de l’état réel en production ?',
        hint: 'Un job CI s’exécute une fois puis s’arrête ; un contrôleur GitOps surveille la production 24h/24.',
        options: [
          {
            shortLabel: 'Validation, Tests, Scan CVE & Build OCI',
            label: 'Exécuter lint AST, pytest, SAST/SCA, construire l’image Docker une seule fois, générer le SBOM et signer avec Cosign',
            detail: 'Usine de vérification et de production d’artefacts immuables (@sha256).',
            leafId: 'leaf-tool-ci-pipeline',
          },
          {
            shortLabel: 'Déploiement & Réconciliation en Production',
            label: 'Promouvoir un digest vérifié en production et empêcher toute dérive manuelle (Configuration Drift)',
            detail: 'Le mécanisme optimal dépend de la présence d’un orchestrateur Kubernetes ou de serveurs Linux directs.',
            nextNodeId: 'q3_runtime_platform',
          },
        ],
      },
      q3_runtime_platform: {
        question: 'Sur quelle plateforme d’exécution tourne votre production ?',
        hint: 'Évitez de donner des identifiants cluster-admin Kubernetes permanents à votre serveur CI externe.',
        options: [
          {
            shortLabel: 'Cluster Kubernetes (Cloud ou On-Premise)',
            label: 'Cluster Kubernetes : je veux une boucle de réconciliation continue qui tire (Pull) l’état déclaré dans Git',
            detail: 'Auto-guérison si quelqu’un modifie un Deployment à la main avec kubectl edit.',
            leafId: 'leaf-tool-gitops-argocd',
          },
          {
            shortLabel: 'Flotte de VMs / Serveurs Linux On-Premise',
            label: 'Serveurs Ubuntu bare-metal ou VMs sans Kubernetes (systemd / Docker + Nginx Blue/Green)',
            detail: 'Orchestration déclarative par lots (serial) avec vérification de santé HTTP intégrée.',
            leafId: 'leaf-tool-ansible',
          },
        ],
      },
    },
    leaves: {
      'leaf-tool-opentofu': {
        title: 'OpenTofu / Terraform (IaC à État) — Provisionner et Auditer le Socle Infrastructure',
        summary:
          'Modélise la topologie complète en HCL, calcule un plan différentiel déterministe (tofu plan -out=tfplan) revu en Pull Request et réconcilie l’infrastructure réelle par rapport au fichier d’état distant verrouillé.',
        codeLabel: 'Bash + HCL · Cycle sécurisé OpenTofu avec plan signé avant application',
        code: `# 1. Vérifier le formatage, initialiser les providers verrouillés et valider le graphe HCL
tofu fmt -check
tofu init -input=false
tofu validate

# 2. Générer un artefact de plan exact (revu avant toute mutation d'infrastructure)
tofu plan -out=tfplan

# 3. Appliquer strictement ce plan approuvé (et ne JAMAIS commiter terraform.tfstate dans Git !)
tofu apply tfplan`,
        whyNotOthers:
          'Écrire des scripts Ansible ou Bash impératifs pour créer des réseaux/VMs échoue dès qu’on supprime une ressource du fichier : sans fichier d’état (.tfstate), l’outil ignore que l’ancienne ressource existe encore et laisse des ressources orphelines coûteuses ou exposées.',
        link: {
          dayId: 'addendum',
          tab: 'add-iac-sql',
          anchorId: 'add-iac-tofu',
          label: 'Addendum · Atelier OpenTofu (IaC) & Gestion du .tfstate',
        },
      },
      'leaf-tool-ansible': {
        title: 'Ansible (CaC Idempotent) — Configurer et Orchestrer une Flotte de Serveurs Linux',
        summary:
          'Converge l’état interne des systèmes Ubuntu (fichiers, permissions, services systemd, bascule Nginx Blue/Green) via SSH sans agent : exécuté 1 fois ou 50 fois, un Playbook bien écrit produit zéro changement parasite (changed=0).',
        codeLabel: 'Ansible YAML · Rôle idempotent avec validation syntaxique avant reload Nginx',
        code: `- name: Déployer la configuration upstream Nginx de façon atomique et idempotente
  hosts: reverse_proxies
  become: true
  serial: 1
  tasks:
    - name: Valider et installer la configuration Nginx
      ansible.builtin.template:
        src: pulse-upstream.conf.j2
        dest: /etc/nginx/conf.d/pulse-upstream.conf
        owner: root
        group: root
        mode: "0644"
        validate: "/usr/sbin/nginx -t -c %s"
      notify: Reload Nginx

  handlers:
    - name: Reload Nginx
      ansible.builtin.systemd:
        name: nginx
        state: reloaded`,
        whyNotOthers:
          'Utiliser OpenTofu/Terraform avec des provisioners remote-exec pour éditer /etc/nginx ou lancer des boucles for ssh en Bash non idempotentes crée des serveurs « flocons de neige » impossibles à auditer à blanc (--check --diff).',
        link: {
          dayId: 'day-05',
          tab: 'theory',
          anchorId: 'd5-ch6',
          label: 'Jour 5 · Chapitre 7 (Passage à l’Échelle avec Ansible)',
        },
      },
      'leaf-tool-ci-pipeline': {
        title: 'Pipeline CI Déclaratif (Jenkinsfile / GitLab / GitHub) — Usine d’Artefacts Immuables',
        summary:
          'Exécute à chaque commit les portails de qualité et de sécurité (AST, tests + couverture de branches, SAST/SCA, scan CVE Trivy), produit un seul digest OCI @sha256 signé avec Cosign, puis met à jour le dépôt GitOps par Pull Request.',
        codeLabel: 'Jenkinsfile Déclaratif · Portail CI strict avec timeout et nettoyage garanti',
        code: `pipeline {
  agent { label 'linux-isolated' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    timestamps()
    disableConcurrentBuilds()
  }
  stages {
    stage('Quality & Shift-Left Security') {
      steps {
        sh '''
          set -euo pipefail
          ruff check src tests
          pytest --cov=src --cov-branch --cov-fail-under=85
          bandit -q -r src
        '''
      }
    }
    stage('Immutable OCI Build & CVE Scan') {
      steps {
        sh '''
          set -euo pipefail
          docker build -t registry.local:5000/pulse-order:\${GIT_COMMIT} .
          trivy image --offline-scan --exit-code 1 --severity HIGH,CRITICAL registry.local:5000/pulse-order:\${GIT_COMMIT}
        '''
      }
    }
  }
  post {
    always { cleanWs() }
  }
}`,
        whyNotOthers:
          'Recompiler une nouvelle image Docker dans l’étape de déploiement Production viole le principe « Build Once, Deploy Anywhere » : ce que vous déployez en prod n’est plus binaire-pour-binaire ce que vos tests ont certifié en staging.',
        link: {
          dayId: 'day-04',
          tab: 'theory',
          anchorId: 'd4-ch2',
          label: 'Jour 4 · Chapitre 2 (Jenkinsfile & Agents Isolés)',
        },
      },
      'leaf-tool-gitops-argocd': {
        title: 'GitOps en Mode Pull (ArgoCD) — Réconciliation Continue & Auto-Guérison Kubernetes',
        summary:
          'L’agent ArgoCD vit à l’intérieur du cluster, observe le dépôt Git des manifestes déclaratifs, applique automatiquement les promotions de digests @sha256 et écrase toute dérive manuelle non autorisée (selfHeal: true).',
        codeLabel: 'ArgoCD YAML · Application GitOps auto-réconciliée anti-drift',
        code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: pulse-order-prod
  namespace: argocd
spec:
  project: production
  source:
    repoURL: http://gitea.internal.lan:3000/org/pulse-order-gitops.git
    targetRevision: main
    path: overlays/production
  destination:
    server: https://kubernetes.default.svc
    namespace: pulse-prod
  syncPolicy:
    automated:
      prune: true
      selfHeal: true`,
        whyNotOthers:
          'En modèle CI Push (kubectl apply lancé depuis Jenkins/GitHub Actions), vous devez stocker un kubeconfig privilégié hors du cluster, et si un opérateur modifie un Deployment à la main à 2h du matin, le pipeline CI endormi ne détecte jamais ce Configuration Drift.',
        link: {
          dayId: 'day-04',
          tab: 'theory',
          anchorId: 'd4-ch7-gitops-promotion',
          label: 'Jour 4 · Chapitre 9 (CI Push vs GitOps Pull & Promotion)',
        },
      },
    },
  },
];

const TREE_MAP = Object.fromEntries(DECISION_TREES_FR.map((t) => [t.id, t]));
const VALID_TREE_IDS = new Set(DECISION_TREES_FR.map((t) => t.id));
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function sanitizeSavedPaths(raw) {
  const clean = {};
  for (const tree of DECISION_TREES_FR) {
    clean[tree.id] = [];
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return clean;
  }

  for (const tree of DECISION_TREES_FR) {
    const savedSteps = raw[tree.id];
    if (!Array.isArray(savedSteps)) continue;

    const validHistory = [];
    let cursorNodeId = tree.startNodeId;

    for (const step of savedSteps) {
      if (!cursorNodeId || !step || typeof step !== 'object') break;
      const node = tree.nodes[cursorNodeId];
      if (!node) break;
      const idx = step.optionIdx;
      if (!Number.isInteger(idx) || idx < 0 || idx >= node.options.length) break;

      const opt = node.options[idx];
      validHistory.push({ nodeId: cursorNodeId, optionIdx: idx });

      if (opt.leafId) {
        cursorNodeId = null;
        break;
      }
      if (opt.nextNodeId && tree.nodes[opt.nextNodeId]) {
        cursorNodeId = opt.nextNodeId;
      } else {
        break;
      }
    }

    clean[tree.id] = validHistory;
  }

  return clean;
}

function resolveTreeCursor(tree, history) {
  let currentNodeId = tree.startNodeId;
  let activeLeafId = null;
  const breadcrumbs = [];

  for (let i = 0; i < history.length; i++) {
    const step = history[i];
    const node = tree.nodes[step.nodeId];
    if (!node) break;
    const option = node.options[step.optionIdx];
    if (!option) break;

    breadcrumbs.push({
      stepIndex: i,
      nodeId: step.nodeId,
      shortLabel: option.shortLabel,
    });

    if (option.leafId && tree.leaves[option.leafId]) {
      activeLeafId = option.leafId;
      currentNodeId = null;
      break;
    }
    if (option.nextNodeId && tree.nodes[option.nextNodeId]) {
      currentNodeId = option.nextNodeId;
    } else {
      break;
    }
  }

  return {
    currentNode: currentNodeId ? tree.nodes[currentNodeId] : null,
    currentNodeId,
    activeLeaf: activeLeafId ? tree.leaves[activeLeafId] : null,
    activeLeafId,
    breadcrumbs,
  };
}

function LeafVerdictCard({ leaf, leafKey, onNavigate, referenceIndex }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(leaf.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div
      data-leaf-id={leafKey}
      className="border border-[var(--border-default)] rounded-md bg-[var(--bg-canvas)] overflow-hidden"
    >
      {/* Verdict Header */}
      <div className="px-5 py-4 bg-[var(--success-subtle)] border-b border-[var(--border-default)] space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-mono text-xs font-semibold text-[var(--success-fg)] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              {typeof referenceIndex === 'number'
                ? `Verdict d’Ingénieur · Feuille ${referenceIndex + 1}`
                : 'Verdict d’Ingénieur Recommandé'}
            </span>
          </div>
          <span className="font-mono text-xs text-[var(--text-secondary)]">
            {leaf.link.label}
          </span>
        </div>
        <h4 className="text-lg font-bold text-[var(--text-primary)]">{leaf.title}</h4>
      </div>

      {/* Verdict Body */}
      <div className="p-5 space-y-5 text-[15px]">
        <p className="text-[var(--text-primary)] leading-relaxed">{leaf.summary}</p>

        {/* Runnable Snippet with CodePre + 1-click Copy */}
        <div className="border border-[var(--border-default)] rounded-md overflow-hidden bg-[var(--log-bg)]">
          <div className="px-3.5 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-[var(--accent-fg)] shrink-0" />
              <span>{leaf.codeLabel}</span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="btn text-xs py-1 px-2.5"
              title="Copier l’extrait prêt à l’emploi"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[var(--success-fg)]" />
                  <span className="text-[var(--success-fg)] font-semibold">Copié</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copier</span>
                </>
              )}
            </button>
          </div>
          <CodePre
            code={leaf.code}
            className="p-4 text-[13.5px] leading-relaxed font-mono text-[var(--log-fg)] overflow-x-auto m-0"
          />
        </div>

        {/* Why Not Other Options? (Trap Avoided) */}
        <div className="p-4 bg-[var(--bg-surface)] border-l-3 border-l-[var(--warn-fg)] border border-[var(--border-default)] rounded-r-md space-y-1.5">
          <div className="flex items-center gap-2 font-semibold text-sm text-[var(--text-primary)]">
            <AlertTriangle className="w-4 h-4 text-[var(--warn-fg)] shrink-0" />
            <span>Pourquoi pas les autres options ?</span>
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {leaf.whyNotOthers}
          </p>
        </div>

        {/* Deep-link to full curriculum chapter */}
        {onNavigate && (
          <div className="pt-1 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-muted)]">
            <span className="text-xs font-mono text-[var(--text-muted)]">
              Référence cours : {leaf.link.label}
            </span>
            <button
              type="button"
              onClick={() =>
                onNavigate(
                  leaf.link.dayId,
                  leaf.link.tab,
                  leaf.link.subTab,
                  leaf.link.anchorId
                )
              }
              className="btn text-xs font-semibold"
            >
              <span>Approfondir dans le cours</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function DecisionTreesView({ onNavigate }) {
  const [pathsByTree, setPathsByTree] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DECISION_TREES_STORAGE_KEY) || 'null');
      return sanitizeSavedPaths(saved);
    } catch {
      return sanitizeSavedPaths(null);
    }
  });

  const [expandedTrees, setExpandedTrees] = useState(() =>
    Object.fromEntries(DECISION_TREES_FR.map((t) => [t.id, true]))
  );

  const [showAllLeavesByTree, setShowAllLeavesByTree] = useState(() =>
    Object.fromEntries(DECISION_TREES_FR.map((t) => [t.id, false]))
  );

  const [activeTreeId, setActiveTreeId] = useState(DECISION_TREES_FR[0].id);

  useEffect(() => {
    try {
      localStorage.setItem(DECISION_TREES_STORAGE_KEY, JSON.stringify(pathsByTree));
    } catch {
      // ignore storage quota errors
    }
  }, [pathsByTree]);

  // Auto-select & expand target decision tree when navigated via Ctrl+K or deep anchor
  useEffect(() => {
    const onOpenChapter = (e) => {
      const targetId = e.detail?.id;
      if (targetId && VALID_TREE_IDS.has(targetId)) {
        setActiveTreeId(targetId);
        setExpandedTrees((prev) => (prev[targetId] ? prev : { ...prev, [targetId]: true }));
      }
    };
    window.addEventListener('bootcamp:open-chapter', onOpenChapter);
    return () => window.removeEventListener('bootcamp:open-chapter', onOpenChapter);
  }, []);

  const handleChooseOption = useCallback((treeId, nodeId, optionIdx) => {
    setActiveTreeId(treeId);
    setPathsByTree((prev) => {
      const tree = TREE_MAP[treeId];
      if (!tree) return prev;
      const nextSteps = [...(prev[treeId] || []), { nodeId, optionIdx }];
      return { ...prev, [treeId]: nextSteps };
    });
  }, []);

  const handleStepBack = useCallback((treeId) => {
    setActiveTreeId(treeId);
    setShowAllLeavesByTree((prev) => ({ ...prev, [treeId]: false }));
    setPathsByTree((prev) => {
      const current = prev[treeId] || [];
      if (current.length === 0) return prev;
      return { ...prev, [treeId]: current.slice(0, -1) };
    });
  }, []);

  const handleJumpBreadcrumb = useCallback((treeId, stepCountToKeep) => {
    setActiveTreeId(treeId);
    setShowAllLeavesByTree((prev) => ({ ...prev, [treeId]: false }));
    setPathsByTree((prev) => {
      const current = prev[treeId] || [];
      return { ...prev, [treeId]: current.slice(0, stepCountToKeep) };
    });
  }, []);

  const handleResetTree = useCallback((treeId) => {
    setActiveTreeId(treeId);
    setShowAllLeavesByTree((prev) => ({ ...prev, [treeId]: false }));
    setPathsByTree((prev) => ({ ...prev, [treeId]: [] }));
  }, []);

  const handleResetAllTrees = useCallback(() => {
    setPathsByTree(sanitizeSavedPaths(null));
    setShowAllLeavesByTree(Object.fromEntries(DECISION_TREES_FR.map((t) => [t.id, false])));
    setExpandedTrees(Object.fromEntries(DECISION_TREES_FR.map((t) => [t.id, true])));
  }, []);

  const handleQuickJump = (treeId) => {
    setActiveTreeId(treeId);
    setExpandedTrees((prev) => ({ ...prev, [treeId]: true }));
    requestAnimationFrame(() => {
      document.getElementById(treeId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const totalLeavesCount = DECISION_TREES_FR.reduce(
    (sum, t) => sum + Object.keys(t.leaves).length,
    0
  );

  return (
    <div className="p-6 sm:p-10 overflow-y-auto text-[17px] leading-[1.75]">
      <div className="w-full space-y-10">
        {/* HUB HEADER & OVERVIEW MERMAID */}
        <section id="decision-trees-hub" className="space-y-6 scroll-mt-6">
          <div className="p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="font-mono text-xs text-[var(--accent-fg)] font-semibold flex items-center gap-1.5">
                  <GitFork className="w-4 h-4" />
                  <span>
                    Diagnostic d’Architecture Interactif · 6 Arbres de Décision ({totalLeavesCount}{' '}
                    Verdicts d’Ingénieur)
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  Arbres de Décision DevOps &amp; SRE : Choisir le Bon Pattern en Situation Réelle
                </h2>
                <p className="text-[15.5px] text-[var(--text-secondary)] leading-relaxed max-w-5xl">
                  En production, une mauvaise commande Git, une sonde Kubernetes mal câblée ou une
                  migration SQL directe suffisent à transformer un correctif mineur en panne
                  majeure. Répondez aux questions diagnostiques de chaque arbre (2 à 4 étapes) pour
                  obtenir le <strong>Verdict d’Ingénieur</strong> adapté, son extrait prêt à
                  l’emploi et le piège exact évité.
                </p>
              </div>

              <button
                type="button"
                onClick={handleResetAllTrees}
                className="btn text-xs"
                title="Remettre les 6 arbres de décision à la première question"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Réinitialiser les 6 arbres</span>
              </button>
            </div>

            {/* Quick-Jump Bar to the 6 Trees */}
            <div className="pt-2 border-t border-[var(--border-muted)] flex flex-wrap items-center gap-1.5">
              {DECISION_TREES_FR.map((tree) => {
                const isSelected = activeTreeId === tree.id;
                const history = pathsByTree[tree.id] || [];
                const { activeLeaf } = resolveTreeCursor(tree, history);
                return (
                  <button
                    key={tree.id}
                    type="button"
                    onClick={() => handleQuickJump(tree.id)}
                    className={`btn text-xs ${
                      isSelected
                        ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {activeLeaf ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success-fg)]" />
                    ) : null}
                    <span>{tree.shortNavLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <MermaidDiagram
            chart={DECISION_OVERVIEW_MERMAID}
            caption={DECISION_OVERVIEW_CAPTION}
          />
        </section>

        {/* THE 6 INTERACTIVE DECISION TREES */}
        <div className="space-y-8">
          {DECISION_TREES_FR.map((tree) => {
            const history = pathsByTree[tree.id] || [];
            const isExpanded = expandedTrees[tree.id] !== false;
            const showAllLeaves = Boolean(showAllLeavesByTree[tree.id]);
            const isFocused = activeTreeId === tree.id;
            const leafEntries = Object.entries(tree.leaves);
            const { currentNode, currentNodeId, activeLeaf, activeLeafId, breadcrumbs } =
              resolveTreeCursor(tree, history);

            return (
              <section
                key={tree.id}
                id={tree.id}
                className={`border rounded-md bg-[var(--bg-canvas)] overflow-hidden scroll-mt-6 ${
                  isFocused
                    ? 'border-[var(--accent-fg)]'
                    : 'border-[var(--border-default)]'
                }`}
              >
                {/* Tree Top Header & Action Controls */}
                <div className="px-5 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-default)] space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1 max-w-3xl">
                      <div className="font-mono text-xs text-[var(--accent-fg)] font-semibold">
                        {tree.numberLabel} · {leafEntries.length} feuilles de verdict
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTreeId(tree.id);
                          setExpandedTrees((prev) => ({
                            ...prev,
                            [tree.id]: !isExpanded,
                          }));
                        }}
                        className="text-left flex items-center gap-2 text-lg sm:text-xl font-bold text-[var(--text-primary)] hover:text-[var(--accent-fg)] cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 shrink-0 text-[var(--text-secondary)]" />
                        ) : (
                          <ChevronRight className="w-4 h-4 shrink-0 text-[var(--text-secondary)]" />
                        )}
                        <span>{tree.title}</span>
                      </button>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {tree.subtitle}
                      </p>
                    </div>

                    {/* Controls: Étape précédente | Recommencer l’arbre | Voir toutes les feuilles de cet arbre */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={history.length === 0 || showAllLeaves}
                        onClick={() => handleStepBack(tree.id)}
                        className="btn text-xs"
                        title="Revenir à la question précédente"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Étape précédente</span>
                      </button>

                      <button
                        type="button"
                        disabled={history.length === 0 && !showAllLeaves}
                        onClick={() => handleResetTree(tree.id)}
                        className="btn text-xs"
                        title="Repartir de la première question diagnostique"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Recommencer l’arbre</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTreeId(tree.id);
                          setExpandedTrees((prev) => ({ ...prev, [tree.id]: true }));
                          setShowAllLeavesByTree((prev) => ({
                            ...prev,
                            [tree.id]: !showAllLeaves,
                          }));
                        }}
                        aria-pressed={showAllLeaves}
                        className={`btn text-xs ${
                          showAllLeaves
                            ? 'bg-[var(--bg-active)] font-semibold border-[var(--accent-fg)] text-[var(--text-primary)]'
                            : ''
                        }`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Voir toutes les feuilles de cet arbre</span>
                      </button>
                    </div>
                  </div>

                  {/* Clickable Breadcrumb History Bar */}
                  {isExpanded && !showAllLeaves && (
                    <nav
                      aria-label={`Parcours de décision : ${tree.title}`}
                      className="pt-2.5 border-t border-[var(--border-muted)] flex flex-wrap items-center gap-1.5 text-xs font-mono"
                    >
                      <button
                        type="button"
                        onClick={() => handleJumpBreadcrumb(tree.id, 0)}
                        className={`px-2 py-0.5 rounded border cursor-pointer ${
                          history.length === 0
                            ? 'border-[var(--accent-fg)] bg-[var(--bg-canvas)] text-[var(--accent-fg)] font-semibold'
                            : 'border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        Départ (Q1)
                      </button>

                      {breadcrumbs.map((crumb, idx) => {
                        const isLastCrumb = idx === breadcrumbs.length - 1;
                        if (isLastCrumb && activeLeaf) {
                          return (
                            <React.Fragment key={`${crumb.nodeId}-${idx}`}>
                              <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                              <span className="px-2 py-0.5 rounded border border-[var(--success-fg)] bg-[var(--success-subtle)] text-[var(--success-fg)] font-semibold inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>
                                  Verdict ({history.length} étapes) : {crumb.shortLabel}
                                </span>
                              </span>
                            </React.Fragment>
                          );
                        }

                        if (isLastCrumb && currentNode) {
                          return (
                            <React.Fragment key={`${crumb.nodeId}-${idx}`}>
                              <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                              <span className="px-2 py-0.5 rounded border border-[var(--accent-fg)] bg-[var(--bg-canvas)] text-[var(--accent-fg)] font-semibold">
                                {idx + 1}. {crumb.shortLabel} (Q{idx + 2})
                              </span>
                            </React.Fragment>
                          );
                        }

                        return (
                          <React.Fragment key={`${crumb.nodeId}-${idx}`}>
                            <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                            <button
                              type="button"
                              onClick={() => handleJumpBreadcrumb(tree.id, idx + 1)}
                              title={`Revenir à la Question ${idx + 2} (${crumb.shortLabel})`}
                              className="px-2 py-0.5 rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-fg)] cursor-pointer"
                            >
                              {idx + 1}. {crumb.shortLabel} (Q{idx + 2})
                            </button>
                          </React.Fragment>
                        );
                      })}
                    </nav>
                  )}
                </div>

                {/* Main Interactive Body */}
                {isExpanded && (
                  <div className="p-5 sm:p-6">
                    {showAllLeaves ? (
                      <div className="space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-muted)]">
                          <div className="text-sm font-semibold text-[var(--text-primary)]">
                            Catalogue complet des {leafEntries.length} Verdicts d’Ingénieur de cet
                            arbre
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setShowAllLeavesByTree((prev) => ({
                                ...prev,
                                [tree.id]: false,
                              }))
                            }
                            className="btn text-xs"
                          >
                            <span>Retour au diagnostic pas-à-pas</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-5">
                          {leafEntries.map(([leafKey, leafObj], idx) => (
                            <LeafVerdictCard
                              key={leafKey}
                              leaf={leafObj}
                              leafKey={leafKey}
                              referenceIndex={idx}
                              onNavigate={onNavigate}
                            />
                          ))}
                        </div>
                      </div>
                    ) : activeLeaf ? (
                      <LeafVerdictCard
                        leaf={activeLeaf}
                        leafKey={activeLeafId}
                        onNavigate={onNavigate}
                      />
                    ) : currentNode ? (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <div className="font-mono text-xs font-semibold text-[var(--accent-fg)]">
                            Étape diagnostique {history.length + 1}
                          </div>
                          <h4 className="text-lg font-bold text-[var(--text-primary)]">
                            {currentNode.question}
                          </h4>
                          {currentNode.hint && (
                            <p className="text-sm text-[var(--text-secondary)]">
                              {currentNode.hint}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                          {currentNode.options.map((opt, optIdx) => (
                            <button
                              key={`${currentNodeId}-${optIdx}`}
                              type="button"
                              onClick={() =>
                                handleChooseOption(tree.id, currentNodeId, optIdx)
                              }
                              className="w-full text-left p-4 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] hover:border-[var(--accent-fg)] transition-colors cursor-pointer flex items-start justify-between gap-4"
                            >
                              <div className="flex items-start gap-3">
                                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] shrink-0 mt-0.5">
                                  {OPTION_LETTERS[optIdx] || optIdx + 1}
                                </span>
                                <div className="space-y-1">
                                  <div className="font-semibold text-[15.5px] text-[var(--text-primary)] leading-snug">
                                    {opt.label}
                                  </div>
                                  {opt.detail && (
                                    <div className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                      {opt.detail}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <ArrowRight className="w-4 h-4 text-[var(--accent-fg)] shrink-0 mt-1" />
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
