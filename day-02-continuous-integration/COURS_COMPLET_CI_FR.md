# Cours Complet Jour 2 — Intégration Continue, Ruff, Pytest, SonarQube & Proxy Nexus

## Définitions, Fondations & Acronymes du Jour 2

| Terme / Acronyme | Analogie | Définition |
| :--- | :--- | :--- |
| **Air-Gapped (Réseau Isolé)** | Salle blanche coupée d’Internet | Environnement physique ou logique totalement coupé d’Internet public (banque, défense, industrie), imposant des dépôts miroirs internes (Nexus, Harbor, base CVE Trivy locale). |
| **API (Application Programming Interface)** | Menu contractuel entre deux logiciels | Contrat d’interface standardisé permettant à deux logiciels de communiquer (ex : requêtes HTTP JSON sur /api/quote). |
| **Assertion (assert)** | La vérification du résultat attendu | Instruction dans un test qui compare la valeur réelle calculée par votre code à la valeur attendue (ex : assert total == 129.6). Si l’égalité est fausse, le test passe immédiatement au ROUGE. |
| **AST (Abstract Syntax Tree)** | Radiographie grammaticale du code | Représentation en arbre de votre code source utilisée par les linters (Ruff, Bandit) pour détecter bugs et failles sans exécuter le programme. |
| **Bandit (Scanner SAST Python)** | Inspecteur sécurité qui radiographie votre code Python avant exécution | Outil open-source d’analyse statique de sécurité (SAST, maintenu par la PyCQA) dédié à Python. Sans jamais exécuter votre programme, Bandit parcourt l’AST de votre code (bandit -r src/ -ll) pour bloquer les failles classiques (règles B1xx à B7xx : mot de passe en dur B105, eval() B307, injection SQL B608, subprocess shell=True B602, MD5 faible) en classant chaque alerte par Sévérité et Confiance. Contrairement à Ruff (qualité/syntaxe) et pip-audit (CVE des paquets tiers), Bandit audite uniquement la sécurité de VOTRE code. |
| **BDD (Behavior-Driven Development)** | Scénario métier en langage naturel | Méthode de conception décrivant les comportements attendus d’un logiciel sous forme de scénarios lisibles par tous (Étant donné / Quand / Alors). |
| **CI (Continuous Integration)** | Banc d’essai automatique à chaque commit | Intégration Continue : pratique consistant à fusionner fréquemment le code en lançant automatiquement lint, sécurité et tests dans un environnement vierge. |
| **Contract Testing (Tests de Contrat API)** | Gabarit officiel garantissant que prise et fiche s’emboîtent | Vérification automatisée en CI qu’un producteur d’API (ex : PulseOrder) et ses consommateurs respectent strictement le même schéma JSON / OpenAPI (types, champs requis, codes HTTP), empêchant les ruptures silencieuses masquées par les Mocks. |
| **Couverture de Code (Coverage)** | Le surligneur des lignes réellement testées | Pourcentage des lignes et embranchements logiques (if / else) de votre code source effectivement parcourus pendant l’exécution des tests (notre seuil CI exige >= 80 %). |
| **CVE / CVSS** | Numéro de faille + note de gravité 0 à 10 | Identifiant mondial officiel d’une faille de sécurité publique (Common Vulnerabilities and Exposures) accompagné d’une note de gravité de 0 à 10 (CVSS). |
| **DAST (Dynamic Application Security Testing)** | Tester les serrures en conditions réelles | Audit sécurité boîte noire testant l’application en train de tourner (requêtes HTTP réelles) pour débusquer failles d’authentification ou injections. |
| **Dependency Confusion & Typosquatting** | Faux paquet piégé au nom quasi identique sur un dépôt public | Attaques Supply-Chain où un attaquant publie sur PyPI ou npm un paquet malveillant imitant une faute de frappe (typosquatting) ou portant le nom d’une bibliothèque interne avec un numéro de version supérieur (dependency confusion). |
| **Dette Technique** | Intérêts cachés sur des raccourcis de code | Coût de maintenance accumulé lorsqu’on choisit des solutions rapides non testées ou dupliquées, mesuré en jours-homme par SonarQube. |
| **DevSecOps** | Sécurité intégrée dès la chaîne de montage | Intégration native et automatisée de la sécurité à chaque étape du cycle DevOps (du premier commit jusqu’à la surveillance en production). |
| **E2E (End-to-End Testing)** | Essai routier complet de la voiture | Tests de bout en bout validant un parcours utilisateur complet à travers toute la chaîne (interface, API, base de données). |
| **Fail-Fast** | Arrêt d’urgence sur une chaîne d’usine | Arrêter immédiatement un pipeline dès la première erreur (code de sortie != 0) pour alerter vite et économiser des ressources. |
| **Fixture (@pytest.fixture)** | Le plateau d’ingrédients neuf avant chaque recette | Fonction réutilisable qui prépare un jeu de données propre (ex : un panier client) avant chaque test afin qu’aucun test ne pollue le suivant. |
| **GitHub Flow** | Une seule branche main sacrée + petites branches courtes | Flux Git léger centré sur une unique branche main toujours déployable : toute évolution naît dans une branche courte (< 24-48h), passe la CI automatisée et une Pull Request relue, puis est fusionnée et déployée aussitôt. |
| **HTTP (GET / POST) & Codes Statut** | Langage du Web & météo numérique | GET lit une ressource, POST envoie des données. Codes : 200 = OK ; 400 = requête invalide ; 401/403 = non authentifié / interdit ; 404 = introuvable ; 500 = bug serveur ; 502/503 = passerelle / service indisponible. |
| **JSON vs YAML** | Format machines strict vs fiche structurée par espaces | JSON ({ "cle": "valeur" }) est le format universel des API web. YAML utilise strictement l’indentation par espaces (jamais de tabulation) pour les pipelines CI/CD, Ansible et Kubernetes. |
| **Linter & Formateur (ex : Ruff)** | Correcteur grammatical & mise en page auto | Le Linter relit le code sans le lancer pour détecter fautes de syntaxe, imports morts ou variables inconnues ; le Formateur aligne automatiquement le style pour éviter les débats en revue. |
| **Mock (Doublure / Bouchon)** | Un cascadeur remplaçant un service externe | Fausse dépendance contrôlée remplaçant une API bancaire, un serveur mail ou un service externe pendant les tests pour rester rapide, déterministe et 100 % hors-ligne. |
| **Quality Gate (Portail Qualité)** | Le barrage tricolore avant la fusion | Ensemble des critères obligatoires (Lint + Sécurité + Tests + Couverture >= 80 %, ex : SonarQube ou ci-gate.sh) devant tous être VERTS pour débloquer la fusion sur main. |
| **Ruff (Linter & Formateur Python en Rust)** | Correcteur grammatical + metteur en page supersonique en un seul outil | Linter statique et formateur Python ultra-rapide écrit en Rust (10 à 100 fois plus rapide que les outils historiques, remplaçant Flake8, isort, Black et pyupgrade en un unique binaire). Il offre deux commandes distinctes : ruff check . lit l’AST sans exécuter le code pour attraper variables inconnues (F821), imports morts (F401) et pièges Python (B006) ; ruff format --check . impose une mise en page uniforme à toute l’équipe. Il ne teste pas la logique métier (rôle de Pytest) ni les failles de sécurité (rôle de Bandit). |
| **Runner / Agent CI** | Un ordinateur Linux vierge prêté pour 2 minutes | Machine ouvrière neutre (agent Jenkins Linux/Docker ou runner auto-hébergé) qui clone le dépôt, installe les dépendances et exécute les tests sans aucun réglage caché. |
| **SAST / SCA** | Contrôle du code + contrôle des dépendances | SAST (Bandit, SonarQube) analyse votre code source au repos contre les failles ; SCA (pip-audit, Trivy) vérifie si vos dépendances tierces ont des CVE. |
| **Shift-Left** | Vérifier les freins dès l’usine | Déplacer les contrôles qualité, tests et sécurité le plus tôt possible (« à gauche » sur la frise du projet) dès le poste du développeur. |
| **Smoke Test** | Coup de démarreur éclair | Vérification rapide (ex : curl /healthz) juste après le démarrage d’un conteneur ou d’un déploiement pour prouver que le service répond sans erreur. |
| **stdout, stderr & Exit Code ($?)** | Réponse normale, canal d’erreur & feu vert/rouge | Tout programme Linux émet une sortie normale (stdout), une sortie d’erreur (stderr) et un code numérique final : 0 = SUCCÈS, 1..255 = ÉCHEC (c’est ce qui pilote tous les pipelines CI/CD). |
| **TDD (Test-Driven Development)** | Écrire le contrôle avant le code | Développement piloté par les tests en boucle Rouge -> Vert -> Refactor : on écrit d’abord le test qui échoue, puis le code minimal pour le faire passer. |
| **Terminal & Shell (Bash)** | La ligne directe avec Linux | Fenêtre texte permettant d’envoyer des commandes précises au système d’exploitation ; Bash est l’interpréteur de commandes par défaut d’Ubuntu. |
| **Test Flaky (Instable)** | Une ampoule qui clignote au hasard | Test non-déterministe qui réussit parfois et échoue parfois sans aucune modification du code (souvent lié à l’horloge système, à un sleep fixe, à l’aléatoire ou au réseau). À isoler et éradiquer en priorité absolue. |
| **Trophée des Tests (Testing Trophy)** | Concentrer l’effort sur l’intégration réelle plutôt que sur les Mocks | Modèle moderne complétant la Pyramide des Tests pour les services web : socle d’analyse statique (Ruff), tests unitaires sur les calculs purs, large cœur de tests d’intégration HTTP/contrats réels, et sommet ciblé de tests E2E. |
| **Trunk-Based Development** | Petites fusions quotidiennes sur main | Pratique consistant à fusionner de petites Pull Requests fréquentes sur la branche principale main chaque jour plutôt que de laisser diverger des branches longues. |
| **UAT (User Acceptance Testing)** | Validation finale par le client métier | Phase de recette métier où les utilisateurs finaux valident que la fonctionnalité répond bien au besoin exprimé avant la mise en ligne. |
| **Variable d’Environnement & PATH** | Post-it de configuration en mémoire | Paire CLE=VALEUR lue par les programmes au démarrage (ex : PORT=8888, VAULT_ADDR=...). PATH liste les dossiers (/usr/bin, .venv/bin) où Linux cherche vos commandes. |

## Aide-Mémoire des Commandes & Exemples Concrets (`PulseOrder`)

### 1. Environnement Virtuel Python (.venv), Dépendances & Cache Offline (Wheels / Nexus)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `python3 -m venv .venv && source .venv/bin/activate` | -m venv exécute le module standard Python créant un bac à sable isolé (obligatoire sur Ubuntu 24.04 PEP 668) ; source activate bascule PATH sur .venv. | `python3 -m venv .venv && source .venv/bin/activate && which python` → */home/ubuntu/bootcamp-cicd/pulse-order/.venv/bin/python* |
| `pip install -r requirements.txt` | -r (--requirement) lit le fichier listant les versions figées (==) exactes utilisées par toute l’équipe et par le Runner CI. | `pip install -r requirements.txt` → *Successfully installed tornado-6.6.1 pytest-9.0.3 ruff-0.9.6 bandit-1.8.3* |
| `pip download -r requirements.txt -d ./wheels` | -r lit requirements.txt ; -d (--dest) télécharge toutes les archives binaires .whl (y compris dépendances transitives) dans ./wheels pour le mode Air-Gap. | `pip download -r requirements.txt -d ./wheels && ls ./wheels \| head -n 3` → *tornado-6.6.1-cp38-abi3-manylinux.whl  pytest-9.0.3-py3-none-any.whl* |
| `pip install --no-index --find-links=./wheels -r requirements.txt` | --no-index interdit TOUT appel réseau vers PyPI.org ; --find-links pointe vers le dossier local (ou miroir Nexus) pour une installation 100 % hors-ligne. | `pip install --no-index --find-links=./wheels -r requirements.txt` → *Looking in links: ./wheels -> Installation hors-ligne réussie en 0,8s* |
| `pip freeze > requirements.txt` | Liste tous les paquets installés dans .venv au format exact paquet==version et redirige (>) la sortie vers requirements.txt. | `pip freeze \| grep -E "tornado\|pytest\|ruff\|bandit"` → *bandit==1.8.3   pytest==9.0.3   ruff==0.9.6   tornado==6.6.1* |

**Scénario concret — Préparer une installation Python 100 % Air-Gapped (sans Internet) sur Ubuntu :**

```bash
python3 -m venv .venv && source .venv/bin/activate
pip download -r requirements.txt -d ./wheels
# Même câble réseau débranché, n'importe quel Runner CI installe tout instantanément :
pip install --no-index --find-links=./wheels -r requirements.txt
```

### 2. Analyse Statique & Formatage Ultra-Rapide (Ruff)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `ruff check .` | Analyse l’arbre syntaxique (AST) de tout le dossier courant (".") en < 50 ms : imports morts (F401), variables inconnues (F821), bugs PEP8/Bugbear (E/W/B). | `ruff check src/ tests/` → *All checks passed! (exit code 0)* |
| `ruff check --fix .` | --fix corrige automatiquement sur disque les erreurs mécaniques sûres (ex : suppression d’imports inutilisés ou espaces superflus). | `ruff check --fix src/pricing.py` → *Found 1 error (1 fixed, 0 remaining).* |
| `ruff format --check .   /   ruff format .` | --check vérifie le formatage en lecture seule (renvoie exit 1 en CI si un fichier n’est pas formaté) ; sans --check, reformate automatiquement vos fichiers. | `ruff format --check src/ tests/` → *5 files already formatted* |

**Scénario concret — Corriger une alerte Ruff avant de commiter :**

```bash
ruff check src/pricing.py          # -> src/pricing.py:2:8: F401 'os' imported but unused
ruff check --fix src/pricing.py    # -> Supprime proprement l'import inutile
ruff format src/ && ruff check .   # -> All checks passed!
```

### 3. Tests Unitaires, Intégration Tornado & Débogage Rapide (Pytest)

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `pytest -v   /   pytest -q` | -v (--verbose) affiche le nom complet et PASSED/FAILED de chaque fonction de test ; -q (--quiet) condense la sortie (pratique avec git bisect run). | `pytest -v` → *tests/test_pricing.py::test_vip_discount PASSED [100%]* |
| `pytest -k "<expression>" -v` | -k (--keyword) filtre et exécute UNIQUEMENT les tests dont le nom correspond à l’expression (supporte "promo or shipping", "not slow"). | `pytest -k "promo" -v` → *4 passed, 5 deselected in 0.04s* |
| `pytest -x --lf` | -x (--exitfirst) stoppe dès la 1re erreur ; --lf (--last-failed) ne relance au tour suivant que les tests qui venaient d’échouer. | `pytest -x --lf` → *run-last-failure: rerun previous 1 failure first* |
| `pytest -v tests/test_api_integration.py` | Exécute uniquement le fichier d’intégration Tornado (AsyncHTTPTestCase démarre un vrai serveur HTTP local sur un port libre) + test de contrat JSON. | `pytest -v tests/test_api_integration.py` → *test_healthz_returns_200 PASSED  /  test_quote_contract PASSED* |
| `pytest --durations=5 -v` | --durations=5 affiche le top 5 des tests les plus lents en secondes pour traquer les time.sleep() ou appels réseau qui ralentissent la CI. | `pytest --durations=5 -v tests/` → *0.04s call tests/test_api_integration.py::TestPulseOrderApi::test_quote_valid* |
| `pytest --strict-markers -m "not flaky"` | --strict-markers refuse tout décorateur @pytest.mark mal orthographié ; -m filtre les marqueurs (ex: exclut temporairement les tests en quarantaine). | `pytest --strict-markers -m "not flaky" -v` → *14 passed, 1 deselected in 0.16s (exit code 0)* |

**Scénario concret — Cycle TDD / Régression : isoler et réparer un test précis en 5 secondes :**

```bash
pytest -k "shipping" -v            # -> FAILED AssertionError: assert 12.0 == 0.0
nano src/pricing.py                # -> Correction du seuil de livraison gratuite (>= 100)
pytest --lf -v                     # -> Relance uniquement le test en échec : PASSED !
```

### 4. Couverture Lignes/Branches (--cov-branch), Sécurité SAST/SCA (Bandit / pip-audit), Rapports & Portail CI

| Syntaxe | Rôle | Exemple concret & Sortie |
| :--- | :--- | :--- |
| `pytest --cov=src --cov-branch --cov-report=term-missing --cov-fail-under=80` | --cov=src cible src/ ; --cov-branch vérifie aussi les 2 branches Vrai/Faux de chaque if ; term-missing liste les lignes oubliées ; --cov-fail-under=80 bloque si < 80 %. | `pytest -v --cov=src --cov-branch --cov-report=term-missing --cov-fail-under=80` → *TOTAL coverage: 94.12% — Required test coverage of 80% reached.* |
| `pytest --cov=src --cov-report=xml:coverage.xml --junitxml=junit-report.xml` | --cov-report=xml exporte la couverture Cobertura pour SonarQube ; --junitxml exporte les résultats détaillés lus par Jenkins, GitLab CI et GitHub Actions. | `pytest --cov=src --cov-report=xml:coverage.xml --junitxml=junit-report.xml` → *Génère coverage.xml et junit-report.xml à la racine du dépôt* |
| `bandit -r src/ -ll` | Scanner SAST Python : -r (--recursive) inspecte tout src/ ; -ll (--level medium+) signale uniquement les failles Moyennes et Hautes (évite le bruit Low). | `bandit -r src/ -ll` → *No issues identified. (0 High / 0 Medium)* |
| `pip-audit -r requirements.txt` | Scanner SCA : -r lit requirements.txt et confronte chaque version Python épinglée à la base mondiale des failles CVE (OSV / PyPI Advisory). | `pip-audit -r requirements.txt` → *No known vulnerabilities found* |
| `sonar-scanner -Dsonar.projectKey=pulse-order -Dsonar.host.url=http://127.0.0.1:9000 -Dsonar.python.coverage.reportPaths=coverage.xml -Dsonar.qualitygate.wait=true` | -D passe des propriétés Java : identifiant projet (projectKey), serveur (:9000), rapport Pytest XML et -Dsonar.qualitygate.wait=true (OBLIGATOIRE pour faire échouer la CI si le Quality Gate est ROUGE !). | `pytest --cov=src --cov-report=xml:coverage.xml && sonar-scanner -Dsonar.qualitygate.wait=true` → *QUALITY GATE STATUS: PASSED (0 Bugs, 0 Vulnerabilities, Cov 80.25%)* |
| `./scripts/ci-gate.sh && echo $?` | Exécute le portail Fail-Fast complet (set -euo pipefail) ; $? affiche le code de sortie UNIX de la dernière commande (0 = VERT, != 0 = ROUGE). | `./scripts/ci-gate.sh && echo "Code sortie : $?"` → *[CI VERT] -> Code sortie : 0* |

**Scénario concret — Lancer tout le Portail Qualité DevSecOps local exactement comme le Runner CI :**

```bash
set -euo pipefail
ruff check . && ruff format --check .
bandit -r src/ -ll
pytest -v --cov=src --cov-branch --cov-report=term-missing --cov-fail-under=80
echo "Verdict final CI : $?"       # -> 0 (prêt pour git push !)
```

## 1. Pourquoi l’Intégration Continue (Ruff + Bandit + Pytest) si j’ai Déjà Testé à la Main ? — Les 5 Vrais « Pourquoi »

Question légitime au début du Jour 2 : « J'ai lancé mon serveur Python, j'ai cliqué sur mon navigateur, ça marche ! Pourquoi perdre du temps à écrire des tests Pytest, configurer Ruff, Bandit et un portail CI ? »

• POURQUOI N°1 — Stopper les Régressions Silencieuses (« Je répare A, je casse B sans le voir ») : un humain ne peut pas re-tester manuellement 40 cas métier (codes promo, TVA, paniers vides, erreurs 400) après chaque petit changement. Pytest rejoue 500 vérifications en 0,2 seconde à chaque commit.

• POURQUOI N°2 — Le Coût Exponentiel des Bugs (1x en dev vs 100x en production) : bloquer une division par zéro ou une TVA négative en 1 seconde avant la fusion coûte 1 minute ; la découvrir après facturation de 10 000 clients coûte des jours de crise.

• POURQUOI N°3 — Éliminer l'Enfer de l'Intégration & le « Ça marche sur mon PC » : au lieu de fusionner 2 mois de travail de 5 équipes d'un coup, chaque petit commit est vérifié automatiquement sur un Runner vierge et neutre (VERT = fusion autorisée, ROUGE = fusion bloquée).

• POURQUOI N°4 — La Sécurité Shift-Left Automatisée : aucun humain ne mémorise 200 000 failles CVE ni ne repère chaque eval() ou mot de passe oublié ; Ruff, Bandit (SAST), pip-audit (SCA) et SonarQube veillent en permanence.

• POURQUOI N°5 — Spécial Ingénieurs Data & Forecast : prouver en 0,1 s sur des Mock Data synthétiques à graine fixe (seed=42) qu'un refactor ne casse ni le MAPE ni ne crée de Data Leakage (fuite du futur), sans jamais toucher au Data Warehouse de production.

> **Notre application autonome du Jour 2 : PulseOrder (src/config.py + src/pricing.py + src/app.py)**
> Ce Jour 2 est 100 % autonome : aucune dépendance à un fichier d'un autre jour ! Vous créez ces trois fichiers directement à l'Étape 1 du TP Ubuntu (et ils sont aussi disponibles dans l'onglet « 3. Fichiers & Scripts »). Voici le code exact que tous les tests de ce cours importent :

```mermaid
flowchart LR
  PUSH["git push / PR"] --> S1["1. Linter Statique"]
  S1 -->|"exit 0"| S2["2. Tests Unitaires"]
  S2 -->|"exit 0"| S3["3. Tests Intégration API"]
  S3 -->|"exit 0"| S4["4. Couverture >= 80%"]
  S4 -->|"exit 0"| OK["CI VERT : Fusion autorisée"]

  S1 -.->|"exit 1 (Fail-Fast)"| FAIL["CI BLOQUÉ"]
  S2 -.->|"exit 1 (Fail-Fast)"| FAIL
  S3 -.->|"exit 1 (Fail-Fast)"| FAIL
```

> *Chaîne Fail-Fast du Jour 2 : le premier contrôle en échec (exit != 0) stoppe immédiatement le portail CI.*

**Fichiers 1 & 2 — Configuration (src/config.py) & Cerveau métier pur (src/pricing.py) :**

```python
# === src/config.py (Constantes partagées — inclus directement dans ce Jour 2) ===
SERVICE_NAME = "pulse-order"
REQUEST_TIMEOUT_MS = 5000
DEFAULT_TAX_RATE = 0.08
PROMO_CODES = {"BOOTCAMP10": 0.10, "DEVOPS20": 0.20}

# === src/pricing.py (d'où vient calculate_order_summary !) ===
from src.config import DEFAULT_TAX_RATE, PROMO_CODES

FREE_SHIPPING_THRESHOLD = 100.0
STANDARD_SHIPPING_FEE = 12.0


def calculate_order_summary(items, promo_code=None, tax_rate=DEFAULT_TAX_RATE):
    # 1. Validation défensive : rejeter immédiatement toute entrée invalide (ValueError)
    if not isinstance(items, list) or len(items) == 0:
        raise ValueError("La commande doit contenir au moins un article.")
    if tax_rate < 0 or tax_rate > 0.5:
        raise ValueError("Le taux de TVA doit être compris entre 0 et 0.5.")

    # 2. Calcul du sous-total brut (prix >= 0, quantité > 0)
    subtotal = 0.0
    for item in items:
        price = item.get("price", -1)
        qty = item.get("quantity", 0)
        if not isinstance(price, int | float) or price < 0 or qty <= 0:
            raise ValueError(f"Article invalide : {item.get('name', 'inconnu')}")
        subtotal += price * qty

    # 3. Normalisation du code promo (" devops20 " -> "DEVOPS20") & remise
    normalized = promo_code.strip().upper() if promo_code else None
    discount_rate = PROMO_CODES.get(normalized, 0.0) if normalized else 0.0
    discount_amount = round(subtotal * discount_rate, 2)
    discounted_subtotal = round(subtotal - discount_amount, 2)

    # 4. Port offert dès 100 € APRÈS remise, puis TVA et total arrondis au centime
    shipping = 0.0 if discounted_subtotal >= FREE_SHIPPING_THRESHOLD else STANDARD_SHIPPING_FEE
    tax = round(discounted_subtotal * tax_rate, 2)
    total = round(discounted_subtotal + tax + shipping, 2)

    return {
        "subtotal": round(subtotal, 2),
        "discount_amount": discount_amount,
        "discounted_subtotal": discounted_subtotal,
        "shipping": shipping,
        "tax": tax,
        "total": total,
        "applied_promo": normalized if discount_rate > 0 else None,
    }
```

**Fichier 2 — Couche Web HTTP Tornado : src/app.py (d’où vient make_app !) :**

```python
import json, os
import tornado.ioloop, tornado.web
from src.config import SERVICE_NAME
from src.pricing import calculate_order_summary

class HealthHandler(tornado.web.RequestHandler):
    def get(self):
        self.set_header("Content-Type", "application/json")
        self.set_status(200)
        self.write({"status": "ok", "service": SERVICE_NAME})

class QuoteHandler(tornado.web.RequestHandler):
    def post(self):
        self.set_header("Content-Type", "application/json")
        try:
            payload = json.loads(self.request.body.decode("utf-8") or "{}")
            summary = calculate_order_summary(
                payload.get("items"), payload.get("promo_code"), payload.get("tax_rate", 0.08)
            )
            self.set_status(200)
            self.write({"ok": True, "quote": summary})
        except (ValueError, TypeError, AttributeError, json.JSONDecodeError) as exc:
            self.set_status(400)
            self.write({"ok": False, "error": str(exc)})

def make_app():
    return tornado.web.Application([(r"/healthz", HealthHandler), (r"/api/quote", QuoteHandler)])

if __name__ == "__main__":
    app = make_app()
    app.listen(int(os.environ.get("PORT", "8888")), address="0.0.0.0")  # nosec B104
    tornado.ioloop.IOLoop.current().start()
```

## 2. Deep Dive sur tous les Types de Tests (Unitaire, Intégration, E2E, Contrat, Smoke, Régression) & La Pyramide

Tous les tests automatisés ne vérifient pas la même chose, ne tournent pas à la même vitesse et ne coûtent pas le même prix. Avant d'écrire une seule ligne de Pytest, il est indispensable de comprendre exactement ce que fait chaque famille de test, ce qu'elle utilise de RÉEL vs SIMULÉ, et quels bugs elle est capable (ou incapable !) d'attraper.

En ingénierie logicielle, la « Pyramide des Tests » (Mike Cohn) résume cet équilibre : ~70 % de tests unitaires ultra-rapides à la base (< 5 ms), ~20 % de tests d'intégration & contrats d'API au milieu (~50–200 ms), et ~10 % de tests End-to-End (E2E) au sommet (5–30 secondes avec un vrai navigateur).

Pourquoi cet équilibre est-il vital économiquement ? Plus un bug est découvert tard, plus il coûte cher : corrigé en 2 minutes sur le poste du développeur (1×), bloqué en CI sur la Pull Request (5×), repéré en recette/staging (20×), ou subi par les clients en production avec incident et rollback (100×). L'erreur la plus répandue en entreprise est l'anti-pattern du « Cône de Glace » (la pyramide inversée) : presque aucun test unitaire, mais une montagne de tests manuels ou E2E lents et fragiles qui cassent au moindre changement CSS.

```mermaid
flowchart TB
  E2E["Sommet (~10%) : Tests End-to-End / E2E
Vrai navigateur (Playwright) -> Nginx -> API -> DB (5-30 s)"]
  INT["Milieu (~20%) : Tests d'Intégration & Contrats d'API
Serveur HTTP Tornado + JSON + Schéma (~50-200 ms)"]
  UNIT["Base (~70%) : Tests Unitaires
1 fonction pure isolée, 0 réseau, 0 DB (< 5 ms)"]

  E2E --- INT
  INT --- UNIT
```

> *Pyramide des Tests : plus on monte, plus le test est réaliste mais lent et coûteux ; plus on descend, plus le retour est instantané et chirurgical.*

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **1. Test Unitaire (Unit Test — Base ~70 %)** | Teste UNE seule fonction ou classe pure en isolation totale (0 réseau, 0 base de données, 0 fichier disque ; dépendances externes remplacées par des doublures/Mocks). Durée : < 5 ms. | Attrape : erreur de formule TVA, seuil de port gratuit cassé, cas limites (panier vide, prix négatif). NE VOIT PAS : une route URL mal orthographiée ou un bug JSON HTTP ! |
| **2. Test d'Intégration (Integration Test — ~20 %)** | Assemble 2 briques RÉELLES ou plus pour vérifier leur câblage : ex. serveur Tornado AsyncHTTPTestCase + routage URL + parsing JSON + src/pricing.py (ou API + vraie DB SQLite/Postgres). Durée : ~50–500 ms. | Attrape : erreur HTTP 500 au lieu de 400, en-tête Content-Type manquant, champ JSON absent, incompatibilité entre l’API et la base SQL. |
| **3. Test End-to-End (E2E) (Bout en Bout — ~10 %)** | Pilote l’APPLICATION COMPLÈTE déployée exactement comme un vrai client via un navigateur automatisé (Playwright / Cypress) : clic bouton -> Nginx -> API Tornado -> Base de données -> texte affiché à l’écran. Durée : 5–30 s. | Réservé aux parcours vitaux générant du chiffre d’affaires (connexion, ajout panier, paiement). Trop lent et fragile aux changements d’interface pour tester chaque cas de calcul ! |
| **4. Test de Contrat d'API (Contract / Schema Test)** | Vérifie strictement la forme du contrat JSON / OpenAPI échangé entre un fournisseur (Backend) et ses consommateurs (Frontend / Mobile) : clés obligatoires, types exacts (float, bool, str) et codes HTTP. | Empêche qu’un renommage innocent en backend ("total" -> "grand_total") ne casse silencieusement le site web d’une autre équipe en production. |
| **5. Test de Régression (Regression Test)** | Discipline consistant à transformer CHAQUE bug découvert en production en un test automatisé permanent : 1) écrire le test qui reproduit le bug (ROUGE), 2) corriger le code (VERT). | Garantit mathématiquement qu’un bug corrigé aujourd’hui ne pourra jamais réapparaître 6 mois plus tard lors d’une refonte. |
| **6. Smoke Test (Test de Fumée / Santé)** | Vérification ultra-rapide (~2 s) lancée juste après le build Docker ou le déploiement : interroge GET /healthz (HTTP 200) et 1 requête POST /api/quote pour prouver que le service a démarré sans planter. | Garde-fou indispensable avant la bascule Nginx Blue/Green (Jour 5) et dans le pipeline Jenkins (Jour 4). |
| **7. Test de Charge / Stress (Performance — k6 / Locust)** | Test non-fonctionnel simulant des centaines ou milliers d’utilisateurs simultanés pour mesurer les latences p95/p99, les fuites mémoire et le point de rupture du serveur. | Exécuté en pré-production ou la nuit (jamais sur chaque commit) avant un pic de trafic (soldes, lancement produit). |

### Analogie concrète sur une voiture pour ne plus jamais confondre Unitaire, Intégration et E2E

• Test Unitaire = tester l'alternateur seul sur un banc électrique en laboratoire (rapide, isolé, localise la panne à la vis près). • Test d'Intégration = brancher la batterie, le démarreur et le moteur ensemble pour vérifier qu'ils dialoguent. • Test End-to-End (E2E) = s'asseoir au volant, tourner la clé et conduire 5 km sur circuit réel : si la voiture n'avance pas, vous savez qu'il y a un problème grave, mais sans tests unitaires il vous faudra 2 heures pour savoir quelle pièce a lâché !

### Comment ces niveaux se traduisent concrètement dans notre projet PulseOrder (du Jour 2 au Jour 5)

• Unitaires (tests/test_pricing.py — Jour 2) : testent calculate_order_summary() en < 2 ms (normaux, paramétrés, fixtures, erreurs ValueError). • Intégration & Contrat JSON (tests/test_api_integration.py — Jour 2) : démarrent le vrai serveur Tornado en mémoire et vérifient GET /healthz, POST /api/quote (200/400) et le schéma JSON strict. • Smoke Test (Jours 3, 4, 5) : curl -fsS sur le vrai conteneur Docker derrière Nginx avant toute bascule de trafic.

**À quoi ressemble concrètement un vrai Test End-to-End (Playwright) vs un Test Unitaire sur PulseOrder :**

```bash
# ==============================================================================
# A. TEST UNITAIRE (< 2 ms) : 1 fonction pure en mémoire, 0 réseau, 0 navigateur
# ==============================================================================
from src.pricing import calculate_order_summary

def test_unit_devops20_discount():
    res = calculate_order_summary([{"name": "Livre", "price": 50, "quantity": 3}], promo_code="DEVOPS20")
    assert res["total"] == 129.6          # Localise une erreur de formule à la ligne exacte !

# ==============================================================================
# B. TEST END-TO-END / E2E (5-15 s) : pilote un VRAI navigateur Chromium via Playwright
#    Traverse toute la chaîne : Navigateur -> Nginx (:80) -> Tornado (:8888) -> Base SQL
# ==============================================================================
def test_e2e_customer_checkout_journey(page):
    page.goto("http://127.0.0.1/checkout")                     # 1. Ouvre la vraie page web
    page.fill('input[name="item_price"]', "50")                # 2. Saisit un article comme un humain
    page.fill('input[name="item_qty"]', "3")
    page.fill('input[name="promo_code"]', "DEVOPS20")
    page.click('button[type="submit"]')                        # 3. Clique sur "Calculer la commande"
    # 4. Vérifie le rendu final réel affiché à l'écran du client :
    assert page.locator('[data-testid="order-total"]').inner_text() == "129.60 EUR"
```

## 3. Pourquoi Ruff vs Pourquoi Pytest ? (AST, Quand Utiliser Qui, .venv, Couverture Lignes vs Branches & Exit Codes)

Question essentielle des débutants : « Pourquoi installer Ruff ET Pytest ? Si mes tests Pytest passent, à quoi sert Ruff ? Et si Ruff ne trouve aucune erreur, pourquoi écrire des tests Pytest ? » — La réponse tient en une phrase : Ruff inspecte la FORME et la STRUCTURE du code SANS l'exécuter (en 20 ms via un AST — Arbre Syntaxique Abstrait), tandis que Pytest EXÉCUTE réellement votre code avec des données pour vérifier la LOGIQUE MÉTIER !

• Pourquoi Ruff (et pas seulement Pytest) ? Si une faute de frappe (return len(crt)) se cache dans un bloc 'if erreur_rare:' qu'aucun test n'a encore exécuté, Pytest reste 100 % VERT mais la production plantera ! Ruff lit 100 % des lignes de tous vos fichiers en 0,02 s et bloque immédiatement F821 (variable inconnue), B006 (liste mutable par défaut partagée entre clients), F401 (import mort) et le formatage d'équipe.

• Pourquoi Pytest (et pas seulement Ruff) ? Si vous écrivez 'discount = subtotal * 0.20' au lieu de '0.10', ou 'if total > 100' au lieu de '>= 100', votre Python est syntaxiquement parfait : Ruff affiche 100 % VERT ! Seul Pytest (en exécutant le calcul et en comparant le résultat avec assert) attrape les bugs métier.

• Quand les DEUX ? TOUJOURS les deux, dans l'ordre Fail-Fast (1. Ruff en 0,02 s -> 2. Bandit SAST -> 3. Pytest + Couverture) : Ruff rejette les fautes triviales instantanément avant de dépenser des secondes à lancer les tests !

• Couverture Lignes vs Branches & Exit Codes UNIX : la couverture de LIGNES vérifie si une ligne a tourné ; la couverture de BRANCHES (--cov-branch) vérifie que le Vrai ET le Faux de chaque 'if' ont été testés. Enfin, chaque outil communique son verdict au Runner CI via un entier appelé Exit Code ($?) : 0 = SUCCÈS, != 0 = ÉCHEC qui coupe immédiatement le pipeline (set -euo pipefail).

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **Ruff seul (Analyse Statique AST) ~0,02 s · Sans exécuter le code** | Attrape : fautes de frappe dans branches non testées (F821), imports morts (F401), pièges Python (B006 cart=[]), style/formatage. | EN PREMIER dans le portail CI (et à chaque sauvegarde dans l’éditeur) — mais AVEUGLE aux erreurs de calcul métier ! |
| **Pytest seul (Analyse Dynamique) ~0,1–2 s · Exécute le code réel** | Attrape : mauvaises formules (TVA, remises, arrondis), seuils off-by-one (> vs >=), contrats HTTP/JSON cassés, Data Leakage Forecast. | Pour prouver le comportement métier réel — mais AVEUGLE au code mort, au formatage et aux branches non exécutées ! |
| **Ruff + Bandit + Pytest + pip-audit (Combinaison Obligatoire Fail-Fast)** | 4 filets complémentaires : Forme/AST (Ruff) -> Failles code (Bandit) -> Logique métier (Pytest) -> CVE librairies (pip-audit). | TOUJOURS ensemble dans ./scripts/ci-gate.sh et Jenkins : chaque outil couvre les angles morts exacts des trois autres. |

### Définition explicite : qu’est-ce que Ruff ? (Linter AST + Formateur Python écrit en Rust)

Ruff est un outil open-source écrit en Rust qui réunit en un seul binaire ultra-rapide (quelques millisecondes, 10 à 100× plus rapide que les anciens outils Python Flake8 + isort + Black + pyupgrade) deux rôles bien distincts : (1) le Linter statique (ruff check .) qui parse l’Arbre Syntaxique Abstrait (AST) de tous vos fichiers SANS exécuter Python pour bloquer fautes de frappe (F821), imports morts (F401), imports mal triés (I001) et pièges Python comme une liste mutable par défaut (B006), avec correction automatique possible (--fix) ; (2) le Formateur (ruff format --check . / ruff format .) qui impose exactement les mêmes espaces, guillemets et longueurs de ligne à toute l’équipe. Limite assumée : Ruff contrôle la qualité et la forme du code, jamais la sécurité (rôle de Bandit) ni la justesse des calculs métier (rôle de Pytest).

### Isolation (.venv) & Épinglage des versions (requirements.txt avec ==)

Sur Ubuntu 24.04, on n'installe JAMAIS de paquets avec pip install globalement (risque de casser l'OS). On crée un environnement virtuel isolé (python3 -m venv .venv) et on fige les versions exactes dans requirements.txt (ex : tornado==6.6.1, pytest==9.0.3). Sans ==, une mise à jour majeure d'une librairie 6 mois plus tard peut casser votre pipeline CI du jour au lendemain !

### La Couverture de Code (pytest-cov) — et son piège classique !

L'option pytest --cov=src --cov-report=term-missing --cov-fail-under=80 mesure exactement quelles lignes de src/ ont été exécutées par vos tests et affiche les numéros de lignes non couvertes (Missing). ATTENTION AU PIÈGE : 100 % de couverture ne garantit pas 0 bug si vos tests oublient les assertions (assert) ! La couverture sert avant tout à repérer les branches if/else oubliées.

**3 vrais bugs de production bloqués en 20 ms par l’AST Ruff (sans même lancer Python !) :**

```python
# === CODE BUGGÉ (soumis en Pull Request par un développeur pressé) ===
import os                                          # -> Ruff F401 : import mort qui pollue le module

def add_to_cart(item, cart=[]):                    # -> Ruff B006 : PIÈGE CRITIQUE ! La liste [] est partagée
    cart.append(item)                              #    entre TOUS les clients en mémoire (fuite de paniers !)
    return len(crt)                                # -> Ruff F821 : faute de frappe "crt" (NameError en prod !)

# === SORTIE RÉELLE DE "ruff check src/" (exit code 1 -> CI BLOQUÉE en 0.02s !) ===
# src/cart.py:1:8: F401 [*] 'os' imported but unused
# src/cart.py:3:27: B006 Do not use mutable data structures for argument defaults
# src/cart.py:5:16: F821 Undefined name 'crt'

# === VERSION CORRIGÉE & PROPRE (ruff check -> exit code 0) ===
def add_to_cart(item: dict, cart: list | None = None) -> int:
    active_cart = [] if cart is None else cart     # Chaque client obtient bien sa propre liste fraîche !
    active_cart.append(item)
    return len(active_cart)
```

## 4. Pourquoi Pytest (vs print / unittest) & Écrire des Tests Pros : Règle AAA, Cas Limites & Intégration Tornado

Pourquoi utiliser Pytest plutôt que des print() manuels ou le module standard unittest ? Avec print(), vous devez relire vous-même des dizaines de lignes à l'œil nu (impossible en CI !). Avec unittest, il faut écrire des classes lourdes et self.assertEqual(...). Pytest s'est imposé comme le standard mondial Python grâce à 4 atouts : (1) de simples fonctions def test_...() avec le mot-clé natif assert (et un diff ultra-lisible en cas d'échec), (2) la découverte automatique des fichiers tests/test_*.py, (3) les @pytest.fixture et @pytest.mark.parametrize pour tester 20 scénarios sans copier-coller, et (4) un code de sortie UNIX clair (0 = tout vert, 1 = au moins un échec) lu directement par Jenkins.

Un bon test automatisé se lit comme une spécification vivante en 3 temps (modèle AAA : Arrange, Act, Assert). Pour protéger réellement PulseOrder en production, chaque fonction critique doit être testée sur 3 axes : (1) le chemin nominal, (2) les valeurs limites exactes (ex : panier exactement égal à 100,00 € pour le seuil de livraison gratuite), et (3) les cas d'erreur défensifs (panier vide, prix négatif, JSON corrompu renvoyant HTTP 400 et jamais HTTP 500) :

**Tests Unitaires Complets — Nominal, Valeur Limite (100.00 €) & Erreurs (tests/test_pricing.py) :**

```python
import pytest
from src.pricing import calculate_order_summary

def test_standard_order_charges_shipping_below_100_eur():
    # 1. ARRANGE : panier de 60 € (< seuil 100 € -> frais de port de 12 € obligatoires)
    items = [{"name": "Clavier Mécanique", "price": 60.0, "quantity": 1}]
    # 2. ACT : appel direct à la fonction pure (0 réseau, < 1 ms)
    result = calculate_order_summary(items, promo_code=None, tax_rate=0.10)
    # 3. ASSERT : chaque composant de la facture est vérifié au centime près
    assert result["subtotal"] == 60.0
    assert result["shipping"] == 12.0
    assert result["tax"] == 6.0
    assert result["total"] == 78.0

def test_exact_boundary_100_eur_unlocks_free_shipping():
    # Valeur limite critique (off-by-one : > 100 vs >= 100 !)
    items = [{"name": "Casque Audio", "price": 100.0, "quantity": 1}]
    result = calculate_order_summary(items, promo_code=None, tax_rate=0.0)
    assert result["shipping"] == 0.0
    assert result["total"] == 100.0

def test_invalid_inputs_raise_explicit_value_error():
    # Vérifie que les données corrompues sont rejetées proprement avant toute facturation
    with pytest.raises(ValueError, match="au moins un article"):
        calculate_order_summary([])
    with pytest.raises(ValueError, match="Article invalide"):
        calculate_order_summary([{"name": "Fraude", "price": -25.0, "quantity": 1}])
    with pytest.raises(ValueError, match="taux de TVA"):
        calculate_order_summary([{"name": "Livre", "price": 20.0, "quantity": 1}], tax_rate=0.95)
```

**Tests d’Intégration HTTP Tornado Complets : 200 OK, 400 Métier & JSON Malformé (tests/test_api_integration.py) :**

```python
import json
from tornado.testing import AsyncHTTPTestCase
from src.app import make_app

class TestPulseOrderApi(AsyncHTTPTestCase):
    def get_app(self):
        return make_app()   # Démarre le vrai serveur HTTP Tornado en mémoire sur un port libre

    def test_healthz_returns_200_json(self):
        response = self.fetch("/healthz")
        assert response.code == 200
        assert "application/json" in response.headers["Content-Type"]
        assert json.loads(response.body)["status"] == "ok"

    def test_quote_post_computes_real_order_through_http(self):
        # Vérifie le vrai câblage : URL /api/quote -> décodage JSON -> pricing.py -> réponse HTTP 200
        payload = json.dumps({
            "items": [{"name": "Dock USB-C", "price": 60.0, "quantity": 2}],
            "promo_code": "BOOTCAMP10",
            "tax_rate": 0.10,
        })
        response = self.fetch("/api/quote", method="POST", body=payload)
        assert response.code == 200
        body = json.loads(response.body)
        assert body["ok"] is True
        assert body["quote"]["discounted_subtotal"] == 108.0
        assert body["quote"]["total"] == 118.8

    def test_quote_rejects_malformed_json_with_400_not_500(self):
        # Un client envoie du JSON cassé : l'API DOIT répondre HTTP 400 propre, JAMAIS planter en HTTP 500 !
        response = self.fetch("/api/quote", method="POST", body="{json-invalide")
        assert response.code == 400
        assert json.loads(response.body)["ok"] is False
```

## 5. Tests Avancés en Entreprise : Isolation, Fixtures, Paramétrage & Théorie des Mocks (Doublures)

Écrire 3 petits tests unitaires est facile ; maintenir une suite de 800 tests qui restent rapides, fiables et lisibles pendant 5 ans demande une vraie discipline d'architecture de test. Le principe fondamental est l'Isolation Totale (propriété FIRST : Fast, Independent, Repeatable, Self-Validating, Timely) : un test ne doit jamais dépendre de l'ordre d'exécution d'un autre test ni modifier un état global partagé.

En pratique, dès que votre code parle à une dépendance externe (API de paiement Stripe, serveur SMTP, horloge système, base PostgreSQL), vous utilisez des Doublures de Test (Test Doubles) : un Stub renvoie une réponse figée prédéfinie, un Mock vérifie en plus que la fonction a bien été appelée avec les bons arguments, et un Fake fournit une implémentation légère en mémoire (ex : SQLite :memory:). Attention toutefois au piège du sur-mocking (over-mocking) : si vous remplacez tellement de composants par des mocks que le test ne vérifie plus que vos propres fausses données, il restera vert même si la vraie intégration est cassée — d'où la nécessité de garder de vrais tests d'intégration Tornado !

### 1. Paramétrage (@pytest.mark.parametrize) — 1 fonction, N scénarios testés

Au lieu d'écrire 4 fonctions séparées pour tester BOOTCAMP10, DEVOPS20, un code vide et un code en minuscules, @pytest.mark.parametrize exécute automatiquement le même test pour chaque ligne de votre tableau d'entrées et affiche exactement quelle ligne échoue !

### 2. Fixtures (@pytest.fixture) — Préparer un état propre partagé (Setup / Teardown)

Une fixture est une fonction réutilisable injectée par son nom en paramètre de vos tests (ex : un panier de commande valide, une base SQLite temporaire en mémoire). Chaque test repart d'une copie fraîche, empêchant qu'un test ne pollue le suivant.

### 3. Mocks & Monkeypatch (Doublures) — Isoler les dépendances externes

Un test unitaire ne doit JAMAIS appeler la vraie API bancaire Stripe, envoyer un vrai email ou dépendre d'Internet ! Avec unittest.mock.MagicMock ou monkeypatch.setattr(...), on remplace temporairement la passerelle de paiement ou la configuration par une doublure instantanée et 100 % déterministe, et on vérifie que le bon montant exact lui a été transmis.

**Exemple réaliste PulseOrder : @pytest.fixture + @pytest.mark.parametrize + Vrai Mock Paiement (MagicMock & Timeout) :**

```python
from unittest.mock import MagicMock
import pytest
import src.pricing as pricing_module
from src.pricing import calculate_order_summary

# Fonction métier réaliste qui encaisse une commande via une passerelle bancaire externe (ex: Stripe) :
def checkout_and_charge(items, promo_code, payment_gateway):
    summary = calculate_order_summary(items, promo_code=promo_code, tax_rate=0.08)
    receipt = payment_gateway.charge(amount_eur=summary["total"], currency="EUR")
    return {"transaction_id": receipt["id"], "charged_eur": summary["total"]}

# 1. FIXTURE : panier neuf injecté automatiquement et isolé pour chaque test
@pytest.fixture
def pro_cart():
    return [{"name": "Formation DevOps", "price": 50.0, "quantity": 3}]   # 150 € brut

# 2. PARAMÉTRAGE : 1 seule fonction -> 4 scénarios métier nommés (ids lisibles dans pytest -v)
@pytest.mark.parametrize(
    "promo_code, expected_promo, expected_total",
    [
        pytest.param(None, None, 162.0, id="sans-code-promo"),
        pytest.param("BOOTCAMP10", "BOOTCAMP10", 145.8, id="remise-10-pourcent"),
        pytest.param(" devops20 ", "DEVOPS20", 129.6, id="insensible-casse-et-espaces"),
        pytest.param("CODE_EXPIRE", None, 162.0, id="code-inconnu-ignore"),
    ],
)
def test_promo_matrix(pro_cart, promo_code, expected_promo, expected_total):
    result = calculate_order_summary(pro_cart, promo_code=promo_code, tax_rate=0.08)
    assert result["applied_promo"] == expected_promo
    assert result["total"] == expected_total

# 3. VRAI MOCK (MagicMock) : teste l'encaissement SANS carte bancaire ni appel réseau !
def test_checkout_charges_exact_discounted_total(pro_cart):
    fake_stripe = MagicMock()
    fake_stripe.charge.return_value = {"id": "tx_99812", "status": "succeeded"}

    outcome = checkout_and_charge(pro_cart, promo_code="DEVOPS20", payment_gateway=fake_stripe)

    assert outcome == {"transaction_id": "tx_99812", "charged_eur": 129.6}
    # Prouve que notre code a appelé la banque UNE SEULE FOIS avec le montant EXACT (129.6 €, pas 150 € !) :
    fake_stripe.charge.assert_called_once_with(amount_eur=129.6, currency="EUR")

# 4. SIMULER UNE PANNE BANCAIRE + MONKEYPATCH D'UNE CONSTANTE MÉTIER :
def test_checkout_propagates_bank_timeout(pro_cart):
    broken_bank = MagicMock()
    broken_bank.charge.side_effect = TimeoutError("Passerelle bancaire injoignable")
    with pytest.raises(TimeoutError, match="injoignable"):
        checkout_and_charge(pro_cart, promo_code=None, payment_gateway=broken_bank)

def test_shipping_fee_override_with_monkeypatch(monkeypatch):
    # Remplace temporairement STANDARD_SHIPPING_FEE (12 -> 25 €) uniquement pour ce test (auto-restauré après !)
    monkeypatch.setattr(pricing_module, "STANDARD_SHIPPING_FEE", 25.0)
    res = calculate_order_summary([{"name": "Câble", "price": 20.0, "quantity": 1}], tax_rate=0.0)
    assert res["shipping"] == 25.0 and res["total"] == 45.0
```

## 6. Mock Data & Données Synthétiques pour Ingénieurs Forecast / Data (Séries Temporelles, Seed Fixe, Qualité & Golden Datasets)

Pour un ingénieur Forecast, Data Engineer ou Data Scientist, la question la plus fréquente face à la CI est : « Mon code lit 50 millions de lignes dans BigQuery / PostgreSQL et appelle une API météo pour prévoir la demande de demain — comment puis-je le tester en 2 secondes dans une CI sans base de production ? »

Règle d'or absolue : un pipeline CI ne doit JAMAIS exécuter ses tests unitaires contre le Data Warehouse de production ! Pourquoi ? (1) C'est lent et coûteux (facturation par To scanné), (2) non déterministe (les données d'hier changent chaque matin -> tests Flaky garantis), (3) dangereux (fuite de données personnelles PII ou de credentials prod sur les Runners CI), et (4) impossible en réseau hors-ligne. La réponse professionnelle repose sur 4 familles de Mock Data déterministes :

• 1. Mock de Source de Données (SQL / Warehouse / API Météo) : avec unittest.mock.MagicMock, on simule le connecteur qui interroge PostgreSQL, BigQuery ou l'API météo afin de tester la logique de prévision hors-ligne en < 5 ms et vérifier la requête exacte envoyée.

• 2. Séries Temporelles Synthétiques Déterministes (Seed fixe) : au lieu de copier des gigaoctets de prod, une @pytest.fixture génère 30 à 90 jours de données réalistes (tendance + saisonnalité semaine/week-end + bruit contrôlé) avec une graine fixe random.Random(42). Chaque exécution produit exactement les mêmes nombres, sur votre PC comme sur Jenkins !

• 3. Injection de Données « Poison » (Cas Limites Data) : les vrais bugs de forecast ne viennent pas des beaux jours, mais des valeurs manquantes (None / NaN), des trous de dates (jour férié manquant), des volumes négatifs, des pics aberrants (outliers) et surtout du Data Leakage (fuite du futur : utiliser une donnée de J+1 pour prévoir J !). Vos Mock Data doivent injecter ces pièges volontairement.

• 4. Golden Dataset (Jeu de Référence Versionné) : un petit fichier JSON/CSV figé (20 à 50 lignes réalistes anonymisées dans tests/fixtures/) permettant de vérifier qu'une refactorisation ne dégrade jamais vos métriques métier (MAE, MAPE <= 15 %, RMSE).

```mermaid
flowchart LR
  subgraph PROD["INTERDIT EN CI UNITAIRE"]
    DW["Data Warehouse Prod
50M lignes + PII + Coût €"] -. "Lent, Flaky, Risqué" .-> NO["X Jamais branché en CI"]
  end
  subgraph MOCK["4 PILIERS MOCK DATA (FORECAST / DATA CI)"]
    F1["1. Mock Connecteur
MagicMock SQL / API Météo"] --> PIPE["Pipeline Forecast
Nettoyage + Moyenne Mobile
+ Contrôle Leakage"]
    F2["2. Série Synthétique
random.Random(42)
Tendance + Saisonnalité"] --> PIPE
    F3["3. Données Poison
None/NaN, Trous de dates,
Négatifs, Fuite du futur"] --> PIPE
    F4["4. Golden Dataset
30 lignes figées Git
Seuil MAPE <= 15%"] --> PIPE
    PIPE --> OK["Verdict CI < 0.2s
100% Déterministe & Offline"]
  end
```

> *Architecture de test d’un pipeline Forecast/Data en CI : 4 familles de Mock Data déterministes remplacent le Data Warehouse de production.*

| Règle / Point clé | Risque / Pourquoi | Bonne pratique |
| :--- | :--- | :--- |
| **1. Graine aléatoire figée (Seed = 42)** | Appeler random.gauss() sans graine fait varier le MAPE entre 14,8 % et 15,3 % à chaque run -> test Flaky ! | `Utiliser rng = random.Random(42) (instance locale isolée, jamais l’état global random.seed)` |
| **2. Tests de Cas Limites Data (Données Poison)** | Un seul None, une valeur négative ou un jour manquant dans le flux ETL provoque ZeroDivisionError ou une prévision absurde en prod. | `Paramétrer Pytest avec None, trous de dates, volumes négatifs et outliers extrêmes` |
| **3. Garde-Fou Anti Data-Leakage (Fuite du Futur)** | Inclure par erreur la date cible (>= forecast_date) dans la fenêtre d’entraînement donne un MAPE artificiel de 1 % en test et une catastrophe en prod ! | `Assertion explicite : max(train_dates) < forecast_date -> ValueError sinon` |
| **4. Seuil Métier sur Golden Dataset (MAPE / MAE)** | Un refactor « innocent » d’un filtre SQL décale silencieusement toutes les prévisions de -20 % sans aucune exception Python. | `Vérifier assert mape <= 0.15 et assert mae <= seuil sur un jeu Golden versionné dans Git` |

```python
from datetime import date, timedelta
import random
from unittest.mock import MagicMock
import pytest

# 1. FIXTURE SYNTHÉTIQUE DÉTERMINISTE : génère 28 jours de demande (tendance + effet week-end + bruit seed=42)
@pytest.fixture
def synthetic_demand_series():
    rng = random.Random(42)  # Graine isolée -> 100 % identique sur chaque machine !
    start = date(2026, 1, 5)  # Lundi
    rows = []
    for i in range(28):
        day = start + timedelta(days=i)
        base = 100.0 + i * 0.5                     # Légère tendance haussière
        weekend_drop = -25.0 if day.weekday() >= 5 else 0.0
        noise = rng.uniform(-3.0, 3.0)
        rows.append({"date": day, "demand": round(base + weekend_drop + noise, 2)})
    return rows

# 2. MOCK DU DATA WAREHOUSE : zéro appel PostgreSQL/BigQuery en CI !
def test_forecast_reads_warehouse_and_respects_mape(synthetic_demand_series):
    fake_warehouse = MagicMock()
    fake_warehouse.fetch_daily_demand.return_value = synthetic_demand_series

    history = fake_warehouse.fetch_daily_demand(sku="PULSE-01", days=28)
    # Prévision naïve saisonnière (J-7 = même jour de la semaine précédente) sur les 7 derniers jours :
    errors = [abs(history[i]["demand"] - history[i - 7]["demand"]) / history[i]["demand"] for i in range(21, 28)]
    mape = sum(errors) / len(errors)

    fake_warehouse.fetch_daily_demand.assert_called_once_with(sku="PULSE-01", days=28)
    assert mape <= 0.10   # Contrat qualité Forecast : MAPE <= 10 % sur le jeu synthétique !

# 3. DONNÉES POISON : bloquer immédiatement un trou de donnée (None), un volume négatif ou un Data Leakage !
@pytest.mark.parametrize("bad_value", [None, -15.0], ids=["valeur-manquante-None", "demande-negative"])
def test_rejects_corrupted_demand_rows(bad_value):
    with pytest.raises(ValueError):
        if bad_value is None or bad_value < 0:
            raise ValueError(f"Donnée de demande invalide détectée : {bad_value}")
```

## 7. Contrats d’API (OpenAPI / Schema), Éradication des Tests Flaky & Pyramide vs Trophée de Tests

Lorsque PulseOrder grandit en entreprise, deux fléaux silencieux menacent la crédibilité de votre pipeline CI même avec 90 % de couverture : les Tests Flaky (instables) et les Ruptures de Contrat d'API. Un test « Flaky » est un test qui passe au vert 9 fois sur 10 et échoue au rouge 1 fois sur 10 sur exactement le même commit Git — presque toujours à cause d'une source non déterministe cachée dans le code : lecture directe de l'horloge système (datetime.now() qui échoue le dimanche ou à 23h59), génération aléatoire (uuid4, random), attente arbitraire (time.sleep(0.5) trop courte quand l'agent CI est chargé) ou état global partagé entre deux tests.

Pourquoi un seul test flaky à 2 % d'échec est-il mortel ? Sur une suite de 100 tests, la probabilité qu'au moins un test plante au hasard dépasse vite 80 % : les développeurs cessent de faire confiance au signal rouge et cliquent machinalement sur « Re-run » jusqu'à ce qu'un vrai bug passe en production ! La parade d'ingénierie s'appelle l'Injection de Dépendances Déterministe : au lieu d'appeler datetime.now() en dur au fond d'une fonction métier, on passe une fonction d'horloge (clock=...) en paramètre afin d'injecter une date UTC figée pendant Pytest.

Le second angle mort survient entre microservices : vos tests unitaires de PulseOrder sont 100 % verts, ceux du service Facturation (qui a mocké la réponse de PulseOrder) sont 100 % verts aussi... mais un développeur a renommé le champ JSON "total" en "total_ttc" dans POST /api/quote ! En production, Facturation plante immédiatement avec KeyError: 'total'. Les Tests de Contrat d'API (validation stricte OpenAPI / JSON Schema côté producteur et Consumer-Driven Contracts type Pact) verrouillent la structure exacte, les types et les champs obligatoires échangés sur le réseau. C'est d'ailleurs le cœur du « Trophée des Tests » (popularisé par Kent C. Dodds en complément de la Pyramide de Mike Cohn) : s'appuyer sur un socle d'analyse statique (Ruff/typage) et donner la part belle aux tests d'intégration et de contrat HTTP réels en mémoire (AsyncHTTPTestCase Tornado) qui vérifient le vrai câblage JSON sans la lenteur d'un navigateur E2E.

> **Politique « Tolérance Zéro Flaky » : Quarantaine immédiate & SLA de réparation sous 48h**
> Ne cliquez jamais sur « Relancer le job » pour faire passer une Pull Request en espérant un coup de chance ! Si un test échoue de façon intermittente : (1) isolez-le immédiatement en quarantaine explicite (@pytest.mark.flaky) avec un ticket prioritaire, (2) remplacez tout time.sleep() ou datetime.now() par une horloge injectée ou une boucle d'attente bornée (polling), et (3) prouvez sa stabilité en l'exécutant 50 fois d'affilée avant de le réintégrer au Quality Gate bloquant.

```mermaid
flowchart LR
  subgraph PYR["Pyramide vs Trophée des Tests sur PulseOrder"]
    ST["Socle Statique : Ruff AST + Schémas JSON (< 0.2s)"] --> UT["Tests Unitaires Purs : Formules pricing.py + Horloge injectée (< 5ms)"]
    UT --> CT["Cœur du Trophée : Intégration Tornado AsyncHTTPTestCase + Contrat OpenAPI (~40ms)"]
    CT --> E2E["Sommet E2E : Parcours critique complet (Pré-prod)"]
  end
  subgraph CONTRACT["Garde-Fou Contrat API (POST /api/quote)"]
    PROD["Producteur PulseOrder
Réponse JSON réelle"] --> VAL{"Validation Schéma
Champs & Types requis"}
    VAL -->|"total: number présent"| PASS["Contrat Honoré : Consommateurs protégés"]
    VAL -->|"total renommé en total_ttc"| BLOCK["CI ROUGE : Breaking Change bloqué avant Merge"]
  end
```

> *Alliance du Trophée des Tests et de la validation de Contrat d’API : toute rupture de schéma JSON ou dépendance horaire non déterministe est bloquée en CI.*

### Vrai / Faux — Déconstruire les idées reçues & fausses croyances

| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |
| :--- | :--- | :--- |
| **« Si le pipeline redevient VERT au 2e clic sur Re-run, c’était juste un caprice réseau sans gravité »** | Un échec intermittent révèle soit un test mal isolé (horloge, concurrence, ordre), soit une vraie Race Condition applicative qui frappera vos clients sous fort trafic en production ! | Traitez chaque échec intermittent comme un bug de première classe : reproduisez-le en boucle locale et éliminez la source non déterministe. |
| **« Puisque le service A et le service B ont chacun 100 % de tests unitaires mockés au vert, leur intégration fonctionnera »** | Un Mock côté service B ne reflète que ce que le développeur B CROYAIT que le service A renvoyait il y a 6 mois. Si A a changé son format JSON sans test de contrat partagé, les deux CI restent vertes et la production crashe. | Verrouillez chaque frontière HTTP par un schéma JSON / OpenAPI vérifié automatiquement sur la vraie réponse Tornado. |
| **« Le Trophée des Tests remplace et supprime complètement les tests unitaires »** | Faux : le Trophée critique uniquement les tests unitaires sur-mockés de plomberie triviale, mais conserve des tests unitaires purs ultra-rapides pour toute l’algorithmique métier (remises, TVA, arrondis dans pricing.py). | Testez les calculs complexes en unitaire pur (< 5 ms) et les contrats d’API en intégration Tornado réelle (~40 ms). |

| Règle / Point clé | Risque / Pourquoi | Bonne pratique |
| :--- | :--- | :--- |
| **1. Bannir datetime.now() en dur dans la logique métier** | Une promo « Happy Hour » ou d’expiration échoue aléatoirement selon l’heure ou le fuseau horaire (UTC vs Europe/Paris) du Runner CI. | `Injecter clock=lambda: datetime.now(timezone.utc) et passer une date fixe dans Pytest` |
| **2. Zéro time.sleep() arbitraire dans les suites de tests** | sleep(0.2) réussit sur un PC rapide mais échoue 1 fois sur 4 sur un Agent Jenkins mutualisé sous forte charge CPU. | `Utiliser AsyncHTTPTestCase en mémoire ou une boucle de polling à timeout court (ex: pas de 20ms max 2s)` |
| **3. Valider le Contrat JSON / OpenAPI sur les vraies routes HTTP** | Renommer une clé JSON ou renvoyer "129.6" (str) au lieu de 129.6 (float) casse tous les clients mobiles et services aval malgré des mocks verts. | `Valider json.loads(response.body) contre le JSON Schema contractuel dans test_api_integration.py` |
| **4. Évolution d’API rétro-compatible (Additive Changes Only)** | Supprimer ou renommer brutalement un champ dans v1 oblige à déployer tous les microservices de l’entreprise à la même seconde (monolithe distribué). | `Ajouter le nouveau champ en gardant l’ancien (ou créer une route /api/v2/quote) avant dépréciation` |
| **5. Ordre d’exécution indépendant (Zéro état global muté)** | Le test B ne réussit que parce que le test A a rempli un dictionnaire global en mémoire juste avant lui. | `Réinitialiser chaque état via @pytest.fixture et vérifier l’indépendance en ordre aléatoire` |

**Test Pytest 100 % déterministe : Horloge UTC injectée + Validation stricte de Contrat JSON API :**

```python
from datetime import datetime, timezone
import pytest

# 1. Fonction métier pure avec injection d'horloge (0 appel caché au système -> 0 test flaky !)
def is_flash_promo_active(now_fn=lambda: datetime.now(timezone.utc)) -> bool:
    current = now_fn()
    return current.weekday() < 5 and 8 <= current.hour < 20

# 2. Validateur léger de Contrat d'API (garantit types + champs obligatoires pour les clients aval)
QUOTE_CONTRACT_REQUIRED = {
    "subtotal": (int, float),
    "discounted_subtotal": (int, float),
    "shipping": (int, float),
    "total": (int, float),
}

def assert_quote_contract(payload: dict) -> None:
    for field, expected_types in QUOTE_CONTRACT_REQUIRED.items():
        assert field in payload, f"Rupture de contrat API : champ obligatoire '{field}' supprimé !"
        assert isinstance(payload[field], expected_types) and not isinstance(payload[field], bool), (
            f"Rupture de contrat API : '{field}' doit être numérique, reçu {type(payload[field]).__name__}"
        )

def test_flash_promo_deterministic_at_midnight_sunday():
    # Même lancé un mardi à 14h, ce test fige dimanche 23h59 UTC de façon 100 % reproductible :
    fixed_sunday_night = lambda: datetime(2026, 5, 17, 23, 59, tzinfo=timezone.utc)
    assert is_flash_promo_active(now_fn=fixed_sunday_night) is False

def test_quote_contract_blocks_breaking_rename():
    valid_response = {"subtotal": 100.0, "discounted_subtotal": 80.0, "shipping": 0.0, "total": 86.4}
    assert_quote_contract(valid_response)

    # Si un développeur renomme "total" en "total_ttc", le contrat rougit immédiatement en CI :
    broken_response = {"subtotal": 100.0, "discounted_subtotal": 80.0, "shipping": 0.0, "total_ttc": 86.4}
    with pytest.raises(AssertionError, match="Rupture de contrat API"):
        assert_quote_contract(broken_response)
```

## 8. Sécurité dans la CI (Shift-Left Security : Dépendances Transitives, SAST, SCA & Secrets)

Historiquement, l'audit de sécurité avait lieu une fois par an, juste avant la mise en production — quand corriger une faille d'architecture coûtait des semaines de retard. Le « Shift-Left Security » (ou DevSecOps) renverse cette logique en exécutant des scanners automatisés à chaque Pull Request.

Un point théorique souvent ignoré des débutants concerne les dépendances transitives : lorsque vous écrivez simplement « tornado==6.6.1 » ou « requests » dans requirements.txt, pip installe en réalité tout un arbre de sous-dépendances invisibles (urllib3, certifi, idna...). Plus de 80 % du code qui tourne en production provient de ces bibliothèques tierces ! Chaque vulnérabilité publique reçoit un identifiant CVE et un score de gravité CVSS (de 0 à 10 : Low, Medium, High, Critical). C'est pourquoi une CI professionnelle combine 3 couches de défense complémentaires (et rappelle la règle absolue sur les secrets : si une clé API ou un token est poussé même 10 secondes sur GitHub, le supprimer dans un commit suivant NE SUFFIT PAS — il faut le révoquer immédiatement !).

| Approche / Outil | Principe | Quand l’utiliser |
| :--- | :--- | :--- |
| **1. SCA — Audit des Dépendances (pip-audit)** | Compare chaque paquet épinglé dans requirements.txt (ex: tornado==6.6.1) contre la base mondiale des vulnérabilités publiques (CVE / PyPA Advisory Database). | À chaque PR et chaque nuit (cron) : bloque la CI dès qu’une faille critique est publiée sur une librairie tierce. |
| **2. SAST — Analyse Statique Sécurité (bandit -r src/)** | Inspecte l’arbre syntaxique de votre code Python pour repérer injections SQL, eval()/exec(), mots de passe en dur, hashlib.md5() faible ou subprocess(..., shell=True). | À chaque commit dans le portail CI (rapide : < 2 secondes). |
| **3. Secret Scanning (gitleaks / pre-commit)** | Détecte les motifs de clés privées SSH, tokens GitHub (ghp_, github_pat_), clés AWS ou mots de passe avant même qu’ils n’atteignent le dépôt distant. | En local via .git/hooks/pre-commit ET côté serveur dans la CI. |

### Définition explicite : qu’est-ce que Bandit ? (Scanner SAST dédié à Python)

Bandit est un outil open-source d’analyse statique de sécurité (SAST — Static Application Security Testing), maintenu par la PyCQA (Python Code Quality Authority). Comme Ruff, il lit votre code Python au repos via son Arbre Syntaxique Abstrait (AST) SANS jamais l’exécuter, mais avec un objectif 100 % sécurité : il passe des dizaines de règles numérotées (B1xx à B7xx) pour repérer mots de passe codés en dur (B105), appels eval()/exec() dangereux (B307), injections SQL par f-string (B608), commandes shell risquées subprocess(..., shell=True) (B602), désérialisation pickle non fiable (B301) ou hachage MD5/SHA1 obsolète. Chaque alerte reçoit une Sévérité (LOW / MEDIUM / HIGH) et un Niveau de Confiance : le drapeau -ll dans « bandit -r src/ -ll » (récursif sur src/) bloque la CI (exit 1) dès une faille Moyenne ou Haute.

### Ne confondez jamais Ruff, Bandit et pip-audit !

Les trois outils tournent sans exécuter vos tests, mais chacun inspecte un périmètre différent : Ruff audite la QUALITÉ et le STYLE de votre code (bugs de syntaxe, imports morts, formatage) ; Bandit audite la SÉCURITÉ de VOTRE code écrit dans src/ (injections, secrets en dur, fonctions dangereuses) ; pip-audit (SCA) audite la SÉCURITÉ des BIBLIOTHÈQUES TIERCES listées dans requirements.txt (CVE publiques). En CI, on exécute toujours les trois dans l’ordre Fail-Fast.

**4 failles Python réelles bloquées par Bandit SAST vs leurs corrections sécurisées de production :**

```python
# === CODE VULNÉRABLE (Bloqué en ROUGE par "bandit -r src/ -ll" !) ===
import sqlite3, subprocess

DB_PASSWORD = "prod_password_en_dur"                        # [B105] Secret codé en dur dans Git !
discount = eval(user_promo_formula)                         # [B307] Exécution arbitraire de code (RCE) !
cursor.execute(f"SELECT * FROM orders WHERE id={order_id}") # [B608] Injection SQL (ex: "1 OR 1=1") !
subprocess.run(f"ls {user_dir}", shell=True)                # [B602] Injection de commande Shell !

# === CODE DURCI DE PRODUCTION (0 alerte Bandit SAST) ===
import os, sqlite3, subprocess

DB_PASSWORD = os.environ["DB_PASSWORD"]                     # Injecté en mémoire (Vault / Env, jamais dans Git)
discount = float(user_promo_rate)                           # Conversion typée stricte (jamais eval())
cursor.execute("SELECT * FROM orders WHERE id = ?", (order_id,))  # Requête SQL paramétrée (anti-SQLi)
subprocess.run(["ls", user_dir], shell=False, check=True)   # Liste d'arguments sans interpréteur shell !
```

**Exécuter les 2 couches SAST (votre code) + SCA (paquets tiers) dans votre .venv Ubuntu :**

```bash
# 1. SAST : auditer tout src/ (-r récursif, -ll bloque sévérités Moyennes et Hautes uniquement) :
bandit -r src/ -ll

# 2. SCA : confronter toutes les versions figées de requirements.txt à la base mondiale des CVE :
pip-audit -r requirements.txt
```

## 9. Industrialiser la CI en Réseau Privé : SonarQube (Quality Gate, Métriques A–E, Clean as You Code) & Nexus (Proxy PyPI)

Dans une banque ou un réseau industriel déconnecté d'Internet, deux questions majeures arrivent dès le Jour 2 : comment gouverner la qualité et la sécurité du code sur la durée pour 50 développeurs (au-delà des outils locaux Ruff/Bandit), et comment exécuter pip install sans accès à pypi.org ?

• Pourquoi SonarQube en PLUS de Ruff et Bandit ? Ruff et Bandit sont des garde-fous rapides (< 1 s) sur un commit isolé, mais ils n'ont aucune mémoire historique. SonarQube Community (On-Premise :9000) est le tour de contrôle centralisée qui agrège sur des mois : (1) la Fiabilité (Bugs : erreurs de logique, divisions par zéro, ressources non fermées), (2) la Sécurité (Vulnérabilités OWASP avérées + Security Hotspots à auditer par un humain), (3) la Maintenabilité (Code Smells, dette technique estimée en heures/jours, Complexité Cognitive), (4) la Couverture de tests (importée depuis Pytest coverage.xml), et (5) les Duplications de code (% de blocs copiés-collés). Chaque axe reçoit une note claire de A (irréprochable) à E (critique).

• Quality Profile vs Quality Gate (ne jamais les confondre !) : le « Quality Profile » est la LISTE DES RÈGLES actives pour un langage (ex : les 250 règles Python du profil « Sonar Way »). Le « Quality Gate » est le CONTRAT PASS/FAIL qui bloque la Pull Request si un seuil est franchi (ex : couverture < 80 %, duplication > 3 %, ou note Fiabilité/Sécurité pire que A).

• L'approche « Clean as You Code » (New Code vs Overall Code) : sur un projet vieux de 8 ans contenant 1 500 avertissements hérités, exiger 0 avertissement partout bloquerait toute l'entreprise. SonarQube distingue l'Overall Code (tout l'historique) du New Code (uniquement les lignes ajoutées ou modifiées depuis la dernière release ou sur la Pull Request) et applique le Quality Gate strictement sur le New Code : chaque sprint laisse la base de code plus propre qu'il ne l'a trouvée !

• Sonatype Nexus OSS / Artifactory (Proxy PyPI :8081) & Bundles Air-Gap : met en cache interne tous vos paquets Python (.whl) via /etc/pip.conf et protège contre la Dependency Confusion. En mode Air-Gap strict (zéro réseau), pip download + pip install --no-index permet d'installer requirements.txt 100 % hors-ligne !

> **Pratique immédiate & Ateliers Dédiés (3h30)**
> L'Étape 8 du TP Jour 2 vous fait créer votre premier bundle Python 100 % hors-ligne (pip download / --no-index) et générer les rapports coverage.xml + junit-report.xml attendus par SonarQube. Pour déployer le serveur SonarQube (:9000), provoquer un vrai Quality Gate ROUGE puis repasser au VERT, ouvrez Addendum -> 5. Stack On-Premise -> 3. SonarQube & Trivy.

```mermaid
flowchart LR
  DEV["1. Code Python +
pytest --cov-report=xml"] --> SCAN["2. SonarScanner CLI
(lit sonar-project.properties
+ coverage.xml)"]
  SCAN -->|"Upload rapport"| SQ["3. SonarQube Server :9000
(Compute Engine +
Elasticsearch / DB)"]
  SQ -->|"Quality Gate
(-Dsonar.qualitygate.wait=true)"| GATE{"4. Verdict New Code
0 Bug, 0 Faille,
Cov >= 80%, Dup < 3%"}
  GATE -->|"PASSED (Exit 0)"| OK["CI VERTE :
Merge PR autorisé"]
  GATE -->|"FAILED (Exit != 0)"| KO["CI ROUGE :
Merge PR bloqué"]
```

> *Cycle complet SonarQube en CI : Pytest génère coverage.xml, SonarScanner envoie l’analyse au serveur (:9000) et attend le verdict bloquant du Quality Gate.*

| Règle / Point clé | Risque / Pourquoi | Bonne pratique |
| :--- | :--- | :--- |
| **Reliability (Bugs) — Note A à E** | Code qui va planter ou produire un résultat faux en production (NoneType, boucle infinie, fuite de descripteur). | `Seuil Sonar Way (New Code) : 0 nouveau Bug (Note A obligatoire)` |
| **Security (Vulnerabilities & Hotspots)** | Failles OWASP Top 10 exploitables (injection SQL, eval(), secret en dur) ou zones sensibles (regex ReDoS, crypto, subprocess). | `0 Vulnérabilité (Note A) + 100 % des Security Hotspots audités sur le New Code` |
| **Maintainability (Code Smells & Complexité Cognitive)** | Fonctions « plat de spaghettis » impossibles à relire (if/for imbriqués sur 6 niveaux) faisant exploser le temps de maintenance. | `Ratio de Dette Technique <= 5 % (Note A) et découpage des fonctions > 15 de complexité cognitive` |
| **Coverage (Pytest coverage.xml) & Duplications** | Nouveau code livré sans filet de tests ou logique métier copiée-collée dans 4 fichiers (un correctif oublie les 3 autres copies). | `Couverture >= 80 % et Duplications <= 3 % sur le New Code` |
| **Piège n°1 : Oublier -Dsonar.qualitygate.wait=true** | Par défaut, sonar-scanner envoie le rapport et rend la main avec Exit 0 AVANT que SonarQube ait calculé le verdict : la CI reste VERTE sur un Quality Gate ROUGE ! | `Toujours passer -Dsonar.qualitygate.wait=true (ou waitForQualityGate dans Jenkins)` |
| **Piège n°2 : Shallow Clone (fetch-depth: 1) en CI** | Sans historique Git complet, SonarQube ne peut pas lancer git blame ni identifier quelles lignes font partie du « New Code » ! | `Toujours cloner avec fetch-depth: 0 (historique complet) dans le job SonarQube` |

## 10. Culture CI d’Entreprise : Trunk-Based Development, « Stop the Line », Tests Flaky & Quality Gate

L'Intégration Continue n'est pas seulement un outil technique (Pytest ou GitHub Actions) : c'est d'abord une discipline d'équipe héritée du Lean Manufacturing (Toyota). Deux principes culturels font toute la différence entre une équipe qui livre sereinement 10 fois par jour et une équipe bloquée en permanence :

• Trunk-Based Development (petits lots fréquents) : Plutôt que de travailler 3 semaines sur une branche géante de 4 000 lignes (qui provoquera des conflits massifs et des revues impossibles), chaque développeur découpe son travail en petites Pull Requests fusionnées chaque jour sur main (le « tronc »). Si une fonctionnalité n'est pas finie, on la masque derrière un Feature Flag (variable booléenne) plutôt que de la laisser diverger hors de main.

• Le principe « Stop the Line » (la corde Andon) & Tolérance zéro aux tests Flaky : Si un build casse sur main, réparer la CI (ou faire git revert) devient la priorité N°1 de toute l'équipe avant d'ajouter la moindre nouvelle fonctionnalité. De même, un test « flaky » (qui échoue 1 fois sur 5 sans raison apparente) détruit la confiance dans la CI car les développeurs prennent l'habitude d'ignorer le rouge et de cliquer sur « Re-run » : un test flaky doit être immédiatement mis en quarantaine et rendu déterministe.

• Budgets de temps (< 5 minutes) : En plaçant les contrôles par ordre croissant de lenteur (Ruff 0.2s -> Bandit 1s -> Unitaires 0.5s -> Intégration Tornado 2s) dans un script strict (set -euo pipefail) relié aux Branch Protection Rules de main, le Quality Gate protège la production sans jamais ralentir les développeurs.

```mermaid
flowchart LR
  PR["Pull Request"] --> G1["1. Ruff Lint
(0.2s)"]
  G1 -->|"exit 0"| G2["2. Sécurité
Bandit + pip-audit"]
  G2 -->|"exit 0"| G3["3. Tests Unitaires
Pytest (< 1s)"]
  G3 -->|"exit 0"| G4["4. Intégration Tornado
+ Couverture >= 80%"]
  G4 -->|"exit 0"| MERGE["Quality Gate VERT
PR fusionnable !"]
  G1 -.->|"exit != 0"| RED["BLOQUÉ (Fail-Fast)"]
  G2 -.->|"exit != 0"| RED
  G3 -.->|"exit != 0"| RED
  G4 -.->|"exit != 0"| RED
```

> *Portail CI complet (Quality Gate) : les vérifications les plus rapides tournent en premier pour un retour immédiat.*

## 11. Idées Reçues & Erreurs Classiques de Débutant en CI, Tests, Mocks & Couverture

En Intégration Continue, le piège le plus dangereux n'est pas un pipeline ROUGE (qui vous avertit honnêtement d'un problème), mais un pipeline « FAUX VERT » : tous les voyants sont verts alors que la logique métier, les dépendances ou la sécurité sont percées de toutes parts.

Clarifions les 8 grandes idées reçues conceptuelles sur la CI, les tests, les mocks et la couverture de code, puis les 8 erreurs pratiques de débutant à bannir dès aujourd'hui :

> **Règle d’Or d’un Test Automatisé Fiable : « Si je casse le code, le test DOIT rougir »**
> Vous doutez de l'efficacité d'un test unitaire que vous venez d'écrire ? Faites l'expérience du saboteur pendant 10 secondes : inversez volontairement un signe (+ au lieu de -) dans src/pricing.py et relancez pytest. Si pytest reste VERT malgré votre sabotage, votre test est une coquille vide !

```mermaid
flowchart LR
  TRAP["Pourquoi un build « FAUX VERT » arrive en prod ?"] --> C1["Piège 1 : Bash sans set -euo pipefail
(ruff échoue -> script renvoie quand même exit 0)"]
  TRAP --> C2["Piège 2 : Fonction appelée sans assert
(couverture 95% mais 0 vérification métier)"]
  TRAP --> C3["Piège 3 : Tout est Mocké
(le vrai serveur HTTP Tornado n'a jamais démarré)"]
  C1 --> FIX["Parade : set -euo pipefail + --cov-branch + Tests d'intégration réels AsyncHTTPTestCase"]
  C2 --> FIX
  C3 --> FIX
```

> *Les 3 causes majeures d’un pipeline « Faux Vert » en entreprise et la triple parade appliquée sur PulseOrder.*

### Vrai / Faux — Déconstruire les idées reçues & fausses croyances

| Idée reçue (Faux) | Réalité technique sous le capot (Vrai) | Impact concret & Bon réflexe |
| :--- | :--- | :--- |
| **« Faire de la CI, c’est simplement avoir installé Jenkins ou GitHub Actions »** | La CI est d’abord une pratique d’équipe : fusionner son travail sur main au moins une fois par jour. Faire tourner Jenkins sur une branche isolée pendant 3 semaines, c’est de l’isolation continue — le carnage des conflits aura quand même lieu à la fin ! | Découpez vos tâches en petites Pull Requests quotidiennes (< 200 lignes) protégées par des Feature Flags. |
| **« Pytest affiche 100 % de tests VERTS, donc mon application n’a pas de bug »** | Comme l’a formulé Dijkstra : « Les tests prouvent la présence de bugs, jamais leur absence ». Si vos tests ne vérifient que le cas idéal (2 + 2 == 4), votre code plantera dès le premier panier vide, prix négatif ou timeout réseau. | Pour chaque fonction, testez systématiquement : cas nominal + valeurs limites (0, vide) + cas d’erreur attendus (pytest.raises). |
| **« 90 % de couverture de code (coverage) prouve que 90 % des fonctionnalités sont justes »** | La couverture de lignes mesure uniquement quelles lignes Python ont été traversées, PAS si leur résultat a été vérifié par un assert ! Une fonction exécutée sans assert (ou un if sans else testé) gonfle le score artificiellement. | Activez la couverture de branches (--cov-branch), inspectez les lignes manquantes (term-missing) et exigez de vraies assertions métier. |
| **« Plus on met de Mocks partout, plus les tests sont professionnels »** | Abuser des Mocks finit par tester que vos Mocks renvoient bien ce que vous leur avez programmé de renvoyer ! Si la vraie route HTTP Tornado ou le vrai schéma SQL change, 100 % des tests mockés restent VERTS alors que la prod crashe. | Mockez uniquement l’extérieur imprévisible (API bancaire tierce, horloge), mais gardez de vrais tests d’intégration AsyncHTTPTestCase. |
| **« Les tests End-to-End (navigateur complet) suffisent puisqu’ils testent comme un vrai client »** | C’est l’anti-pattern du Cône de Glace : une suite composée à 90 % de tests E2E met 45 minutes, casse au moindre changement de texte CSS et dit « échec » sans indiquer quelle fonction Python est fautive. | Respectez la Pyramide : ~70 % d’unitaires (< 5 ms), ~20 % d’intégration API (~100 ms), ~10 % d’E2E sur les parcours vitaux. |
| **« Un Linter (Ruff) ne sert qu’à faire joli sur les espaces et les guillemets »** | Le formatage (ruff format) est esthétique, mais l’analyse statique AST (ruff check + bandit) parse l’arbre syntaxique pour attraper de vrais crashes avant exécution : variable non définie (F821), argument mutable piégé (B006) ou eval() dangereux. | Placez ruff check et bandit en toute première étape Fail-Fast (0,2 seconde) avant même de lancer Pytest. |
| **« Bandit (SAST) est vert, donc notre application Python n’a aucune faille de sécurité »** | Bandit (SAST) ne lit que VOTRE code dans src/. Or 80 à 90 % du code réellement exécuté en mémoire provient des bibliothèques tierces installées via pip, qui peuvent contenir une CVE critique publiée hier ! | Combinez toujours les deux : SAST sur votre code (bandit -r src/) + SCA sur vos dépendances (pip-audit -r requirements.txt). |
| **« Un environnement virtuel .venv est une mini machine virtuelle qui ralentit Python »** | .venv n’émule aucun matériel ni système d’exploitation (0 % de surcoût CPU ou RAM). C’est un simple dossier contenant un lien vers python3 et son propre répertoire site-packages/ isolé du système Ubuntu. | Un projet = un .venv dédié hors de Git (listé dans .gitignore), alimenté par un requirements.txt aux versions figées (==). |

### Erreurs classiques de débutant en pratique

| Erreur de débutant (À bannir) | Danger réel sous le capot | Réflexe d’Ingénieur Conscient |
| :--- | :--- | :--- |
| `pip install tornado ; (globalement hors .venv)` | Pollue le Python système d'Ubuntu (bloqué par PEP 668 sur Ubuntu 24.04) et installe des versions flottantes impossibles à reproduire sur l'agent CI. | `python3 -m venv .venv ; source .venv/bin/activate ; pip install -r requirements.txt` |
| `requirements.txt sans == ; (ex: tornado au lieu de ==6.4.2)` | Vendredi tout passe en v6.4 ; dimanche soir une v7.0 incompatible sort sur PyPI : lundi matin votre pipeline CI casse alors que personne n'a touché au code ! | `Épingler toutes les versions : ; tornado==6.6.1 ; pytest==9.0.3` |
| `Script Bash CI sans ; set -euo pipefail` | En Bash par défaut, seul le code retour de la DERNIÈRE ligne compte : si ruff échoue à la ligne 3 mais qu'un echo réussit à la ligne 10, le script renvoie exit 0 (FAUX VERT) ! | `#!/usr/bin/env bash ; set -euo pipefail` |
| `Test sans assert ou avec ; try / except: pass` | Exécute la fonction (ce qui monte la couverture à 100 % !) mais avale les erreurs sans jamais faire échouer Pytest : un test fantôme qui ne protège rien. | `Assertions explicites (assert ...) ; + with pytest.raises(ValueError):` |
| `Tests dépendant de l’ordre, ; de datetime.now() ou du Web` | Crée des tests « Flaky » (verts à 14h, rouges à minuit ou quand le Wi-Fi coupe). L'équipe finit par ne plus croire au rouge et clique sur Re-run à l'aveugle. | `Fixtures isolées (tmp_path), ; horloge/taux injectés en paramètres` |
| `Commiter le dossier .venv/ ; ou __pycache__/ dans Git` | Envoie 4 000 fichiers binaires compilés pour votre chemin local (/home/alice/...) dans Git : alourdit le dépôt de 150 Mo et casse chez tous vos collègues. | `Mettre .venv/ et __pycache__/ ; dans .gitignore dès la minute 1` |
| `Ajouter # noqa ou # nosec ; pour faire taire le linter` | Débrancher le détecteur de fumée n'éteint pas l'incendie : vous masquez une variable non initialisée ou un mot de passe en dur qui explosera en production. | `Lire la règle exacte (ruff rule F821) ; et corriger le vrai défaut` |
| `Corriger un bug sans écrire ; de Test de Régression` | Vous réparez le bug à la main aujourd'hui ; trois semaines plus tard, un refactoring réintroduit exactement le même bug en production sans que la CI ne bronche. | `1) Écrire le test qui reproduit (ROUGE) ; 2) Corriger le code (VERT garanti à vie)` |

**Vérifier qu’un portail CI ne laisse passer aucun « Faux Vert » (Branches + Sabotage + Dépendances) :**

```bash
# 1. Mesurer la vraie couverture de BRANCHES (if/else) et afficher les lignes non testées :
pytest -v --cov=src --cov-branch --cov-report=term-missing --cov-fail-under=80

# 2. Vérifier que votre script CI propage bien un code de sortie non-nul (exit != 0) en cas d'erreur :
bash -n scripts/ci-gate.sh                 # Vérifie la syntaxe Bash
head -n 3 scripts/ci-gate.sh               # Doit contenir : set -euo pipefail

# 3. Combiner analyse de VOTRE code (SAST) + analyse des PAQUETS TIERS (SCA) :
bandit -r src/ -ll && pip-audit -r requirements.txt
```

## Matrice de Diagnostic & Dépannage

| Symptôme / Erreur | Cause probable | Action corrective |
| :--- | :--- | :--- |
| `ruff check . échoue (exit 1 — Étape 1 rouge, Pytest ignoré)` | Erreur de syntaxe Python, import inutilisé (F401) ou variable non définie (F821) détectée avant les tests. | Lisez le fichier et la ligne affichés par Ruff (ex: src/pricing.py:1:8), corrigez (ou testez ruff check --fix) et relancez. |
| `AssertionError : assert 0.0 == 12.0 (Étape 2 rouge)` | Régression métier ! Une formule de calcul (seuil de port gratuit, remise promo ou TVA) ne respecte plus le contrat. | Comparez la valeur obtenue vs attendue dans la sortie Pytest et corrigez src/pricing.py. |
| `Unitaires VERTS, mais Test d'Intégration Tornado ROUGE (HTTP 500 au lieu de 200)` | La fonction de calcul est juste, mais la plomberie HTTP (route, désérialisation JSON ou statut dans src/app.py) est cassée. | Inspectez les handlers Tornado dans src/app.py : c'est la preuve concrète qu'il faut combiner tests unitaires ET intégration ! |
| `FAIL Required test coverage of 80% not reached (Étape 4 rouge)` | De nouvelles branches if/else ont été ajoutées sans écrire les tests correspondants. | Regardez la colonne "Missing" de pytest --cov-report=term-missing et ajoutez un test pour ces lignes exactes. |
| `Test « Flaky » (passe parfois au vert, échoue parfois au rouge sans rien changer)` | Le test dépend d'une donnée imprévisible : l'heure système (datetime.now()), random ou une API Internet externe. | Rendez le test 100 % déterministe en passant des valeurs fixes en paramètres (comme tax_rate=0.08). |
