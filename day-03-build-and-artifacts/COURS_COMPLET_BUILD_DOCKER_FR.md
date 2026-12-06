# Cours Complet Jour 3 : Automatisation du Build, Artefacts Immuables & Sécurité Docker

Bienvenue dans la troisième journée du Bootcamp DevOps & CI/CD. Notre code est désormais proprement versionné (Jour 1) et validé par des tests automatisés (Jour 2). Aujourd'hui, nous apprenons à **empaqueter l'application une seule fois** sous forme d'artefact immuable et de conteneur sécurisé.

---

## 1. Le principe « Build Once, Deploy Anywhere »
Copier ses fichiers source directement sur un serveur expose l'équipe à des écarts d'environnement (version de Node.js différente, dépendance manquante, fichier modifié en cours de route).

En DevOps, la chaîne CI fabrique un **artefact unique, versionné et scellé** (une archive `.tar.gz` ou une image Docker). C'est exactement ce même paquet binaire qui traverse la pré-production puis la production — seuls les réglages externes (variables d'environnement) changent.

## 2. Les 6 Règles de Sécurité d'un `Dockerfile` de Production
1. **Image de base épinglée (`FROM node:22.14.0-alpine`)** : Jamais `:latest`.
2. **Utilisateur non-root (`USER appuser`)** : Limite l'impact en cas de faille applicative.
3. **Sonde de santé (`HEALTHCHECK`)** : Permet au moteur de détecter un conteneur bloqué.
4. **Format tableau JSON (`CMD ["node", "src/service.js"]`)** : Assure l'arrêt propre (`SIGTERM`).
5. **`.dockerignore` complet** : Exclut `.git` et `.env` du contexte de build.
6. **Aucun secret en clair dans `ENV` / `ARG`** : Les clés secrètes ne doivent jamais être gravées dans une couche d'image.

## 3. Intégrité SHA-256 & SBOM (*Software Bill of Materials*)
- **`sha256sums.txt`** : Empreinte cryptographique vérifiée par `sha256sum -c` avant tout déploiement. Si un seul octet de l'archive change, la vérification échoue.
- **`sbom.json`** : Inventaire complet du runtime et des dépendances embarquées (comme la liste d'ingrédients d'un produit alimentaire) pour réagir immédiatement en cas de faille CVE.
