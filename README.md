# QualiRépar Express

> Capture mobile, lecture OCR et suivi en temps réel des justificatifs Mac pour les dossiers QualiRépar.

QualiRépar Express évite la saisie manuelle du numéro de série : un réparateur prend une photo depuis son téléphone, confirme la valeur détectée par OCR, puis retrouve instantanément la fiche sur son poste de travail. Depuis le tableau de bord, il peut copier le numéro de série, télécharger la photo et suivre l’avancement du dossier.

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Démarrage rapide](#démarrage-rapide)
- [Utilisation](#utilisation)
- [Architecture](#architecture)
- [API et synchronisation](#api-et-synchronisation)
- [Données et sécurité](#données-et-sécurité)
- [Développement](#développement)
- [Dépannage](#dépannage)

## Fonctionnalités

- Capture photo depuis un smartphone avec caméra arrière.
- Prétraitement et OCR local dans le navigateur pour suggérer un numéro de série Apple.
- Validation manuelle du numéro avant envoi.
- Appairage PC / mobile par QR code sur le réseau local.
- Synchronisation temps réel des nouvelles captures avec WebSocket.
- Recherche, filtres et statuts : **À traiter**, **Transmise**, **Validée**.
- Copie du numéro de série, copie/téléchargement de la photo et aperçu grand format.
- Interface responsive avec vues bureau et mobile.

## Démarrage rapide

### Prérequis

- [Node.js](https://nodejs.org/) 18 ou plus récent (version LTS 24 recommandée)
- Un ordinateur et un smartphone connectés au même réseau Wi-Fi

### Installer Git (uniquement pour le clonage)

Git n’est pas nécessaire si vous téléchargez l’archive ZIP. Il est requis uniquement pour la commande `git clone`.

<details>
<summary><strong>macOS</strong></summary>

Dans le Terminal, lancez :

```bash
xcode-select --install
```

Acceptez la fenêtre d’installation des outils de ligne de commande Apple, puis vérifiez :

```bash
git --version
```

Si vous utilisez déjà Homebrew, cette alternative installe une version gérée par Homebrew :

```bash
brew install git
```

Les options officielles sont détaillées sur [git-scm.com/install/mac](https://git-scm.com/install/mac).

</details>

<details>
<summary><strong>Windows</strong></summary>

1. Téléchargez et lancez l’installateur [Git for Windows](https://git-scm.com/install/windows).
2. Conservez les options recommandées par défaut ; assurez-vous que Git est ajouté au `PATH` lorsque l’installateur le propose.
3. Ouvrez PowerShell et vérifiez l’installation avec :

   ```powershell
   git --version
   ```

</details>

<details>
<summary><strong>Linux</strong></summary>

Installez Git avec le gestionnaire de paquets de votre distribution, puis vérifiez avec `git --version`.

```bash
# Ubuntu / Debian
sudo apt update && sudo apt install -y git

# Fedora
sudo dnf install -y git

# Arch Linux
sudo pacman -S git
```

Les instructions complètes sont disponibles sur [git-scm.com/install/linux](https://git-scm.com/install/linux).

</details>

### Option 1 — Cloner avec Git

```bash
git clone https://github.com/AjinthAT/qualirepar-express.git
cd QualiR-par-Express
./start.sh
```

### Option 2 — Télécharger sans Git

1. Sur GitHub, cliquez sur **Code**, puis **Download ZIP**.
2. Extrayez l’archive et ouvrez un terminal dans le dossier extrait.
3. Lancez le script :

   ```bash
   chmod +x start.sh
   ./start.sh
   ```

> Le `chmod` n’est nécessaire que pour une archive ZIP. Après un clonage Git, le droit d’exécution de `start.sh` est conservé.

L’application est ensuite disponible sur `http://localhost:3001`.

Le serveur affiche également l’adresse réseau locale à utiliser par le smartphone. Les dossiers `data/` et `uploads/` sont créés automatiquement au premier lancement.

`start.sh` vérifie Node.js et npm, installe les dépendances si nécessaire, compile l’interface puis démarre le serveur. Il n’installe pas Node.js automatiquement : l’installation système varie selon macOS et Linux. Si Node.js manque, le script affiche le lien officiel de téléchargement.

### Lancement manuel

```bash
npm ci
npm run build
npm start
```

## Utilisation

1. Sur le PC, ouvrez `http://localhost:3001`.
2. Cliquez sur **Connecter un smartphone** ou l’icône QR.
3. Scannez le QR code avec le téléphone, connecté au même Wi‑Fi.
4. Prenez une photo de l’étiquette du Mac ou de la fenêtre « À propos de ce Mac ».
5. Vérifiez ou corrigez le numéro de série proposé par l’OCR, puis transmettez la capture.
6. De retour sur le PC, copiez le numéro et récupérez la photo pour compléter le dossier QualiRépar.

## Architecture

```text
src/
├── App.jsx                    # État applicatif, API REST et WebSocket
├── components/
│   ├── DesktopDashboard.jsx   # Tableau de bord, métriques, recherche et filtres
│   ├── MacCard.jsx            # Carte d’une capture et actions associées
│   ├── MobileCapture.jsx      # Appareil photo, OCR et formulaire mobile
│   ├── Header.jsx             # Navigation et état de synchronisation
│   └── QrModal.jsx            # Appairage smartphone
├── utils/ocr.js               # Prétraitement image et extraction OCR
└── index.css                  # Tokens visuels et styles globaux

server/index.js                # Express, API REST, fichiers et WebSocket
data/captures.json             # Index des captures (non versionné)
uploads/                       # Photos reçues (non versionnées)
dist/                          # Build Vite servi par Express (non versionné)
```

### Flux de données

```text
Smartphone
  └─ photo → OCR dans le navigateur → POST /api/captures
                                           │
                                           ├─ photo : uploads/
                                           ├─ fiche : data/captures.json
                                           └─ événement WebSocket
                                                            │
Poste de travail ← tableau de bord mis à jour en direct ───┘
```

## API et synchronisation

| Méthode | Route | Usage |
| --- | --- | --- |
| `GET` | `/api/network-info` | Adresse réseau et QR code d’appairage |
| `GET` | `/api/captures` | Liste des captures, de la plus récente à la plus ancienne |
| `POST` | `/api/captures` | Création d’une capture multipart avec `photo`, `serialNumber`, `clientRef` et `notes` |
| `PUT` | `/api/captures/:id` | Mise à jour du statut ou des métadonnées |
| `DELETE` | `/api/captures/:id` | Suppression de la fiche et de sa photo |

Les clients WebSocket reçoivent les événements suivants :

| Événement | Contenu |
| --- | --- |
| `NEW_CAPTURE` | Nouvelle fiche créée |
| `UPDATE_CAPTURE` | Fiche modifiée |
| `DELETE_CAPTURE` | Identifiant de la fiche supprimée |

Les valeurs de statut utilisées par l’interface sont `pending`, `qualirepar_submitted` et `completed`.

## Données et sécurité

Les photos et numéros de série sont des données opérationnelles potentiellement sensibles.

- Les données ne sont pas commitées : `data/captures.json` et le contenu de `uploads/` sont ignorés par Git.
- L’OCR s’exécute dans le navigateur du téléphone. La photo n’est envoyée au serveur qu’après l’action explicite de transmission.
- Cette version est conçue pour un **réseau local de confiance**. Elle ne comporte ni authentification, ni chiffrement HTTPS, ni contrôle d’accès aux captures.
- Ne l’exposez pas sur Internet. Pour un déploiement professionnel, ajoutez HTTPS, une authentification, un appairage par jeton, des limites d’upload et une sauvegarde des données.

### Sauvegarde

Arrêtez le serveur avant de copier les dossiers suivants :

```text
data/
uploads/
```

Ils suffisent à restaurer l’historique et les photos sur une nouvelle installation du projet.

## Développement

### Compiler l’interface

```bash
npm run build
```

Le build est généré dans `dist/` puis servi par Express. La commande `npm start` démarre le serveur sur le port `3001` par défaut.

### Changer le port

```bash
PORT=4000 npm start
```

Sous Windows PowerShell :

```powershell
$env:PORT=4000; npm start
```

### Vérifications disponibles

```bash
npm run build
npm audit --omit=dev
```

Le projet ne possède pas encore de tests automatisés ni de script de lint. Toute évolution du flux de capture ou du serveur doit être vérifiée manuellement sur un PC et un smartphone.

## Dépannage

### Le smartphone ne peut pas ouvrir le lien

- Vérifiez que le téléphone et le PC utilisent le même Wi-Fi.
- Autorisez Node.js dans le pare-feu du PC pour le réseau privé.
- Ouvrez de nouveau le QR code : l’adresse IP locale peut changer après une reconnexion réseau.

### Le QR code ne s’affiche pas

- Attendez quelques secondes après le lancement du serveur.
- Rechargez la page PC.
- Vérifiez que l’endpoint `http://localhost:3001/api/network-info` répond.

### L’OCR ne détecte pas le numéro de série

- Photographiez l’étiquette de près, avec une lumière uniforme.
- Évitez les reflets et le flou.
- Saisissez ou corrigez manuellement le numéro avant l’envoi : la validation humaine reste indispensable.

### La capture n’apparaît pas sur le PC

- Vérifiez l’indicateur de synchronisation dans l’en-tête.
- Rechargez la page : les captures sont conservées dans `data/captures.json`.
- Consultez les logs du terminal qui exécute `npm start`.

## Licence

Distribué sous licence ISC.
