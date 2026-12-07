# Addendum 3 — Survie Linux, Réseau, systemd & Docker Compose

Pour être à l'aise sur une VM Ubuntu en entreprise, voici la boîte à outils système, permissions octales, réseau, SSH et Docker Compose qui accompagne les 5 jours du bootcamp.

## 1. Concepts Fondamentaux Linux & Réseau

### Comprendre les permissions Linux en 30 secondes (La règle 4 / 2 / 1)

Chaque fichier Linux possède 3 groupes de droits : Propriétaire (User), Groupe (Group) et Autres (Others). Chaque chiffre octal est simplement la somme de : 4 = Lire (r), 2 = Écrire (w), 1 = Exécuter (x). Exemple : 6 = 4+2 (rw-), 7 = 4+2+1 (rwx). Donc chmod 600 .env = rw------- (seul le propriétaire lit/écrit, obligatoire pour les secrets et clés SSH), chmod 644 = rw-r--r-- (fichiers texte normaux), chmod 755 = rwxr-xr-x (scripts exécutables).

### systemd & Ports TCP (127.0.0.1 vs 0.0.0.0)

Sur Ubuntu, systemd (PID 1) démarre et surveille les services système (nginx, docker, ssh). Utilisez toujours « systemctl reload » (rechargement sans coupure) plutôt que « restart » en production. Côté réseau, écouter sur 127.0.0.1 signifie « accessible uniquement depuis cette VM » (idéal pour vos conteneurs Tornado derrière Nginx), tandis que 0.0.0.0 signifie « accessible sur toutes les interfaces réseau ».

## 1. Permissions Linux & Propriétaires (chmod / chown)

| Commande | Rôle |
| :--- | :--- |
| `chmod 600 .env` | Lecture/écriture UNIQUEMENT pour le propriétaire (obligatoire pour clés SSH ~/.ssh/id_ed25519 et fichiers .env). |
| `chmod 644 fichier.txt` | Propriétaire en lecture/écriture, autres utilisateurs en lecture seule. |
| `chmod 755 script.sh` | Script exécutable (équivalent courant de chmod +x). |
| `sudo chown -R $USER:$USER dossier/` | Rendre la propriété d’un dossier entier à votre utilisateur. |

## 2. Diagnostic Processus, Ports, Disque & Services systemd

| Commande | Rôle |
| :--- | :--- |
| `sudo ss -tulpn` | Affiche TOUS les ports TCP/UDP ouverts et quel programme écoute dessus (indispensable quand un port est déjà pris !). |
| `ps aux \| grep python` | Lister les processus Python/Tornado en cours d’exécution et leur PID. |
| `df -h && free -h` | Vérifier l’espace disque disponible (df) et la mémoire RAM libre (free). |
| `sudo systemctl status nginx` | Vérifier l’état d’un service Linux (ou start / stop / restart / reload / enable). |
| `sudo journalctl -u nginx -n 50 --no-pager` | Lire les 50 dernières lignes de journaux système d’un service. |

## 3. Réseau, Pare-feu UFW & Transferts SSH

| Commande | Rôle |
| :--- | :--- |
| `ip -brief address` | Afficher rapidement l’adresse IP de votre VM Ubuntu (ex: pour y accéder depuis Windows). |
| `curl -iv http://127.0.0.1/healthz` | Inspecter les en-têtes HTTP complets, le code de statut et les redirections. |
| `sudo ufw allow 22/tcp && sudo ufw allow 80/tcp && sudo ufw enable` | Activer le pare-feu Ubuntu en n’autorisant que SSH (22) et HTTP (80). |
| `scp dist/app.tar.gz user@IP_VM:/tmp/` | Copier un fichier de manière chiffrée vers un serveur distant via SSH. |

## Exemple Complet `docker-compose.yml`

```yaml
# docker-compose.yml — Lancer Tornado + Nginx ensemble en une commande (docker compose up -d)
services:
  tornado-api:
    build: .
    image: pulse-order-tornado:1.0.0
    restart: unless-stopped
    environment:
      - APP_VERSION=1.0.0
      - CACHE_READY=true
    ports:
      - "127.0.0.1:8888:8888"

  reverse-proxy:
    image: nginx:1.27-alpine
    restart: unless-stopped
    depends_on:
      - tornado-api
    ports:
      - "8085:80"
```
