# Cours Complet Jour 5 : Déploiement Continu (CD), Stratégies Zero-Downtime & Observabilité

Bienvenue dans la cinquième et dernière journée du Bootcamp DevOps & CI/CD. Notre pipeline construit et valide automatiquement nos artefacts ; aujourd'hui nous voyons comment **livrer en production sans jamais interrompre le service**, surveiller l'application en temps réel et revenir en arrière en quelques secondes si un incident survient.

---

## 1. Continuous Delivery vs Continuous Deployment
Le sigle **CD** désigne deux niveaux de maturité :
- **Continuous Delivery (Livraison Continue)** : Chaque commit validé produit un artefact prêt à partir en production, mais un humain valide manuellement le déclenchement final (bouton « Déployer en prod »).
- **Continuous Deployment (Déploiement Continu)** : Aucune intervention humaine : dès que tous les tests et contrôles sont verts, la nouvelle version est déployée automatiquement en production.

### Les 3 Environnements Standards
1. **Développement (`dev`)** : Poste local / VM du développeur pour coder et tester librement.
2. **Pré-production (`staging` / `recette`)** : Copie quasi identique de la production pour valider la nouvelle version avec les vrais réglages avant les clients.
3. **Production (`prod`)** : Les vrais serveurs utilisés par les utilisateurs finaux.

---

## 2. Les 4 Stratégies de Déploiement
1. **Recreate (Arrêt / Redémarrage)** : On coupe l'ancienne version puis on démarre la nouvelle. Simple, mais provoque une coupure visible pour les utilisateurs.
2. **Rolling Update (Mise à jour progressive)** : On remplace les serveurs un par un (serveur 1, puis 2, puis 3). Zéro coupure, mais deux versions cohabitent brièvement.
3. **Blue / Green (Bleu / Vert)** : On démarre la nouvelle version (« Vert ») à côté de l'ancienne (« Bleu ») qui continue de servir 100 % des clients. Une fois les sondes vertes, le routeur bascule le trafic instantanément. En cas de bug, on rebascule sur « Bleu » en 1 seconde !
4. **Canary Release (Canari)** : On envoie d'abord 5 % du trafic réel sur la nouvelle version (comme le canari dans les mines). Si les métriques d'erreurs restent à 0 %, on monte à 25 %, 50 %, puis 100 %.

---

## 3. Sondes de Santé, Smoke Tests & Rollback Automatique
- **Sonde de vivacité (*Liveness* `/healthz`)** : Vérifie que le processus répond encore (sinon redémarrage automatique).
- **Sonde de disponibilité (*Readiness* `/readyz`)** : Vérifie que la base de données et le cache sont prêts avant d'envoyer du trafic utilisateur.
- **Smoke Tests (Tests de fumée)** : Quelques requêtes HTTP réelles post-déploiement validant les parcours vitaux. Si une sonde renvoie `HTTP 500/503`, le déploiement s'interrompt et déclenche un **Rollback** vers la dernière version saine.

---

## 4. Les 3 Piliers de l'Observabilité (Tableau de bord de la production)
Déployer ne suffit pas : il faut **voir ce qui se passe en production** (comme le tableau de bord d'une voiture) :
1. **Logs (Journaux)** : Le récit détaillé des événements (« Erreur SQL à 14h02 sur /api/orders »).
2. **Métriques (Chiffres dans le temps)** : CPU, mémoire RAM, nombre de requêtes/seconde, taux d'erreur HTTP 5xx, latence p95.
3. **Traces distribuées** : Le chemin complet d'une requête utilisateur à travers plusieurs microservices pour trouver exactement où elle ralentit.
