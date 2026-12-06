# Cours Complet Jour 4 : Orchestration de Pipelines en Code (YAML — GitHub Actions & GitLab CI)

Bienvenue dans la quatrième journée du Bootcamp DevOps & CI/CD. Aujourd'hui, nous relions Git (Jour 1), les tests CI (Jour 2) et le build Docker sécurisé (Jour 3) dans une chaîne de montage entièrement automatisée écrite en **YAML**.

---

## 1. De l'artisanat à la chaîne de montage : « Pipeline as Code »
Un **Pipeline CI/CD** est le chef d'orchestre automatique qui exécute vos contrôles dès qu'un commit arrive dans Git. La recette est rangée directement dans le dépôt sous forme de fichier YAML (`.github/workflows/ci-pipeline.yml` ou `.gitlab-ci.yml`).

## 2. Comprendre la syntaxe YAML en 3 minutes
- **Indentation stricte par 2 espaces** (les tabulations sont interdites et font échouer le parseur).
- **Paires `clé: valeur`** (`node-version: '22'`).
- **Listes avec tiret `- `** (chaque étape sous `steps:`).
- **Commandes multi-lignes avec `|`** pour exécuter plusieurs commandes bash d'affilée.
- **Commentaires avec `#`**.

## 3. Runners Cloud vs Runners Auto-Hébergés (VM Ubuntu)
Un **Runner** est la machine Linux qui exécute réellement les commandes du pipeline :
- **Runner Cloud (`runs-on: ubuntu-latest`)** : Machine virtuelle vierge fournie par GitHub/GitLab, détruite dès la fin du job.
- **Runner Auto-Hébergé (*Self-Hosted Runner*)** : Un agent léger installé sur votre propre serveur/VM Ubuntu (par exemple sur VMware Workstation). Il contacte GitHub/GitLab en **HTTPS sortant** pour récupérer les tâches — aucun port entrant à ouvrir sur le pare-feu !

## 4. Parallélisme, Matrices (`matrix`) & Conditions (`if:` / `rules:`)
- **Jobs en parallèle** : Lancer le Linter et l'Audit Sécurité en même temps divise le temps d'attente par deux.
- **Matrice (`strategy.matrix`)** : Exécuter automatiquement les tests sur plusieurs versions (`node: [20, 22]`) sans dupliquer le fichier YAML.
- **Conditions (`if:`)** : Exécuter les tests sur les Pull Requests, mais n'autoriser le déploiement **que** sur la branche `main` ou un tag `v*`.

## 5. GitHub Actions vs GitLab CI vs Jenkins & Sécurité
Les concepts sont 100 % transférables d'un outil à l'autre. En sécurité CI : épinglez toujours vos actions (`@v4` ou SHA), appliquez le moindre privilège (`permissions: contents: read`) et n'imprimez jamais un secret dans les logs.
