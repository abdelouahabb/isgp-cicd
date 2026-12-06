# Cours Complet Jour 5 : Déploiement Continu (CD), Architecture Ubuntu Production & Observabilité

Bienvenue dans la cinquième journée du Bootcamp DevOps & CI/CD. Aujourd'hui, nous voyons comment une application passe réellement en production sur un serveur Linux/Ubuntu sans coupure de service, comment gérer la base de données et les secrets, et comment surveiller la production.

---

## 1. Continuous Delivery vs Continuous Deployment & Les 3 Environnements
- **Livraison Continue (*Delivery*)** : Artefact prêt à tout moment, validation humaine finale pour la production.
- **Déploiement Continu (*Deployment*)** : Chaque commit 100 % vert part automatiquement en production.
- **3 Environnements** : `Dev` (poste/VM locale) -> `Staging / Pré-prod` (sosie de la prod) -> `Production` (vrais utilisateurs).

## 2. Architecture Réelle d'un Serveur Ubuntu de Production
On n'expose jamais Python/Tornado directement sur Internet :
- **Nginx (Reverse Proxy sur ports 80 / 443)** : Reçoit les connexions HTTPS (certificats TLS Let's Encrypt), gère la compression, la sécurité et aiguille le trafic vers le port interne de l'application (`127.0.0.1:8881` pour Bleu ou `127.0.0.1:8882` pour Vert).
- **Gestionnaire de processus (`systemd` ou Docker `--restart unless-stopped`)** : Relance automatiquement l'application si elle plante ou si la VM Ubuntu redémarre.

## 3. Les 4 Stratégies de Déploiement (*Zero-Downtime*) & Les 2 Types de Rollback Blue/Green
1. **Recreate** : Arrêt de v1 puis démarrage de v2 (coupure courte).
2. **Rolling Update** : Remplacement progressif serveur par serveur.
3. **Blue / Green** : v1 (Bleu) et v2 (Vert) tournent en parallèle ; Nginx bascule 100 % du trafic d'un coup, avec deux filets de sécurité :
   - **Auto-Rollback avant bascule** : Si la candidate échoue `/healthz` ou le Smoke Test, Nginx ne bascule jamais et le conteneur cassé est supprimé.
   - **Rollback manuel instantané après bascule (< 1 seconde)** : Après une bascule réussie, l'ancien slot reste **actif en veille (warm standby)**. Si un bug métier apparaît 5 minutes plus tard, `./scripts/rollback-blue-green.sh` renvoie Nginx sur l'ancien slot sans rien reconstruire ni redémarrer.
4. **Canary Release** : 5 % du trafic testé sur v2 avant passage progressif à 100 %.

## 4. Sondes (`/healthz`, `/readyz`), Migrations Base de Données & 12-Factor App
- **Sondes & Auto-Rollback** : Si `/healthz` renvoie `HTTP 503`, la bascule est annulée automatiquement.
- **Règle d'Or des Migrations SQL (*Expand-and-Contract*)** : Pendant un déploiement sans coupure, v1 et v2 tournent ensemble. Ne supprimez/renommez jamais une colonne encore lue par v1 ! Ajoutez d'abord la nouvelle colonne, déployez v2, puis nettoyez l'ancienne dans une étape ultérieure.
- **Configuration 12-Factor** : Zéro secret dans le code ; variables injectées par environnement (`.env` protégé en `chmod 600` ou coffre-fort).

## 5. Observabilité (Logs, Métriques, Traces), SLI/SLO & Post-Mortem sans Blâme
- **3 Piliers** : Logs structurés (quoi/pourquoi), Métriques (CPU, RAM, erreurs 5xx, latence p95), Traces distribuées (où la requête ralentit).
- **SLI / SLO** : Objectif mesurable de fiabilité (ex : 99,9 % des requêtes HTTP réussies en < 300 ms).
- **Post-Mortem sans blâme (*Blameless*)** : Après un incident, on ne punit pas la personne qui a déployé ; on renforce le pipeline et les tests pour que l'erreur devienne impossible.
