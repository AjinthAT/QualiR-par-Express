# ⚡ QualiRépar Express — Mac Serial & Photo Assistant

Application fullstack dédiée aux réparateurs d'ordinateurs Mac sous le dispositif **QualiRépar (Bonus Réparation)**. 

Elle élimine la friction de la saisie manuelle en permettant d'envoyer la photo du numéro de série depuis un smartphone directement sur l'ordinateur de travail en temps réel, avec extraction automatique par **OCR** et boutons de **copie 1-clic**.

---

## ✨ Fonctionnalités Principales

- 📱 **Interface Mobile Dédiée Appareil Photo** : Prenez en photo l'étiquette sous le Mac ou la fenêtre *"À propos de ce Mac"*.
- 🔍 **OCR Numéro de Série Apple Automatique** : Tesseract.js analyse l'image en local sur le téléphone et détecte les numéros de série Apple (ex: `C02C1234MD6R`, `F4GY40XXH7VY`, `G0XY...`).
- ⚡ **Synchronisation PC en Temps Réel (WebSockets)** : Dès qu'une photo est prise sur mobile, la fiche Mac apparaît immédiatement sur l'écran PC sans rafraîchir la page.
- 📋 **Bouton Copier le N° de Série (1-Clic)** : Copie instantanée du numéro dans le presse-papier pour coller sur le portail QualiRépar.
- 🖼️ **Téléchargement & Copie d'Image Prête à l'Emploi** : Nom de fichier propre (`MAC_[SERIAL]_[DATE].jpg`) pour le glisser-déposer sur le portail QualiRépar.
- 🔗 **Flash QR Code Appairage Rapide** : Génération automatique d'un QR code sur le PC permettant de connecter n'importe quel smartphone sur le réseau Wi-Fi en 2 secondes.
- 📊 **Tableau de Bord & Historique** : Suivi des dossiers (*À traiter*, *Soumis QualiRépar*, *Validé*), filtres par statut et barre de recherche client/série.

---

## 🛠️ Stack Technique

- **Frontend** : React 18, Vite, Tailwind CSS, Lucide Icons, Tesseract.js (OCR)
- **Backend** : Node.js, Express, WebSockets (`ws`), Multer (upload d'images), QRCode
- **Base de données** : Fichier JSON léger persistant (`data/captures.json`)

---

## 🚀 Démarrage Rapide

### Prérequis
- [Node.js](https://nodejs.org/) (v18 ou supérieur)

### Installation

```bash
# 1. Cloner ou se placer dans le projet
cd c:\TRAVAIL\Kalina\QualiRepar

# 2. Installer les dépendances
npm install

# 3. Compiler les assets pour la production
npm run build

# 4. Lancer le serveur
npm start
```

### Utilisation au quotidien

1. Sur votre **PC**, ouvrez **`http://localhost:3001`** dans votre navigateur.
2. Cliquez sur le bouton **"Flash QR"** en haut de l'écran.
3. Avec votre **smartphone** (connecté au même Wi-Fi), scannez le QR code.
4. Prenez la photo du Mac client : le numéro de série est extrait automatiquement et la fiche apparaît instantanément sur votre PC.
5. Sur votre PC, cliquez sur **"Copier N°"** pour remplir votre dossier QualiRépar !

---

## 📡 Endpoints REST API

| Méthode | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/network-info` | Récupère l'IP locale et le QR Code d'appairage mobile |
| `GET` | `/api/captures` | Liste toutes les captures Mac |
| `POST` | `/api/captures` | Reçoit une nouvelle photo Mac + N° de série depuis le téléphone |
| `PUT` | `/api/captures/:id` | Met à jour le statut du dossier ou le N° de série |
| `DELETE` | `/api/captures/:id` | Supprime une capture et son fichier image |

---

## 📁 Structure du Projet

```text
QualiRepar/
├── client/              # Code source React (components, OCR, assets)
├── server/
│   └── index.js         # Serveur Express, REST API & WebSockets
├── uploads/             # Dossier des photos stockées
├── data/
│   └── captures.json    # Base de données locale
├── dist/                # Bundle de production Vite
├── package.json
└── README.md
```

---

## 📄 Licence
ISC — Développé pour optimiser les flux de réparation Mac & QualiRépar.
