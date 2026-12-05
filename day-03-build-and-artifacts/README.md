# Jour 3 : Automatisation du Build, Artefacts Immuables & Sécurité Docker

## Comprendre le concept simplement
Une fois les tests verts, on ne copie jamais des fichiers en vrac sur un serveur. On suit la règle **« Construire une seule fois, déployer partout »** :
1. **Conteneurisation (`Dockerfile`)** : Comme un conteneur maritime standardisé, l'image embarque le code et sa version exacte de Node.js, avec un utilisateur sécurisé non-administrateur (`USER appuser`) et une sonde de santé (`HEALTHCHECK`).
2. **Artefact scellé & Empreinte SHA-256 (`scripts/build-release.js`)** : Génère une archive `.tar.gz` accompagnée d'une empreinte cryptographique `sha256sums.txt` et d'un certificat de provenance `build-manifest.json`.
