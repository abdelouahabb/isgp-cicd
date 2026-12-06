# Cours Complet Jour 1 : Comprendre et Maîtriser Git (Explications Simples)

Bienvenue dans la première journée du Bootcamp DevOps & CI/CD. Aucun prérequis n'est nécessaire : ce guide explique chaque concept avec des mots simples avant de passer à la pratique sur un vrai dépôt Git.

---

## Chapitre 1 : C'est quoi Git, concrètement ?

Imaginez que vous écriviez un mémoire ou du code à plusieurs sans outil spécialisé. Très vite, votre dossier ressemble à ceci :
- `projet_v1.zip`
- `projet_v2_modifs_paul.zip`
- `projet_FINAL.zip`
- `projet_VRAIMENT_FINAL_corrige_mardi.zip`

Et un matin, catastrophe : deux personnes ont modifié le même fichier en même temps, l'une écrase le travail de l'autre, l'application ne démarre plus, et personne ne sait quelle ligne a changé.

**Git résout définitivement ce problème.**
Git est un **système de gestion de versions distribué** (créé par Linus Torvalds en 2005). Voyez-le comme une **machine à remonter le temps intelligente** couplée à un système de sauvegarde de jeu vidéo :
1. À chaque étape importante, vous prenez une **photo complète et datée** de votre projet (appelée un **commit**).
2. Chaque photo reçoit une empreinte numérique unique (un code court comme `a4f92c1`, appelé **hash SHA**) impossible à falsifier.
3. Chaque membre de l'équipe possède **l'intégralité de l'historique** sur son propre ordinateur : vous pouvez travailler dans le train sans connexion Internet, créer des pistes d'expérimentation isolées, et revenir en arrière en une seconde.

### Ne confondez pas Git et GitHub / GitLab !
- **Git** est le logiciel gratuit installé sur votre ordinateur (utilisé via la commande `git`). Il fonctionne localement, même sans Internet.
- **GitHub**, **GitLab** ou **Bitbucket** sont des **sites web (serveurs distants)** qui hébergent vos dépôts Git sur Internet pour permettre à une équipe de synchroniser son travail et lancer des robots de tests automatiques (la fameuse chaîne **CI/CD**).
> En résumé : *Git est à GitHub ce que la photo numérique est à Instagram.*

---

## Chapitre 2 : Les 4 Zones de Git (Le schéma qui éclaire tout)

90 % des confusions des débutants disparaissent dès qu'on visualise les **4 endroits** où vivent vos fichiers. Imaginez que vous prépariez des **colis postaux** depuis votre atelier :

```text
+-----------------------+   git add    +-----------------------+  git commit  +-----------------------+  git push   +-----------------------+
| 1. Dossier de travail | -----------> | 2. Zone de préparation| -----------> | 3. Dépôt local (.git) | ----------> | 4. Dépôt distant      |
| (Votre bureau)        | <----------- | (Le carton ouvert)    |              | (Vos archives scellées)| <---------- | (origin : GitHub/Lab) |
+-----------------------+ git restore  +-----------------------+              +-----------------------+  git pull   +-----------------------+
```

1. **Le Dossier de travail (*Working Directory*)** : Ce sont simplement vos fichiers visibles à l'écran quand vous codez. Tant que vous modifiez un fichier ici, Git remarque le changement, mais rien n'est encore enregistré.
2. **La Zone de préparation (*Staging Area* ou *Index*)** : C'est un **carton ouvert posé sur votre table**. Imaginons que vous ayez modifié 5 fichiers, mais que seuls 2 d'entre eux concernent la correction d'un bug urgent. Avec `git add fichier1 fichier2`, vous mettez uniquement ces 2 fichiers dans le carton pour faire une sauvegarde propre et logique.
3. **Le Dépôt local (*Local Repository*, caché dans le dossier `.git/`)** : Avec `git commit -m "Correction du calcul de TVA"`, vous **fermez le carton au scotch, collez une étiquette explicative dessus**, et le rangez dans vos archives personnelles sur votre disque dur.
4. **Le Dépôt distant (*Remote*, appelé par convention `origin`)** : C'est l'entrepôt central de l'équipe (sur GitHub ou GitLab). Avec `git push`, vous expédiez vos nouveaux cartons scellés vers l'entrepôt commun. Avec `git pull`, vous récupérez ceux déposés par vos collègues.

---

## Chapitre 3 : Les Branches et les Pull Requests (Travailler sans tout casser)

### Pourquoi créer des branches ?
Imaginez que la branche principale, appelée **`main`**, soit la **vitrine officielle d'un restaurant** : tout ce qui s'y trouve est servi immédiatement aux clients. Vous n'allez pas tester une nouvelle recette expérimentale directement dans l'assiette d'un client !

Avec Git, on crée une **branche** (`git switch -c feature/nouveau-menu`) :
- En une fraction de seconde, Git vous ouvre une **cuisine parallèle** identique à `main`.
- Vous pouvez y faire 1, 5 ou 20 commits, vous tromper, corriger… pendant ce temps, `main` reste intacte et stable.
- Si un bug urgent survient en production, vous revenez sur `main` en un éclair (`git switch main`), corrigez le bug, puis retournez dans votre cuisine parallèle !

### Comment fonctionne le travail en équipe : 1 Dépôt Partagé + `git clone` + Pull Request (PR)
Dans une vraie entreprise DevOps (et en atelier collectif), **tout le monde travaille sur un seul dépôt partagé** (créé par l'entreprise ou le Tech Lead, qui invite les développeurs dans *Settings -> Collaborators*) et **personne n'a le droit de pousser directement sur `main`** (branche *protégée*). Voici le cycle quotidien :
1. Le premier jour, je récupère le dépôt partagé avec **`git clone <url-du-repo-partage>`** (on ne fait jamais `git init` sur un projet d'équipe existant). Chaque matin ensuite : `git switch main && git pull origin main`.
2. Je crée ma branche dédiée : `git switch -c feature/code-promo`.
3. Je code, je vérifie (`git status`, `git diff`), je prépare (`git add`) et je valide (`git commit -m "feat: ajout du code promo"`).
4. J'envoie ma branche sur le serveur : `git push -u origin feature/code-promo`.
5. Sur GitHub/GitLab, j'ouvre une **Pull Request (PR)** (appelée **Merge Request** sur GitLab) : c'est une demande officielle disant *« Voici mes changements, pouvez-vous les vérifier avant de les fusionner dans `main` ? »*.
6. **Les robots CI/CD (Jours 2 à 4)** lancent automatiquement les tests unitaires et les contrôles de sécurité, puis un collègue (**Reviewer**) relit le diff ligne par ligne :
   - **Comment** : question ou suggestion non bloquante.
   - **Request Changes** : bloque le bouton *Merge* tant que le développeur n'a pas poussé un commit correctif sur la *même* branche.
   - **Approve** : approbation verte qui débloque enfin le bouton **Squash & Merge** dans `main` !
7. **Protection de branche (`Branch Protection Rules`)** : Si un développeur tente `git push origin main` directement, GitHub rejette l'envoi (`protected branch hook declined`). Il suffit de sauver son commit sur une branche (`git switch -c feature/fix && git push -u origin feature/fix`) et de réaligner `main` (`git switch main && git reset --hard origin/main`).

---

## Chapitre 4 : `git merge` vs `git rebase` (Quelle différence ?)

Quand votre branche `feature` est prête mais que `main` a avancé entre-temps, il existe deux façons de réunir les histoires :

### Option A : `git merge` (La fusion honnête)
```text
      C---D  (feature)
     /     \
A---B---E---M  (main : M est le "commit de fusion")
```
- **Principe** : Git conserve l'histoire exacte telle qu'elle s'est produite et crée un nouveau commit spécial `M` qui relie les deux branches.
- **Avantage** : Sûr à 100 %, ne réécrit jamais le passé. Idéal pour les débutants et pour intégrer une fonctionnalité dans `main`.

### Option B : `git rebase` (Réaligner ses commits proprement)
```text
Avant rebase :        Après git rebase main :
      C---D (feature)               C'---D' (feature)
     /                             /
A---B---E (main)          A---B---E (main)
```
- **Principe** : Git prend vos commits `C` et `D`, les détache temporairement, avance jusqu'au bout actuel de `main` (`E`), et **rejoue** vos modifications par-dessus sous forme de nouveaux commits `C'` et `D'`. L'historique devient une ligne droite très lisible.
- **LA RÈGLE D'OR DU REBASE** : Comme `C'` et `D'` ont de nouveaux numéros SHA, **ne faites jamais `git rebase` sur une branche publique partagée comme `main`**. Utilisez `rebase` uniquement sur votre propre branche personnelle avant de la fusionner.

*(Bonus en Pull Request : le **Squash and Merge** regroupe tous vos petits commits de brouillon `C`, `D`, "oups typo" en **un seul commit propre** sur `main` !)*

---

## Chapitre 5 : Les Conflits Git (*Merge Conflicts*) — Pourquoi ça arrive et comment les régler

Beaucoup de débutants paniquent en voyant le mot `CONFLICT`. Respirez : **un conflit n'est pas une erreur, rien n'est cassé ni perdu !**

### Quand Git déclenche-t-il un conflit ?
- Si Alice modifie le haut d'un fichier (ligne 5) et Bob modifie le bas du même fichier (ligne 80), **Git fusionne tout seul sans rien vous demander**.
- En revanche, si Alice écrit `TVA = 20%` à la **ligne 10** pendant que Bob écrit `TVA = 12%` à cette **même ligne 10**, Git refuse de jouer aux devinettes avec votre logique métier. Il met la fusion en pause et écrit les deux versions dans le fichier avec des repères visuels :

```javascript
<<<<<<< HEAD
export const DEFAULT_TAX_RATE = 0.09;
=======
export const DEFAULT_TAX_RATE = 0.12;
>>>>>>> feature/regional-tax
```

### Traduction des repères :
- Entre `<<<<<<< HEAD` et `=======` : Ce qui se trouve actuellement sur **votre branche active** (par exemple `main`).
- Entre `=======` et `>>>>>>> feature/regional-tax` : Ce qui arrive depuis **l'autre branche** que vous essayez de fusionner.

### Les 5 étapes pour résoudre un conflit proprement :
1. Tapez `git status` : les fichiers en conflit apparaissent sous *Unmerged paths* (`both modified` / `UU`).
2. Ouvrez le fichier dans l'éditeur, choisissez le code final voulu (garder le vôtre, garder l'autre, ou combiner les deux).
3. **Supprimez impérativement les 3 lignes de balises** (`<<<<<<<`, `=======` et `>>>>>>>`). Il ne doit rester que du code propre !
4. Prévenez Git que vous avez terminé en faisant `git add nom_du_fichier`.
5. Validez la fusion avec `git commit -m "fix: résolution du conflit de TVA"`.

> **Bouton d'évacuation d'urgence** : Vous avez un doute en plein conflit et voulez tout annuler pour revenir exactement comme avant le `git merge` ? Tapez simplement `git merge --abort`.

---

## Chapitre 6 : `.gitignore`, `HEAD` détaché, Commits Conventionnels & Tags

### 1. Le fichier `.gitignore` (et le piège n°1 des débutants !)
Certains fichiers ne doivent **jamais** aller dans Git :
- Les **mots de passe et clés secrètes** (`.env`, clés privées).
- Les **dossiers générés très lourds** (`node_modules/`, `dist/`, `__pycache__/`).
- Les **fichiers journaux temporaires** (`*.log`).

On écrit leurs noms dans un fichier texte appelé `.gitignore` à la racine du projet.
**Attention au piège classique** : Si vous avez *déjà* fait `git commit` sur un fichier `.env` par erreur hier, l'ajouter dans `.gitignore` aujourd'hui **ne suffit pas** (Git continue de le suivre !). Pour dire à Git *« Arrête de suivre ce fichier dans le dépôt, mais garde-le sur mon disque dur »*, on utilise :
```bash
git rm --cached .env
git commit -m "chore: retrait de .env du suivi Git"
```

### 2. Comprendre l'état « `HEAD` détaché » (*Detached HEAD*)
Dans Git, `HEAD` est simplement un pointeur qui signifie **« Vous êtes ici »**.
- 99 % du temps, `HEAD` pointe sur le nom d'une branche (ex. `HEAD -> main`). Quand vous commitez, la branche avance avec vous.
- Si vous demandez à voir un ancien commit précis (`git checkout a4f92c1`), `HEAD` se pose directement sur cette vieille photo sans être rattaché à une branche : c'est le mode **Detached HEAD** (exactement comme regarder une vieille photo sans modifier l'album actuel, ou comme le font les serveurs CI/CD quand ils testent un commit précis).
- Pour revenir à la normale : `git switch main`. Et si vous avez codé quelque chose d'utile en mode détaché que vous voulez garder : `git switch -c ma-nouvelle-branche` !

### 3. Se connecter à GitHub / GitLab : Clé SSH vs Token HTTPS (PAT)
Depuis 2021, GitHub et GitLab **interdisent d'utiliser votre mot de passe de compte** dans le terminal lors d'un `git push`. Il existe **deux méthodes officielles** pour vous authentifier depuis votre VM Ubuntu :

| Critère | Méthode 1 : Clé SSH (Ed25519) | Méthode 2 : HTTPS + Token Généré (PAT) |
| :--- | :--- | :--- |
| **Format d'URL** | `git@github.com:pseudo/repo.git` | `https://github.com/pseudo/repo.git` |
| **Port réseau** | Port `22` (SSH) | Port `443` (HTTPS standard, passe tous les pare-feux) |
| **Principe** | Cadenas public déposé sur GitHub (`.pub`) + clé privée gardée secrète sur Ubuntu (`chmod 600`). | Secret temporaire (`github_pat_...`) généré dans GitHub avec droits précis et date d'expiration. |
| **Quand l'utiliser ?** | Poste développeur / VM personnelle (aucun token à saisir après configuration). | Réseau d'entreprise bloquant le port 22, ou accès temporaire limité à un seul dépôt. |

- Pour **générer un Token HTTPS (PAT)** sur GitHub : *Settings -> Developer settings -> Personal access tokens -> Fine-grained tokens -> Generate new token* (sélectionnez le dépôt `pulse-order` et le droit `Contents: Read and write`).
- Pour **basculer d'HTTPS vers SSH** (ou l'inverse) sans tout recloner : `git remote set-url origin <nouvelle-url>`.

### 4. Les Commits Conventionnels & les Tags de version
Pour que l'historique soit lisible par les humains **et** par les pipelines CI/CD, on préfixe ses messages :
- `feat: ajout du panier d'achat` (nouvelle fonctionnalité)
- `fix: correction de l'arrondi des centimes` (correction de bug)
- `docs: mise à jour du guide d'installation` (documentation)
- `chore: nettoyage de la configuration` (maintenance)

Et lorsqu'une version est prête à partir chez les clients, on pose une étiquette indélébile appelée **Tag** :
```bash
git tag -a v1.0.0 -m "Première version publique"
git push origin --tags
```

---

## Chapitre 7 : Le Guide de Survie — « Comment annuler ma bêtise ? »

| Situation de panique | Commande de sauvetage | Pourquoi c'est sûr |
| :--- | :--- | :--- |
| J'ai modifié un fichier mais tout est cassé (pas encore fait `git add`). | `git restore src/config.js` | Remet le fichier tel qu'il était au dernier commit. |
| J'ai fait `git add` sur un fichier par erreur. | `git restore --staged src/config.js` | Sort le fichier du carton (*Index*) **sans** effacer votre code modifié. |
| J'ai fait une faute de frappe dans mon dernier message de commit (non poussé). | `git commit --amend -m "Nouveau message propre"` | Corrige l'étiquette du dernier commit local. |
| J'ai besoin de changer de branche d'urgence mais mon travail n'est pas fini. | `git stash` *(puis plus tard `git stash pop`)* | Range vos modifications en cours dans un tiroir temporaire. |
| J'ai commité `.env` par erreur alors qu'il contient un secret ! | Ajoutez `.env` à `.gitignore`, puis `git rm --cached .env` et `git commit` *(+ révoquez la clé !)* | Retire le fichier de Git tout en le laissant sur votre machine. |
| J'ai poussé un commit buggé sur `main` devant toute l'équipe. | `git revert <sha> --no-edit` | Crée un **nouveau** commit qui fait l'exact inverse du bug, sans casser l'historique des collègues. |
| Je suis perdu en plein conflit de fusion. | `git merge --abort` | Annule la fusion et remet tout comme avant. |
| J'ai supprimé un commit par erreur avec `reset --hard` ! | `git reflog` puis `git switch -c sauvetage <sha>` | `reflog` est la boîte noire locale de Git : rien n'est vraiment effacé avant plusieurs semaines ! |

---

## Chapitre 8 : Sous le Capot de Git (Snapshots, `.git/`, `git gc` & NTFS vs `ext4`)

1. **Snapshot vs Diff par ligne** : En interne, Git **ne stocke pas** les modifications lettre par lettre ni ligne par ligne. Chaque commit stocke un **instantané complet (Blob compressé en `zlib`)** de chaque fichier modifié et réutilise les pointeurs des fichiers inchangés. `git diff` et `git merge` comparent ensuite deux Blobs **ligne par ligne** à la volée (algorithme *Myers diff*).
2. **Anatomie de `.git/`** :
   - `.git/objects/` : base immuable (`Blob`, `Tree`, `Commit`, `Tag`).
   - `.git/refs/heads/` : chaque branche est un simple fichier texte de **41 octets** contenant le SHA du dernier commit.
   - `.git/HEAD` : pointeur « Vous êtes ici » (`ref: refs/heads/main`).
   - `.git/index` (Staging Area) & `.git/logs/` (historique local lu par `git reflog`).
3. **Croissance & Purge (`git gc`)** : `.git/` grossit à chaque commit (attention aux gros binaires — utilisez Git LFS). `git gc` compresse périodiquement les objets en **Packfiles** (`.git/objects/pack/*.pack` avec compression delta) et purge les objets orphelins (`git prune`) après un délai de grâce par défaut de **90 jours** (30 jours pour les objets inatteignables). Vérifiez avec `du -sh .git/` et `git count-objects -vH`.
4. **NTFS (Windows) vs `ext4` (Ubuntu/Linux)** :
   - **Casse** : `ext4` distingue `Config.py` et `config.py` ; `NTFS` est insensible à la casse (`core.ignorecase=true`).
   - **Permissions** : `ext4` gère `chmod +x` (`100755`), pas `NTFS` (`git update-index --chmod=+x script.sh`).
   - **Fins de ligne** : Windows (`CRLF \r\n`) vs Linux (`LF \n`) — ajoutez un `.gitattributes` (`* text=auto eol=lf`) pour éviter `bash\r: No such file or directory`.
   - **Vitesse I/O** : `ext4` est 3× à 5× plus rapide que `NTFS` sur `git status` / `checkout`.
