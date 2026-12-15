# Cours Complet Jour 5 — Production Zero-Downtime (Nginx / Ansible / ArgoCD) & Observabilité

## Définitions, Fondations & Acronymes du Jour 5

| Terme / Acronyme | Analogie | Définition |
| :--- | :--- | :--- |
| **12-Factor App** | Les 12 commandements d’une app prête pour la prod | Ensemble des 12 principes d’architecture rendant une application moderne portable, sans état local (stateless), configurée par variables d’environnement et prête pour la production. |
| **Adresse IP & Port Réseau** | Adresse d’immeuble + numéro d’appartement | L’adresse IP désigne une machine sur le réseau (ex : 192.168.1.40) ; le Port (0 à 65535) désigne le logiciel précis qui écoute dessus (80 = HTTP, 443 = HTTPS, 3000 = Gitea, 8090 = Jenkins). |
| **Alembic / Flyway (Migrations SQL Versionnées)** | Journal comptable numéroté des évolutions de base de données | Outils de gestion de schéma SQL as Code (Alembic en Python, Flyway en Java/SQL) versionnant chaque évolution sous forme de script numéroté dans Git et enregistrant dans une table technique (alembic_version) quelles migrations ont déjà été appliquées. |
| **API (Application Programming Interface)** | Menu contractuel entre deux logiciels | Contrat d’interface standardisé permettant à deux logiciels de communiquer (ex : requêtes HTTP JSON sur /api/quote). |
| **APM (Application Performance Monitoring)** | Stéthoscope applicatif | Surveillance fine des performances d’une application en production (temps de réponse par route, requêtes lentes, taux d’erreur). |
| **Backfill (Rattrapage de Données par Lots)** | Transvaser les anciennes archives par petites caisses sans bloquer le guichet | Script idempotent qui convertit ou peuple progressivement les lignes historiques d’une table SQL par petits lots atomiques (ex : 1 000 lignes par transaction avec pause) afin de ne jamais verrouiller la table de production. |
| **Backoff Exponentiel & Jitter** | Espacer ses rappels avec un léger décalage aléatoire | Stratégie de nouvelle tentative doublant le délai d’attente à chaque échec (1s, 2s, 4s, 8s) en y ajoutant une variation aléatoire (Jitter) pour éviter qu’une flotte de clients ne sature simultanément un service fragile (Retry Storm). |
| **Blue / Green & Warm Standby** | 2 pistes parallèles avec retour instantané | Stratégie de déploiement avec deux environnements parallèles permettant une bascule instantanée et un rollback en < 1 seconde grâce à l’ancien slot gardé chaud en veille. |
| **Burn Rate (Vitesse de Consommation SLO)** | Vitesse à laquelle votre quota de panne fond | Indicateur SRE mesurant à quelle vitesse le Budget d’Erreur est consommé par rapport au rythme soutenable sur 30 jours (un Burn Rate élevé épuise le budget mensuel en quelques heures et déclenche une alerte critique). |
| **CaC (Configuration as Code)** | Réglages OS reproductibles par code | Gestion automatisée et versionnée dans Git de la configuration interne des systèmes et logiciels (ex : playbooks Ansible). |
| **Canary Release** | Tester l’eau avec 5 % du trafic | Envoi progressif d’une petite fraction du trafic réel (Canary Deployment : ex. 1 % puis 5 % puis 25 %) sur la nouvelle version pour valider sa stabilité et ses SLO avant généralisation. |
| **CD (Continuous Delivery / Deployment)** | Prêt au clic vs livraison 100 % auto | Livraison Continue (prêt à déployer au clic à tout moment) ou Déploiement Continu (chaque changement validé par la CI part automatiquement en production). |
| **CDN (Content Delivery Network)** | Entrepôts caches près de chaque ville | Réseau mondial de serveurs caches rapprochant les contenus statiques des utilisateurs finaux pour réduire la latence et absorber la charge. |
| **Chaos Engineering** | Exercice incendie contrôlé en conditions réelles | Discipline consistant à injecter volontairement des pannes maîtrisées (latence réseau, arrêt d’un Pod, perte d’un nœud) lors de Game Days pour vérifier scientifiquement que l’auto-guérison et les alertes fonctionnent avant un vrai sinistre. |
| **Circuit Breaker (Disjoncteur)** | Disjoncteur électrique coupant un circuit en court-circuit | Patron de résilience qui ouvre le circuit et échoue immédiatement (Fail-Fast ou réponse dégradée) dès qu’une dépendance aval dépasse un seuil d’erreurs ou de timeouts, évitant l’épuisement en cascade du serveur appelant. |
| **Clé Publique vs Clé Privée (Asymétrique)** | Cadenas ouvert distribué + clé secrète unique | Vous partagez librement votre clé publique (id_ed25519.pub ou certificat TLS) avec les serveurs, tandis que votre clé privée reste secrète sur votre machine (chmod 600). Base absolue de SSH et HTTPS. |
| **Configuration Drift (Dérive)** | Serveurs « flocons de neige » uniques | Dérive de configuration (Drift) : divergence progressive entre l’état réel des serveurs et la vérité déclarée dans Git, causée par des modifications manuelles non tracées en SSH (« serveurs flocons de neige »). |
| **Correlation ID (X-Request-ID)** | Numéro de suivi unique traversant tous les entrepôts | Identifiant unique (UUID) généré dès l’entrée d’une requête HTTP (Nginx) et propagé dans les en-têtes et journaux JSON des services aval, permettant de reconstituer instantanément la trace complète d’une erreur client. |
| **CRD (Custom Resource Definition)** | Extension métier dans Kubernetes | Extension permettant d’ajouter de nouveaux types d’objets métier dans Kubernetes (utilisée par ArgoCD, Prometheus Operator, etc.). |
| **CREATE INDEX CONCURRENTLY (Indexation SQL Sans Verrou)** | Construire le sommaire d’un registre pendant que les guichetiers continuent d’y écrire | Commande PostgreSQL construisant un nouvel index en arrière-plan sans bloquer les lectures ni les écritures concurrentes (contrairement à un CREATE INDEX standard qui fige les INSERT/UPDATE sur une table volumineuse). |
| **DNS (Domain Name System)** | Annuaire téléphonique mondial | Annuaire distribué traduisant un nom de domaine lisible par l’humain (ex : api.banque.fr) en adresse IP réseau. |
| **DRP / PRA (Plan de Reprise d’Activité)** | Plan de secours testé sur site miroir | Disaster Recovery Plan : procédures techniques testées permettant de redémarrer le système sur un site de secours après un sinistre majeur. |
| **Dual-Write (Double Écriture Transitoire)** | Écrire chaque opération sur l’ancien et le nouveau registre pendant la transition | Phase clé d’une migration sans coupure où l’application écrit simultanément dans l’ancienne et la nouvelle colonne SQL, garantissant qu’un rollback instantané vers la version N-1 ne perd aucune transaction. |
| **Ephemeral Container (kubectl debug)** | Valise de diagnostic branchée temporairement sur un moteur scellé | Conteneur de débogage temporaire attaché à chaud par Kubernetes (kubectl debug -it) aux namespaces d’un Pod Distroless actif, permettant d’inspecter un incident sans jamais embarquer de shell dans l’image de production. |
| **Error Budget (Budget d’Erreur)** | Quota de panne tolérée avant gel | Marge d’indisponibilité tolérée découlant du SLO (ex : 0,1 % = 43 min/mois pour un SLO à 99,9 %). Une fois épuisé, l’équipe gèle les nouveautés pour stabiliser. |
| **Expand & Contract (Migration SQL Zero-Downtime)** | Construire le nouveau pont à côté de l’ancien avant toute démolition | Protocole de migration SQL rétro-compatible en 4 temps (1. Expand : ajout nullable ; 2. Dual-Write + Backfill ; 3. Bascule lecture v2 ; 4. Contract : suppression différée après fenêtre de rollback) indispensable en Blue/Green et Canary. |
| **Feature Flag (Feature Toggle)** | Interrupteur permettant d’installer une lampe sans encore l’allumer | Condition dynamique dans le code permettant de fusionner sur main et déployer en production une fonctionnalité inachevée en la gardant inactive, découplant ainsi le déploiement technique de la mise en service métier (Release). |
| **FinOps (Financial Operations)** | Contrôle budgétaire de l’infrastructure | Pratique collaborant entre ingénierie et finance pour rendre visibles, maîtriser et optimiser les coûts d’infrastructure. |
| **GitOps** | Git pilote automatiquement la production | Modèle opérationnel où Git est l’unique source de vérité de l’infrastructure : un agent (ex : ArgoCD) réconcilie automatiquement la production avec Git. |
| **Golden Signals (Les 4 Signaux d’Or SRE)** | Les 4 constantes vitales sur le moniteur cardiaque de la prod | Les quatre métriques fondamentales définies par le SRE pour superviser tout service en production : Latence (temps de réponse p95/p99), Trafic (requêtes/seconde), Erreurs (taux d’échec HTTP 5xx) et Saturation (remplissage CPU, RAM, connexions). |
| **HPA (Horizontal Pod Autoscaler)** | Ouverture automatique de nouvelles caisses | Mécanisme Kubernetes qui multiplie ou réduit automatiquement le nombre de Pods d’un service selon la charge CPU, mémoire ou requêtes. |
| **HTTP (GET / POST) & Codes Statut** | Langage du Web & météo numérique | GET lit une ressource, POST envoie des données. Codes : 200 = OK ; 400 = requête invalide ; 401/403 = non authentifié / interdit ; 404 = introuvable ; 500 = bug serveur ; 502/503 = passerelle / service indisponible. |
| **Idempotence** | Appuyer 10 fois sur le bouton d’ascenseur | Propriété d’une opération (ex : Ansible, kubectl apply) pouvant être exécutée 1 fois ou 10 fois en produisant exactement le même état final sans effet secondaire. |
| **Ingress (Kubernetes)** | Aiguilleur HTTPS à l’entrée du cluster | Objet Kubernetes définissant les règles de routage HTTP/HTTPS (noms de domaine, chemins, certificats TLS) vers les services internes du cluster. |
| **Internal Developer Platform (IDP)** | Guichet libre-service fournissant des rails homologués (Golden Paths) | Plateforme interne conçue par l’équipe Platform Engineering offrant aux développeurs des gabarits standardisés (dépôt Git, pipeline CI/CD, secrets Vault, monitoring Prometheus) en libre-service, alliant autonomie et conformité sécurité. |
| **K8s (Kubernetes)** | Chef d’orchestre de conteneurs | Orchestrateur open-source de référence (8 lettres entre K et s) automatisant le déploiement, la montée en charge et l’auto-réparation des conteneurs. |
| **LB (Load Balancer)** | Aiguilleur vers les guichets ouverts | Répartiteur de charge distribuant les requêtes entrantes entre plusieurs instances saines et écartant automatiquement celles en panne. |
| **Liveness / Readiness Probe** | Pouls vital vs panneau « Ouvert » | Sondes HTTP (/healthz) indiquant si un conteneur est vivant (Liveness -> redémarrer sinon) et prêt à recevoir du trafic client (Readiness). |
| **localhost (127.0.0.1) vs 0.0.0.0** | Parler dans son miroir vs ouvrir toutes les fenêtres | 127.0.0.1 (localhost) n’accepte que les connexions de la machine elle-même (100 % privé). 0.0.0.0 écoute sur toutes les interfaces réseau (indispensable à l’intérieur d’un conteneur Docker). |
| **MTBF (Mean Time Between Failures)** | Durée moyenne sans panne | Temps moyen écoulé entre deux pannes consécutives d’un système en production (mesure la stabilité globale). |
| **mTLS (Mutual TLS)** | Double contrôle d’identité par certificat | Chiffrement HTTPS où le serveur ET le client présentent chacun un certificat valide pour prouver mutuellement leur identité (pilier du Zero Trust). |
| **MTTD (Mean Time To Detect)** | Temps pour voir qu’il y a une panne | Temps moyen nécessaire entre l’apparition réelle d’une panne et le déclenchement de l’alerte par le système d’observabilité. |
| **MTTR (Mean Time To Recover)** | Temps pour rétablir le service | Temps moyen nécessaire pour rétablir un service après un incident (un rollback Blue/Green fait chuter le MTTR à quelques secondes). |
| **NetworkPolicy Kubernetes** | Pare-feu interne filtrant quel Pod a le droit de parler à quel Pod | Objet déclaratif Kubernetes appliquant le modèle Zero Trust dans le cluster (où tout Pod peut parler à tout Pod par défaut) en restreignant explicitement les flux réseau entrants (Ingress) et sortants (Egress) par labels. |
| **OpenTofu / Terraform** | Chef de chantier comparant le plan (.tf) au terrain réel (.tfstate) | Moteur d’Infrastructure as Code (OpenTofu est le fork open-source Linux Foundation / CNCF de Terraform) calculant un plan différentiel (plan) avant de créer, modifier ou détruire de façon déterministe réseaux, VMs, conteneurs et cloud. |
| **OTel (OpenTelemetry)** | Prise universelle de télémétrie | Standard open-source CNCF unifiant la collecte et l’export des 3 piliers de l’observabilité : Métriques, Logs et Traces. |
| **PKI (Public Key Infrastructure)** | Préfecture interne des certificats HTTPS | Infrastructure de gestion des certificats numériques (Autorité de Certification) permettant d’émettre et révoquer des certificats HTTPS internes ou publics. |
| **Pod (Kubernetes)** | Cosse réseau contenant 1+ conteneur | Plus petite unité déployable dans Kubernetes, encapsulant un ou plusieurs conteneurs partageant la même IP réseau locale. |
| **PodDisruptionBudget (PDB)** | Garde-fou interdisant de fermer tous les guichets pendant les travaux | Règle de haute disponibilité Kubernetes (minAvailable ou maxUnavailable) garantissant qu’un quota minimal de Pods reste actif lors des maintenances volontaires (drain d’un nœud, mise à jour du noyau hôte). |
| **Processus, PID & Démon (systemd)** | Programme vivant + numéro d’immatriculation | Un programme en cours d’exécution est un processus portant un numéro PID unique. Un démon (service géré par systemd comme Nginx ou Jenkins) tourne en arrière-plan et redémarre automatiquement. |
| **PVC (Persistent Volume Claim)** | Disque dur durable attaché au Pod | Demande de stockage disque persistant dans Kubernetes permettant de conserver des données (base SQL, uploads) au-delà de la vie d’un Pod. |
| **RCA (Root Cause Analysis)** | Enquête aérienne sans blâme | Analyse structurée de la cause racine d’un incident en production, documentée dans un Post-Mortem sans blâme pour éviter toute récidive. |
| **Remote Backend & State Locking** | Coffre central chiffré avec jeton d’accès unique empêchant deux grues de se percuter | Stockage distant chiffré de l’état IaC (S3/MinIO, PostgreSQL, Consul) couplé à un verrou distribué (State Lock) interdisant à deux ingénieurs ou deux pipelines CI d’exécuter tofu apply simultanément. |
| **REST (Representational State Transfer)** | Standard universel des API HTTP | Style d’architecture d’API web s’appuyant sur les verbes HTTP (GET, POST, PUT, DELETE), des statuts standards (200, 400, 503) et JSON. |
| **Reverse Proxy (Nginx)** | Hôtesse d’accueil & aiguilleur HTTPS | Serveur frontal recevant les requêtes HTTPS des clients, gérant TLS et les relayant vers les ports internes des applications. |
| **Rollback** | Marche arrière d’urgence < 1s | Retour immédiat à la dernière version stable connue lorsqu’un déploiement échoue ou dégrade les indicateurs clients. |
| **Rolling Update (Déploiement Progressif)** | Remplacer les wagons d’un train en marche un par un | Stratégie native de Kubernetes remplaçant graduellement les anciens Pods par les nouveaux (pilotée par maxSurge et maxUnavailable) en attendant que la readinessProbe de chaque nouveau Pod soit verte avant de poursuivre. |
| **RPO (Recovery Point Objective)** | Perte maximale de données tolérée | Âge maximal de la dernière sauvegarde utilisable après un crash (ex : RPO = 5 min impose des sauvegardes ou réplications toutes les 5 minutes). |
| **RTO (Recovery Time Objective)** | Durée maximale de coupure tolérée | Durée maximale d’indisponibilité tolérée avant que le service ne doive impérativement être rétabli après un incident majeur. |
| **Runbook vs Playbook** | Fiche réflexe de dépannage précis vs plan global de gestion de crise | Un Runbook est une procédure technique pas-à-pas (souvent automatisable) pour traiter une alerte précise (ex : disque saturé, rollback Nginx) ; un Playbook coordonne la réponse globale d’équipe lors d’un incident majeur. |
| **Shadow Traffic (Dark Launch / Traffic Mirroring)** | Doublure testée en coulisses sur les vraies requêtes sans impacter la salle | Technique consistant à dupliquer silencieusement en arrière-plan une copie du trafic réel vers une nouvelle version candidate : ses réponses sont comparées (erreurs, latence) mais ignorées côté client, offrant un test grandeur nature sans risque. |
| **SLI / SLO / SLA** | Mesure réelle, objectif interne & contrat | Indicateur mesuré réel (SLI), objectif interne de fiabilité visé (SLO, ex : 99,9 %) et engagement contractuel client (SLA). |
| **SRE (Site Reliability Engineering)** | Exploitation pilotée par le code | Approche d’ingénierie de la fiabilité traitant les opérations de production comme un problème logiciel (automatisation, SLO, Error Budget). |
| **Startup Probe (Sonde de Démarrage Lent)** | Préchauffage protégé du moteur avant d’activer la surveillance cardiaque | Troisième sonde Kubernetes qui suspend livenessProbe et readinessProbe tant que l’application n’a pas terminé son initialisation initiale (chargement de cache ou modèle lourd), évitant une boucle de redémarrage CrashLoopBackOff au démarrage. |
| **State File (terraform.tfstate)** | Cadastre JSON reliant vos fichiers .tf aux identifiants réels créés (sensible !) | Fichier JSON maintenu par OpenTofu/Terraform cartographiant les ressources déclarées aux IDs réels et détectant le Configuration Drift. Contient souvent des secrets en clair : ne doit jamais être commité dans Git. |
| **TLS (Transport Layer Security)** | Enveloppe HTTPS scellée | Protocole cryptographique assurant le chiffrement et l’authenticité des connexions HTTPS modernes (remplaçant l’ancien SSL). |
| **Toil (Travail Répétitif SRE)** | Corvée manuelle mécanique qui croît avec le trafic sans créer de valeur | Travail d’exploitation manuel, répétitif, automatisable et sans valeur durable (déploiements SSH manuels, purges de logs à la main). Le SRE plafonne le Toil sous 50 % du temps pour consacrer le reste à l’ingénierie d’automatisation. |
| **WAF (Web Application Firewall)** | Détecteur d’attaques HTTP à l’entrée | Pare-feu applicatif filtrant en temps réel le trafic HTTP/HTTPS entrant pour bloquer injections SQL, XSS et robots malveillants. |
| **Zero-Downtime** | Changement de moteur en plein vol | Mise à jour en production réalisée sans aucune coupure perceptible ni perte de requête pour les utilisateurs connectés. |

## Aide-Mémoire des Commandes & Exemples Concrets (`PulseOrder`)

### 1. Piloter Nginx en Production (Zero-Downtime & TLS Souverain)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `sudo nginx -t && sudo systemctl reload nginx` | Teste d’abord la syntaxe de configuration, puis recharge les workers SANS couper un seul client connecté. | `sudo nginx -t && sudo systemctl reload nginx` → *configuration file /etc/nginx/nginx.conf test is successful -> Reload 0ms* |
| `sudo tail -f /var/log/nginx/access.log /var/log/nginx/error.log` | Suit en direct le trafic HTTP entrant et détecte immédiatement toute erreur 502/503. | `sudo tail -n 5 /var/log/nginx/access.log` → *127.0.0.1 - "GET /healthz HTTP/1.1" 200 64* |
| `sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 ...` | Génère un certificat HTTPS interne pour chiffrer les flux sur un réseau privé d’entreprise. | `sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /etc/ssl/private/pulse.key -out /etc/ssl/certs/pulse.crt -subj "/CN=pulse.interne"` → *Crée la clé privée et le certificat X.509 local valable 1 an* |
| `sudo certbot --nginx -d <domaine>` | (Option serveur Internet public) Provisionne et renouvelle un certificat Let’s Encrypt public. | `sudo certbot --nginx -d api.pulse-order.fr` → *Successfully deployed certificate for api.pulse-order.fr* |

**Scénario concret — Modifier l’aiguillage amont de Nginx en toute sécurité sans jamais risquer une coupure :**

```bash
cat /etc/nginx/conf.d/pulse-upstream.inc       # -> proxy_pass http://127.0.0.1:8881;
sudo nginx -t                                  # -> Toujours tester AVANT de recharger !
sudo systemctl reload nginx                    # -> Bascule gracieuse des workers
```

### 2. Déploiement Blue/Green, Rollback < 1s & Automatisation Ansible

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `./scripts/deploy-blue-green.sh <version> true` | Démarre la nouvelle version sur le slot inactif (:8881 ou :8882), valide /healthz, puis bascule Nginx. | `./scripts/deploy-blue-green.sh 2.0.0 true` → *[OK] Slot green (:8882) healthy -> Trafic basculé vers v2.0.0 (blue en veille)* |
| `./scripts/rollback-blue-green.sh` | Retour arrière d’urgence en < 1 seconde vers le slot précédent gardé chaud en Warm Standby. | `./scripts/rollback-blue-green.sh` → *[ROLLBACK OK] Trafic restauré sur slot blue (v1.0.0) en 0.2s !* |
| `ansible-playbook -i inventory.ini deploy-pulse.yml` | Déploie de manière idempotente la nouvelle version sur 1 ou 50 serveurs Ubuntu en SSH sans agent. | `ansible-playbook -i ansible/inventory.ini ansible/deploy-pulse.yml` → *PLAY RECAP : ok=5  changed=1  unreachable=0  failed=0* |
| `ansible-playbook --check --diff -i inventory.ini deploy-pulse.yml` | Mode simulation Ansible (--check) : montre exactement ce qui changerait sur la prod sans rien modifier. | `ansible-playbook --check --diff -i ansible/inventory.ini ansible/deploy-pulse.yml` → *Affiche le diff exact avant d’autoriser la mise en production* |

**Scénario concret — Vivre une bascule v1.0.0 -> v2.0.0 suivie d’un Rollback instantané :**

```bash
./scripts/deploy-blue-green.sh 2.0.0 true
curl -fsS http://127.0.0.1/healthz             # -> {"status":"ok","version":"2.0.0"}
./scripts/rollback-blue-green.sh               # -> Retour immédiat en < 1s !
curl -fsS http://127.0.0.1/healthz             # -> {"status":"ok","version":"1.0.0"}
```

### 3. Observabilité Temps Réel (Prometheus :9090 / Grafana :3001) & Sondes

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `curl -fsS http://127.0.0.1/healthz` | Interroge la sonde Readiness de production derrière Nginx (200 OK = prêt ; 503 = isolé du trafic). | `curl -fsS http://127.0.0.1/healthz \| jq .` → *{ "status": "ok", "version": "2.0.0", "slot": "green" }* |
| `curl -fsS http://127.0.0.1:8881/metrics` | Lit les compteurs temps réel exposés au format Prometheus (requêtes totales, erreurs 5xx, latence). | `curl -fsS http://127.0.0.1:8881/metrics \| grep pulse_` → *pulse_http_requests_total{status="200"} 142   pulse_errors_total 0* |
| `docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"` | Vue synthétique immédiate des deux slots Blue (:8881) et Green (:8882) sur le serveur. | `docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"` → *pulse-green  Up 4m (healthy)  127.0.0.1:8882->8888/tcp* |
| `chmod 600 .env && ls -la .env` | Restreint la lecture du fichier de configuration sensible au seul propriétaire du service. | `chmod 600 .env && ls -la .env` → *-rw------- 1 ubuntu ubuntu 84 .env* |
| `curl -fsSG http://127.0.0.1:9090/api/v1/query --data-urlencode "query=..."` | Interroge l’API PromQL de Prometheus pour évaluer automatiquement les Golden Signals (taux 5xx, centile p95) d’un Canary. | `curl -fsSG http://127.0.0.1:9090/api/v1/query --data-urlencode 'query=rate(pulse_errors_total[5m])'` → *{"status":"success","data":{"result":[{"value":[1733500200,"0"]}]}}* |
| `sudo tc qdisc add dev lo root netem delay 250ms && sudo tc qdisc del dev lo root` | Injecte puis retire proprement 250 ms de latence réseau lors d’un Game Day Chaos Engineering en Staging pour tester vos timeouts. | `sudo tc qdisc show dev lo` → *qdisc netem 8001: root refcnt 2 limit 1000 delay 250ms (puis retour normal après del)* |

**Scénario concret — Interroger Prometheus (:9090) en ligne de commande (PromQL) pour vérifier le taux d’erreur :**

```bash
curl -fsSG http://127.0.0.1:9090/api/v1/query --data-urlencode 'query=up{job="pulse-order"}' | jq '.data.result[0].value'
# -> [ 1733500000, "1" ]  (1 = cible vivante et scrutée avec succès par Prometheus !)
```

## 1. Pourquoi Blue/Green, Nginx & Observabilité si je peux juste faire docker stop puis docker run en Prod ? — Les 4 Vrais « Pourquoi »

Arrivé au Jour 5, votre image Docker est construite, signée et prête dans le Registry. Question directe : « Pourquoi installer Nginx en Blue/Green, un Auto-Rollback et Prometheus/Grafana au lieu de simplement taper docker stop app && docker run app:2.0.0 sur le serveur de prod ? »

• POURQUOI N°1 — Zéro Coupure Utilisateur (Zero-Downtime) : faire docker stop puis docker run coupe votre service pendant 10 à 60 secondes (erreurs 502 Bad Gateway, paniers perdus, paiements interrompus). Avec Blue/Green + nginx -s reload, la bascule se fait sans perdre une seule requête HTTP !

• POURQUOI N°2 — Valider la v2 EN PRODUCTION Avant d'y Envoyer les Clients : le slot Vert (:8882) démarre et subit les vraies sondes /healthz et Smoke Tests pendant que 100 % des utilisateurs restent sereinement sur le slot Bleu (:8881). Si la v2 échoue ses sondes, aucun client ne l'aura jamais vue !

• POURQUOI N°3 — Revenir en Arrière en 1 Seconde (Rollback Instantané) : si un bug critique surgit 30 secondes après la bascule, rebuilder l'ancienne version prend 10 minutes de panique. Avec Blue/Green, l'ancien slot Bleu est déjà chaud en veille : 1 commande remet tout le trafic dessus en < 1 seconde !

• POURQUOI N°4 — Voir les Pannes AVANT vos Clients (Observabilité) : sans logs structurés, métriques Prometheus ni alertes Grafana, ce sont vos clients en colère qui vous apprennent que le site est lent ou saturé. En pratique, on distingue aussi Continuous Delivery (validation humaine avant bascule) et Continuous Deployment (bascule 100 % automatique), en séparant toujours Développement, Pré-production (Staging) et Production.

## 2. Architecture Réelle d’un Serveur Ubuntu de Production (Nginx + TLS + systemd/Docker)

Comment une vraie application web tourne-t-elle sur un serveur Ubuntu en production ? On n'expose presque jamais Python/Tornado directement sur le port 80/443 d'Internet. On place toujours un Reverse Proxy (comme Nginx) devant l'application :

• Nginx (ports 80 / 443) : C'est l'hôtesse d'accueil sécurisée. Elle chiffre la connexion HTTPS (certificat TLS Let's Encrypt), absorbe les attaques réseau, sert les fichiers statiques très vite, et redirige le trafic vers le port interne local de votre application (ex : 127.0.0.1:8881 pour le Slot Bleu ou 127.0.0.1:8882 pour le Slot Vert).

• Gestionnaire de processus (systemd ou Docker --restart unless-stopped) : Si vous lancez simplement python -m src.app dans un terminal, l'application meurt dès que vous fermez le terminal ou si la VM redémarre ! systemd (ou Docker) garantit que le service démarre automatiquement avec Ubuntu et redémarre tout seul en cas de crash.

```mermaid
flowchart LR
  CLIENT["Navigateur Client
(HTTPS :443)"] --> NGINX["Nginx Reverse Proxy
(TLS / Routage)"]
  NGINX -->|"Trafic Actif
(127.0.0.1:8881)"| BLUE["Conteneur Tornado Bleu
v1.1.0 (Docker)"]
  NGINX -.->|"Bascule Blue/Green
(127.0.0.1:8882)"| GREEN["Conteneur Tornado Vert
v2.0.0 (Candidate / Standby)"]
  BLUE --> DB[("Base de Données
& Cache")]
  GREEN --> DB
```

> *Architecture type sur VM Ubuntu : Nginx gère le HTTPS et aiguille le trafic entre les slots applicatifs.*

### Pourquoi sudo systemctl reload nginx (et JAMAIS restart) en production ?

systemctl restart nginx coupe brutalement le processus maître et interrompt toutes les connexions HTTP en cours (les utilisateurs voient une erreur réseau). Au contraire, sudo nginx -t && sudo systemctl reload nginx vérifie d'abord la syntaxe, lance de nouveaux workers avec la nouvelle configuration (ex: port 8882), et laisse les anciens workers finir proprement leurs requêtes en cours : 0 requête perdue !

### Activer HTTPS : Certificat Interne / PKI Entreprise (On-Premise Offline) vs Let’s Encrypt (Serveur Public)

En réseau interne / banque (Offline-First sans exposition Internet), on génère un certificat TLS signé par la PKI interne de l'entreprise (ou auto-signé en labo avec openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /etc/ssl/private/pulse.key -out /etc/ssl/certs/pulse.crt). Sur un serveur Ubuntu exposé sur Internet avec un nom de domaine public (ex: api.mon-entreprise.com), Let's Encrypt automatise le renouvellement tous les 90 jours : sudo apt install -y certbot python3-certbot-nginx && sudo certbot --nginx -d api.mon-entreprise.com.

## 3. Les 4 Stratégies de Déploiement sans coupure (Zero-Downtime)

Éteindre le serveur de production pendant 2 minutes pour copier la nouvelle version affiche une page d'erreur à vos clients. Les équipes DevOps choisissent l'une de ces 4 stratégies selon leur criticité :

```mermaid
flowchart LR
  USERS["Utilisateurs (100% Trafic)"] --> LB["Load Balancer / Nginx"]
  LB -->|"95% (Stable)"| BLUE["Slot Bleu : v1.1.0
(Version saine active)"]
  LB -->|"5% (Canary / Test)"| GREEN["Slot Vert : v2.0.0
(Nouvelle candidate)"]
  GREEN --> PROBE{"Sondes /healthz
& Métriques 5xx"}
  PROBE -->|"HTTP 200 & 0% erreur"| PROMOTE["Bascule 100% sur v2.0.0"]
  PROBE -->|"HTTP 503 ou pic d'erreurs"| ROLLBACK["Auto-Rollback : 100% reste sur v1.1.0"]
```

> *Déploiement progressif (Blue/Green & Canary) protégé par des sondes de santé et un retour arrière automatique.*

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **1. Recreate (Arrêt / Relance)** | On arrête complètement la v1, puis on démarre la v2 sur le même serveur. | Environnements de test/dev ou applications internes tolérant une courte coupure. |
| **2. Rolling Update (Progressif)** | On met à jour les serveurs un par un (serveur 1 -> v2, puis serveur 2 -> v2, etc.). | Stratégie par défaut sur Kubernetes / Cloud Run : zéro coupure et coût serveur constant. |
| **3. Blue / Green (Bleu / Vert)** | On démarre la v2 (Vert) en parallèle de la v1 (Bleu). Une fois vérifiée, Nginx bascule 100 % du trafic sur Vert instantanément. | Applications critiques (et déploiements sur VM Ubuntu + Nginx) nécessitant un rollback en 1 seconde. |
| **4. Canary Release (Canari)** | On redirige d’abord 5 % des utilisateurs vers la v2, puis 25 %, 50 % et 100 % si les taux d’erreur restent à 0 %. | Plateformes à fort trafic voulant limiter le rayon d’impact d’un bug imprévu. |

### Rollback Blue/Green #1 — Auto-Rollback AVANT la bascule (Sondes rouges)

Le script démarre la nouvelle version sur le slot inactif (ex : Vert :8882) et appelle GET /healthz + un Smoke Test POST /api/quote. Si la sonde renvoie HTTP 503 ou échoue, Nginx ne bascule jamais : le conteneur Vert défectueux est supprimé et 100 % des clients restent sereinement sur Bleu.

### Rollback Blue/Green #2 — Rollback Manuel INSTANTANÉ APRÈS la bascule (< 1 seconde)

Que faire si v2.0.0 passe les sondes /healthz, passe en production sur Vert, mais qu'un bug métier apparaît 5 minutes plus tard ? En vrai Blue/Green, on NE supprime PAS l'ancien slot Bleu tout de suite : on le garde actif en veille (« Warm Standby »). Un simple script ./scripts/rollback-blue-green.sh rebasculera Nginx vers Bleu en moins d'une seconde, sans rien reconstruire ni redémarrer.

## 4. Sondes (/healthz), Migrations SQL sans coupure & Configuration 12-Factor

Trois détails techniques font la différence entre un déploiement amateur et une mise en production professionnelle :

### Sondes Readiness (/readyz ou /healthz), Liveness & Smoke Tests

Avant d'envoyer le moindre utilisateur, le script de déploiement interroge GET /healthz (Readiness : base et cache prêts -> HTTP 200) puis lance 2 ou 3 Smoke Tests critiques. Si une sonde renvoie HTTP 503, la bascule est annulée automatiquement (Auto-Rollback).

### Le piège des Migrations de Base de Données (Règle « Expand-and-Contract »)

Pendant un déploiement Blue/Green ou Rolling Update, v1 et v2 tournent EN MÊME TEMPS sur la même base de données ! Si la v2 supprime ou renomme immédiatement une colonne SQL encore lue par la v1, tous les utilisateurs sur la v1 plantent. La règle d'or : (1) Ajoutez la nouvelle colonne sans toucher à l'ancienne (Expand), (2) Déployez la v2, (3) Supprimez l'ancienne colonne dans un déploiement ultérieur une fois la v1 éteinte (Contract).

### Configuration & Secrets en Production (Méthode 12-Factor App)

Le code source ne contient jamais d'adresse IP de production ni de mot de passe. Sur Ubuntu, la configuration vit dans des variables d'environnement ou un fichier .env protégé par des permissions Linux strictes (chmod 600 .env, lisible uniquement par l'utilisateur du service) ou dans un coffre-fort dédié.

## 5. Les 3 Piliers de l’Observabilité, SLI/SLO & Culture Post-Mortem sans Blâme

Conduire une voiture sans compteur de vitesse ni voyant moteur serait imprudent. En production, l'observabilité est votre tableau de bord et repose sur 3 piliers complémentaires :

| Notion | Image simple | Rôle concret |
| :--- | :--- | :--- |
| **1. Logs (Journaux)** | La boîte noire / journal de bord | Lignes datées et structurées (JSON) décrivant chaque erreur précise (consultées via journalctl ou docker logs). |
| **2. Métriques (Indicateurs)** | Les compteurs du tableau de bord | Courbes chiffrées mesurées en continu : CPU %, RAM %, requêtes/sec, taux d’erreur HTTP 5xx et temps de réponse p95 (ex : Prometheus / Grafana). |
| **3. Traces distribuées** | Le suivi GPS d’un colis | Suit une seule requête de bout en bout (Nginx -> API -> Service Paiement -> PostgreSQL) pour voir exactement où elle perd 800 ms. |

### SLI, SLO et Alerting intelligent

Un SLI (Indicator) est la mesure réelle (ex : 99,94 % de requêtes HTTP réussies ce mois-ci). Un SLO (Objective) est la promesse interne de l'équipe (ex : >= 99,9 %). On configure les alertes sur les symptômes vécus par les clients (taux d'erreur 5xx > 1 % pendant 2 min) plutôt que de réveiller l'équipe pour un pic CPU temporaire sans impact.

### Culture DevOps : le Post-Mortem sans blâme (Blameless Post-Mortem)

Quand une panne survient en production, une équipe DevOps mature ne cherche jamais « qui est le coupable ? ». Elle rédige un Post-Mortem factuel (chronologie, cause racine, impact) pour répondre à une seule question : « Quel test automatique, quelle sonde ou quelle protection manquait dans notre pipeline pour rendre cette erreur humaine impossible à l'avenir ? ».

## 6. Idées Reçues & Erreurs Classiques de Débutant en Mise en Production, SQL, Rollback & Observabilité

La mise en production est le moment de vérité où chaque fausse croyance se paie immédiatement devant de vrais utilisateurs : croire qu'un conteneur « Up » est sain, penser que Blue/Green isole magiquement la base de données SQL, se fier à une latence moyenne flatteuse ou dépanner à la main en SSH directement sur le serveur.

Clarifions les 8 idées reçues les plus répandues sur le Déploiement Continu et l'Observabilité SRE, ainsi que les 8 erreurs classiques de débutant en production :

> **La Checklist Pré-Bascule en 4 Points d’un Ingénieur SRE**
> Avant que votre script ne recharge Nginx vers le nouveau slot : (1) le nouveau conteneur répond HTTP 200 sur sa sonde Readiness interne, (2) un Smoke Test métier réel (calcul de panier) renvoie le JSON attendu, (3) nginx -t valide la configuration à 100 %, et (4) l'ancien slot reste chaud (Warm Standby) prêt pour un rollback en moins d'une seconde.

```mermaid
flowchart TD
  subgraph DANGER["PIÈGE CLASSIQUE : Blue/Green avec migration SQL destructrice"]
    B1["Slot Bleu (v1.0 active)
Lit la colonne price_ht"] --> DB1[("Base SQL UNIQUE
Si v2 renomme price_ht -> amount_ht :
Bleu CRASHE & Rollback IMPOSSIBLE !")]
    G1["Slot Vert (v2.0)
Exécute RENAME COLUMN"] --> DB1
  end
  subgraph SAFE["MÉTHODE SÛRE : Expand & Contract en 3 étapes sans coupure"]
    E1["1. Expand : Ajouter amount_ht
(garder price_ht synchronisée)"] --> E2["2. Basculer trafic vers v2.0
(Rollback vers v1.0 reste 100% possible !)"] --> E3["3. Contract (J+7) : Supprimer price_ht
une fois v1.0 définitivement retirée"]
  end
```

> *Pourquoi Blue/Green ne dispense jamais d’une stratégie SQL rétro-compatible (Expand & Contract) sur une base de données partagée.*

### Vrai / Faux — Déconstruire les idées reçues & fausses croyances

| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |
| :--- | :--- | :--- |
| **« Continuous Delivery et Continuous Deployment veulent dire exactement la même chose (CD) »** | En Continuous Delivery (Livraison Continue), chaque version validée est prête à partir, mais un humain décide du moment de la bascule en production (standard bancaire/industriel). En Continuous Deployment, 100 % des commits verts sur main partent automatiquement en production sans clic humain. | Maîtrisez d’abord le Continuous Delivery (déploiement automatisé en 1 commande fiable + rollback < 1s) avant d’automatiser le déclenchement. |
| **« Une route /healthz qui renvoie return {"status": "ok"} suffit à prouver que l’app fonctionne »** | Une sonde superficielle prouve seulement que Python n’a pas crashé (Liveness). Si la connexion PostgreSQL est rompue ou le disque plein, /healthz renvoie quand même 200 OK : Nginx route alors 100 % des clients vers une instance qui leur renvoie HTTP 500 ! | Distinguez Liveness (processus vivant) et Readiness (/readyz ou /healthz vérifiant la connectivité réelle aux dépendances critiques). |
| **« Avec le déploiement Blue/Green, je peux modifier librement mes colonnes SQL sans coupure »** | Blue (v1) et Green (v2) sont deux conteneurs applicatifs distincts, mais ils lisent et écrivent dans LA MÊME base de données SQL ! Si Green supprime ou renomme une colonne encore utilisée par Blue, Blue plante immédiatement et tout Rollback devient impossible. | Appliquez toujours le patron Expand & Contract en 3 déploiements : 1) Ajouter la colonne compatible, 2) Basculer le code v2, 3) Nettoyer plus tard. |
| **« Un Rollback Blue/Green en 1 seconde annule 100 % des effets d’une mauvaise mise en production »** | Rebasculer Nginx vers Blue remet instantanément l’ancien CODE en service, mais ne rembobine PAS les lignes SQL corrompues écrites par Green pendant 4 minutes, ni les e-mails ou paiements déjà déclenchés ! | Combinez un Smoke Test métier avant bascule, un Canary progressif (5 % du trafic) et des migrations de données non destructrices. |
| **« Garantir 99 % de disponibilité (SLA/SLO), c’est déjà l’excellence opérationnelle ! »** | Faites le calcul : 99 % de disponibilité autorise 3,65 jours complets de panne totale par an (plus de 7 heures par mois) ! En ingénierie SRE, 99,9 % = 43 min/mois, et 99,99 % ne tolère que 4 minutes et 22 secondes d’indisponibilité par mois. | Mesurez votre vrai SLI (taux de requêtes réussies hors 5xx) et éliminez toute coupure planifiée grâce au Blue/Green. |
| **« Notre temps de réponse moyen est de 45 ms, donc tous nos utilisateurs ont un site rapide »** | La moyenne écrase les extrêmes : si 95 % des requêtes répondent en 10 ms mais que les 5 % de clients validant un gros panier subissent un timeout de 10 000 ms, la moyenne affiche un rassurant ~500 ms alors que vos meilleurs clients abandonnent leur achat ! | En observabilité Prometheus/Grafana, pilotez toujours les centiles p95 et p99 (histogram_quantile), jamais la simple moyenne. |
| **« Générer des gigaoctets de logs texte dans un fichier, c’est faire de l’Observabilité »** | À 3h du matin pendant un incident critique, fouiller 40 Go de texte libre non structuré ralentit le diagnostic (MTTR). Les logs seuls ne donnent ni la tendance globale ni la latence inter-services. | Unissez les 3 piliers : Métriques Prometheus (alerter sur le symptôme), Logs JSON structurés avec request_id (comprendre la cause) et Traces. |
| **« Corriger vite un fichier de config en SSH direct sur la prod fait gagner du temps »** | C’est le piège du serveur « Flocon de Neige » (Configuration Drift) : la rustine manuelle n’existe pas dans Git. Deux semaines plus tard, le prochain playbook Ansible ou déploiement écrase votre rustine et rallume exactement la même panne ! | En urgence : Rollback < 1s d’abord, puis toute modification passe exclusivement par Git -> Pipeline CI -> Ansible / ArgoCD. |

### Erreurs classiques de débutant en pratique

| Erreur de débutant (À bannir) | Danger réel sous le capot | Réflexe d’Ingénieur Conscient |
| :--- | :--- | :--- |
| `sudo systemctl restart nginx ; en pleine journée` | Tue immédiatement les workers Nginx actifs et coupe au milieu les connexions HTTPS, paiements et téléchargements des clients présents. | `sudo nginx -t && ; sudo systemctl reload nginx` |
| `docker stop app && ; docker run app:v2` | Crée un trou noir de 5 à 30 secondes à chaque livraison : tous les clients voient une erreur 502 Bad Gateway pendant que Python redémarre. | `Démarrer le slot inactif (:8882), ; tester /healthz, puis reload Nginx` |
| `« docker ps affiche Up, ; donc la mise en prod est réussie ! »` | Un conteneur peut être « Up 10 minutes » dans docker ps alors que l'event-loop Tornado est gelée ou renvoie HTTP 500 sur chaque appel métier. | `curl -fsS http://127.0.0.1:8882/healthz ; + Smoke Test POST /api/quote` |
| `Basculer Nginx sur Green ; ET détruire Blue à la même seconde` | Si un bug subtil n'apparaît que sous le trafic réel 3 minutes après la bascule, vous avez détruit votre canot de sauvetage : il faut reconstruire en panique ! | `Garder l’ancien slot Blue en veille ; (Warm Standby) pour un Rollback < 1s` |
| `DROP COLUMN / RENAME COLUMN ; en même temps que le déploiement v2` | Casse instantanément les instances v1 encore actives et empêche tout retour arrière vers v1 car la colonne attendue par v1 n'existe plus ! | `Migration SQL Expand & Contract : ; ajouter d’abord, supprimer au sprint suivant` |
| `Stocker une base SQLite ou ; des factures PDF dans le conteneur Blue` | À la bascule Blue -> Green, le conteneur Green repart d'un système de fichiers neuf : toutes les commandes enregistrées dans Blue semblent avoir disparu ! | `Applications Stateless + base externe ; ou Volume partagé hors conteneur` |
| `proxy_pass Nginx sans en-têtes ; X-Forwarded-For / X-Real-IP` | Tornado croit que 100 % des visiteurs ont l'adresse IP 127.0.0.1 (celle de Nginx) : vos journaux d'audit sécurité et votre anti-brute-force deviennent aveugles. | `proxy_set_header Host $host; ; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;` |
| `Chercher « qui a cassé la prod » ; après un incident` | La culture de la peur pousse les ingénieurs à cacher les alertes et à ne plus oser déployer le vendredi ni le lundi (gel permanent). | `Post-Mortem sans blâme (Blameless) : ; ajouter le test/sonde qui manquait au pipeline` |

**Vérifications SRE avant et après bascule en production (Sonde + Syntaxe Nginx + Rollback < 1s) :**

```nginx
# 1. Tester le nouveau slot Vert en interne AVANT d'exposer le moindre client réel :
curl -fsS http://127.0.0.1:8882/healthz && echo " -> Slot Vert SAIN"

# 2. Vérifier la syntaxe Nginx puis recharger les workers avec ZÉRO connexion coupée :
sudo nginx -t && sudo systemctl reload nginx

# 3. En cas d'alerte 5xx sur Prometheus/Grafana : Rollback instantané (< 1s) vers le slot Bleu resté en veille :
./scripts/rollback-blue-green.sh
```

## 7. Passer de 1 à 100 Serveurs On-Premise : Ansible, ArgoCD (GitOps) & Prometheus / Grafana

Votre script Bash deploy-blue-green.sh fonctionne parfaitement sur 1 serveur Ubuntu. En entreprise, trois outils souverains prennent le relais pour industrialiser la production :

• Ansible (Déploiement SSH sans agent) : Exécute vos déploiements Nginx/Docker en parallèle sur 50 serveurs Ubuntu via SSH de façon idempotente (Templates Jinja2 + Handlers Nginx + chiffrement ansible-vault).

• ArgoCD (GitOps sur Kubernetes / k3s / Minikube) : Surveille votre dépôt Git interne et synchronise automatiquement vos manifests k8s/ avec auto-réparation (Self-Heal).

• Prometheus + Grafana + Loki (Observabilité 100 % locale) : Remplace Datadog/CloudWatch en collectant les métriques (/metrics), déclenchant de vraies alertes (alerts.yml) et centralisant tous les logs conteneurs.

> **Bouquet Final du TP Jour 5 & Ateliers Dédiés**
> Les Étapes 6 et 7 du TP Jour 5 couronnent le bootcamp en lançant votre supervision Prometheus + Grafana (:9090 / :3001) et votre premier déploiement Ansible. Retrouvez les sessions complètes 4h00 dans Addendum -> 5. Stack On-Premise -> 5. Ansible & ArgoCD et 6. Prometheus & Grafana.

## 8. Progressive Delivery (Blue/Green, Canary, Rolling, Shadow), les 4 Métriques DORA, Golden Signals & Chaos Engineering

Comment les plateformes critiques livrent-elles plusieurs fois par jour tout en réduisant leur nombre de pannes ? Elles pratiquent le Progressive Delivery (livraison progressive pilotée par les métriques) en choisissant la stratégie adaptée au rayon d'impact (Blast Radius) acceptable : le Rolling Update remplace les instances une par une à coût matériel constant ; le Blue/Green double temporairement la capacité pour une bascule atomique et un rollback en moins d'une seconde ; le Canary pondéré expose d'abord la nouvelle version à 5 % puis 25 % et 100 % du trafic réel sous surveillance automatique ; et le Shadow Traffic (Traffic Mirroring / Dark Launch) duplique silencieusement en arrière-plan une copie du trafic réel de v1 vers v2 sans jamais renvoyer la réponse de v2 au client — idéal pour mesurer la tenue en charge d'un nouveau moteur de calcul PulseOrder avec zéro risque client !

Pour mesurer objectivement la performance d'une organisation DevOps sans tomber dans des indicateurs vaniteux (comme le nombre de lignes de code), le programme de recherche DORA (DevOps Research and Assessment) a établi les 4 métriques scientifiques de référence mondiale : deux métriques de vélocité — (1) Deployment Frequency (fréquence de mise en production) et (2) Lead Time for Changes (délai entre un commit et son exécution en production) — équilibrées par deux métriques de stabilité — (3) Change Failure Rate (CFR : pourcentage de déploiements causant un incident ou rollback) et (4) Mean Time To Restore / Failed Deployment Recovery Time (MTTR : temps moyen pour restaurer le service). En parallèle, en exploitation temps réel, l'ingénierie SRE Google surveille chaque service à travers les 4 Signaux d'Or (Golden Signals) : Latency (temps de réponse p95/p99 en séparant succès et erreurs !), Traffic (requêtes/seconde), Errors (taux HTTP 5xx ou réponses métier invalides) et Saturation (taux de remplissage RAM, CPU, pool de connexions SQL ou file d'attente Tornado).

Enfin, un système distribué robuste ne suppose jamais que le réseau est parfait : si un service partenaire ralentit pendant un Canary et que chaque worker Tornado réessaie 5 fois immédiatement à 0 ms d'intervalle, vous déclenchez vous-même une Tempête de Retries (Retry Storm / Thundering Herd) qui achève tout le système ! On protège donc chaque appel externe par trois mécanismes : un Timeout strict, un Backoff Exponentiel avec Jitter aléatoire (étaler les réessais : 200ms + aléa, 400ms + aléa, 800ms + aléa) et un Circuit Breaker (Disjoncteur qui s'ouvre immédiatement en échec rapide Fail-Fast dès que l'aval dépasse un seuil d'erreur, puis teste sa guérison en Half-Open). Et pour vérifier que ces protections fonctionnent AVANT une vraie crise, le Chaos Engineering organise des Game Days encadrés (en Staging d'abord, avec hypothèse d'état stable et bouton d'arrêt immédiat) où l'on injecte volontairement 250 ms de latence ou la perte d'un conteneur.

> **Gouvernance par le Budget d’Erreur SLO : quand accélérer vs quand geler les nouvelles fonctionnalités**
> Si votre objectif SLO est de 99,9 % de requêtes réussies sur 30 jours (43 200 minutes), votre équipe dispose d'un « Budget d'Erreur » mensuel de 0,1 % (soit l'équivalent de 43,2 minutes d'indisponibilité). Tant que le budget est positif, l'équipe déploie fréquemment en Canary. Si deux incidents consomment 100 % du budget avant la fin du mois, la règle SRE est mathématique et sans dispute : gel temporaire des nouvelles fonctionnalités (hors sécurité) jusqu'à ce que les tests de contrat, le Circuit Breaker et l'auto-rollback soient renforcés !

```mermaid
flowchart LR
  TRAF["Trafic Clients (100%)"] --> NGX["Nginx Canary (split_clients / weight)"]
  NGX -->|"90% Stable"| BLUE["PulseOrder v1.1 (Bleu :8881)"]
  NGX -->|"10% Canary"| GREEN["PulseOrder v2.0 (Vert :8882)"]
  NGX -.->|"Copie asynchrone (0 impact client)"| SHAD["Shadow / Mirror (Test charge lecture)"]
  GREEN --> GOLD{"4 Golden Signals
Latence p99 · Trafic · Erreurs 5xx · Saturation"}
  GOLD -->|"SLO respecté (0% 5xx, p99 < 150ms)"| FULL["Promotion Progressive : 10% -> 50% -> 100%"]
  GOLD -->|"Pic 5xx ou Saturation : Circuit Breaker"| ZERO["Poids Canary = 0% + Reload Nginx (< 1s -> MTTR Élite)"]
```

> *Architecture Progressive Delivery combinant routage Canary pondéré, Traffic Mirroring, surveillance des 4 Golden Signals et coupure instantanée préservant le MTTR DORA.*

### Vrai / Faux — Déconstruire les idées reçues & fausses croyances

| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |
| :--- | :--- | :--- |
| **« Pour baisser notre taux d’échec (Change Failure Rate DORA), il suffit de déployer moins souvent (une fois par mois) »** | Les données DORA sur des milliers d’équipes prouvent l’exact opposé : retenir 1 mois de changements crée un déploiement géant à très haut risque qui explose le Change Failure Rate ET allonge le MTTR car on ne sait plus quel commit parmi 300 est coupable ! | Livrez de petits lots quotidiens en Canary : un petit changement isolé est trivial à diagnostiquer et à annuler en < 1 seconde. |
| **« Ajouter 5 réessais immédiats (retries sans délai) rend automatiquement un appel HTTP plus fiable »** | Si le service aval est saturé (CPU 100 %), 5 retries synchrones immédiats multiplient instantanément sa charge entrante par 5 (Retry Storm) : vous empêchez le service de récupérer et saturez vos propres workers Tornado ! | Associez toujours : Timeout court + max 2 ou 3 retries avec Backoff Exponentiel + Jitter aléatoire + Circuit Breaker. |
| **« Le Chaos Engineering consiste à éteindre des serveurs au hasard le vendredi en production sans prévenir »** | Tuer des machines à l’aveugle sans observabilité ni filet d’arrêt n’est pas de l’ingénierie, c’est du sabotage ! Le Chaos Engineering suit une méthode scientifique stricte : hypothèse mesurable, rayon d’impact minimal (Staging d’abord) et arrêt automatique. | Commencez vos Game Days en Staging avec des métriques Prometheus sous les yeux et une commande d’annulation immédiate prête. |

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **Rolling Update (Remplacement Nœud par Nœud)** | Remplace progressivement les réplicas v1 par v2 (ex: maxUnavailable=0, maxSurge=1 sur Kubernetes) sans doubler tout le parc. | Mises à jour courantes rétro-compatibles sur cluster Kubernetes, mais rollback plus lent qu’un switch Blue/Green. |
| **Blue / Green (Double Environnement Actif/Veille)** | Démarre 100 % de la capacité v2 à côté de v1, valide les Smoke Tests en privé, puis bascule tout le routeur d’un coup. | Quand on exige zéro coexistence prolongée v1/v2 pour les clients et un retour arrière garanti en moins d’une seconde. |
| **Canary Release Pondéré (1% -> 10% -> 50% -> 100%)** | Expose uniquement une petite fraction du trafic réel à v2 et compare ses Golden Signals (p99, 5xx) à la ligne de base v1. | Changements à fort enjeu sur API à haut trafic : limite le Blast Radius d’une régression imprévue à quelques pourcents. |
| **Shadow / Traffic Mirroring (Duplication silencieuse)** | Le proxy envoie une copie asynchrone des requêtes réelles vers v2 et ignore la réponse de v2 côté client. | Idéal pour valider la performance réelle d’un nouvel algorithme en lecture (attention : désactiver écritures/paiements réels en Shadow !). |

### Les 4 Repères DORA Niveau Élite / Haute Performance à retenir

Une équipe de niveau Élite/Haute Performance atteint simultanément : (1) Deployment Frequency : à la demande (plusieurs déploiements par jour), (2) Lead Time for Changes : moins d'une journée (voire moins d'une heure du commit à la prod), (3) Change Failure Rate : inférieur à 5–15 %, et (4) Recovery Time (MTTR) : moins d'une heure (et moins d'une minute grâce à l'auto-rollback Blue/Green ou Canary).

**Configuration Nginx de Canary Pondéré (90 % Stable Blue :8881 / 10 % Canary Green :8882) avec Upstream Weights :**

```nginx
upstream pulse_order_canary_pool {
    # 90% des requêtes vont sur la version stable v1.1 (Slot Bleu)
    server 127.0.0.1:8881 weight=90 max_fails=2 fail_timeout=5s;
    # 10% des requêtes testent la candidate v2.0 (Slot Vert) + éjection auto si 2 échecs !
    server 127.0.0.1:8882 weight=10 max_fails=2 fail_timeout=5s;
    keepalive 32;
}

# Alternative déterministe par client/requête avec split_clients (même utilisateur = même version) :
split_clients "${remote_addr}${http_x_user_session}" $pulse_target_slot {
    10%     127.0.0.1:8882;
    *       127.0.0.1:8881;
}

server {
    listen 80;
    server_name pulse.interne;

    location / {
        proxy_http_version 1.1;
        proxy_connect_timeout 2s;
        proxy_read_timeout 5s;
        proxy_set_header Host $host;
        proxy_set_header X-Request-ID $request_id;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_pass http://pulse_order_canary_pool;
    }
}
```

**Échantillonner la répartition Canary en ligne de commande & Couper le Canary en < 1 seconde :**

```bash
# 1. Valider la configuration Nginx Canary et recharger les workers à chaud (0 coupure) :
sudo nginx -t && sudo systemctl reload nginx

# 2. Envoyer 20 requêtes sur /healthz et compter la répartition réelle Blue (v1.1.0) vs Green (v2.0.0) :
for i in $(seq 1 20); do curl -fsS http://127.0.0.1/healthz; echo ""; done | sort | uniq -c

# 3. Coupure d'urgence Canary (< 1s) si le Golden Signal d'erreurs 5xx dépasse le seuil SLO :
./scripts/rollback-blue-green.sh
```

## Matrice de Diagnostic & Dépannage

| Symptôme / Erreur | Cause probable | Action corrective |
| :--- | :--- | :--- |
| `HTTP 503 Service Unavailable sur /healthz au déploiement` | La nouvelle version a démarré, mais une dépendance critique (base de données, cache ou variable d'environnement) n'est pas prête. | Laissez le Rollback automatique protéger la prod, puis consultez les logs applicatifs (docker logs / journalctl) pour corriger le démarrage. |
| `HTTP 502 Bad Gateway renvoyé par Nginx / Reverse Proxy` | Le serveur applicatif écoute sur le mauvais port (ou sur 127.0.0.1 au lieu de 0.0.0.0 dans un conteneur) ou a crashé immédiatement. | Vérifiez la variable PORT, le bind réseau dans Nginx (proxy_pass) et les logs de démarrage. |
| `Erreurs SQL « column does not exist » sur la v1 pendant la mise à jour` | Une migration destructive a renommé ou supprimé une colonne alors que des instances v1 servaient encore des requêtes. | Appliquez toujours la méthode Expand-and-Contract (migrations rétrocompatibles en deux temps). |
| `Faut-il faire un Rollback ou un Hotfix en cas d’incident actif ?` | Un bug critique touche déjà les utilisateurs en production. | Règle DevOps : faites d’abord un Rollback immédiat pour rétablir le service en quelques secondes, puis prenez le temps de coder, tester et redéployer le correctif (Hotfix) sereinement. |
