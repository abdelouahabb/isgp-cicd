# Addendum 3 : Fondamentaux Linux, Réseau, SSH, systemd & Docker Compose

Les outils compagnons indispensables sur toute VM Ubuntu de production :

1. **Permissions Linux** : `chmod 600 .env` (secrets), `chmod 644 fichier.txt` (lecture publique), `chmod 755 script.sh` (exécutable), `chown -R user:group dossier/`.
2. **Ports & Processus** : `ss -tulpn` (voir qui écoute sur le port 80 ou 8888), `ps aux | grep python`, `htop`, `df -h` (disque), `free -h` (RAM).
3. **Services `systemd` & Journaux** : `sudo systemctl status/restart/reload/enable <service>`, `sudo journalctl -u nginx -f --lines=50`.
4. **Réseau & Pare-feu UFW** : `ip a`, `curl -iv http://...`, `sudo ufw allow 22/tcp && sudo ufw allow 80/tcp && sudo ufw allow 443/tcp && sudo ufw status`.
5. **Docker Compose (`docker-compose.yml`)** : Démarrer plusieurs services reliés (Tornado + Redis + Nginx) avec `docker compose up -d` et `docker compose logs -f`.
