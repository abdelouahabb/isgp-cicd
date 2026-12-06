# Cours Complet Jour 4 : Orchestration de Pipelines en Code (YAML)

Bienvenue dans la quatrième journée du Bootcamp DevOps & CI/CD. Nous savons désormais gérer nos versions avec **Git** (Jour 1), vérifier le code automatiquement en **CI** (Jour 2), et fabriquer des **Conteneurs Docker / Artefacts sécurisés** (Jour 3). Aujourd'hui, nous voyons comment un **Pipeline CI/CD** orchestre toutes ces étapes automatiquement dans un fichier **YAML**.

---

## 1. De l'artisanat à l'usine automatisée : « Pipeline as Code »
Si un développeur doit se rappeler de lancer manuellement le linter, les tests unitaires, les tests d'intégration, l'audit Docker puis le build à chaque modification, un jour de stress il en oubliera une étape.

Un **Pipeline CI/CD** est la chaîne de montage automatisée qui enchaîne ces vérifications à chaque événement Git (`push`, `pull_request`, `tag`). La recette de cette chaîne est écrite dans un fichier texte au format **YAML** versionné directement dans le dépôt Git (`.github/workflows/ci-pipeline.yml` sur GitHub Actions ou `.gitlab-ci.yml` sur GitLab CI) : c'est le principe **Pipeline as Code**.

## 2. Anatomie d'un Pipeline YAML
Un pipeline repose sur 5 briques universelles :
1. **Déclencheurs (`on:` / `rules:`)** : Quel événement Git démarre le pipeline (`push` sur `main`, ouverture de Pull Request, création d'un tag `v*`).
2. **Runners (`runs-on: ubuntu-latest`)** : La machine virtuelle ou le conteneur Linux vierge qui exécute les commandes.
3. **Jobs & Dépendances (`needs:`)** : Les étapes de la chaîne organisées en graphe dirigé (DAG). Un job aval attend que ses dépendances soient 100 % vertes (*Fail-Fast*).
4. **Artefacts & Cache** : Transmettre un fichier construit (`.tar.gz`, rapport de tests) d'un job au suivant, et accélérer les builds en mettant `node_modules` en cache.
5. **Secrets chiffrés (`${{ secrets.NOM }}`)** : Injecter des clés ou mots de passe en mémoire uniquement au moment d'exécution, sans jamais les écrire en clair dans le fichier YAML.

## 3. GitHub Actions vs GitLab CI vs Jenkins
Les noms des mots-clés varient légèrement selon l'outil utilisé en entreprise, mais **l'architecture mentale est identique partout** :
- **GitHub Actions** : Fichiers dans `.github/workflows/*.yml`, écosystème immense d'actions prêtes à l'emploi (`actions/checkout@v4`).
- **GitLab CI/CD** : Fichier unique `.gitlab-ci.yml` à la racine, très intégré avec son propre Registry Docker et ses environnements.
- **Jenkins** : Serveur auto-hébergé historique piloté par un `Jenkinsfile` (Groovy), encore très présent dans les grandes banques et industries.

## 4. Sécurité d'un Pipeline CI/CD
- **Épingler les versions des actions externes** (`actions/checkout@v4` ou un hash de commit exact, jamais `@main`).
- **Principe du moindre privilège** (`permissions: contents: read`).
- **Ne jamais afficher un secret dans les logs** (`echo $SECRET` est à bannir).
