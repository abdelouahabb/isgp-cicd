# Jour 5 : Déploiement Continu (CD), Sondes de Santé & Rollback Automatique

## Comprendre le concept simplement
Livrer en production sans coupure de service repose sur 3 mécanismes exécutés par `scripts/deploy-controller.js` :
1. **Démarrage isolé (Slot Vert / Canary)** : La nouvelle version démarre en parallèle pendant que l'ancienne continue de servir les utilisateurs.
2. **Sondes HTTP réelles (`/healthz` et `/api/orders`)** : Le contrôleur vérifie que le serveur répond `HTTP 200 OK` et que les commandes fonctionnent.
3. **Bascule ou Rollback Automatique** : Si la version `v2.0.0-canary` échoue (`HTTP 503`), elle est stoppée immédiatement et le trafic reste protégé sur la dernière version saine (`v1.1.0`). Corrigez `CACHE_WARMED_UP = true` dans `releases/v2.0.0-canary/server.js` pour réussir la mise en production !
