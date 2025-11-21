# Frontend - Application de Gestion des Déchets

Application React moderne avec TailwindCSS pour la gestion intelligente des déchets et du recyclage.

## 🚀 Technologies utilisées

- **React** 18
- **TailwindCSS** 3 - Framework CSS moderne
- **React Router** - Navigation
- **Axios** - Requêtes HTTP
- **Keycloak** - Authentification

## 📦 Installation

```bash
npm install
```

## ⚙️ Configuration

Le fichier `.env` contient les variables d'environnement :

```env
REACT_APP_API_URL=http://localhost:3000/api
REACT_APP_KEYCLOAK_URL=http://localhost:8080
REACT_APP_KEYCLOAK_REALM=waste-management
REACT_APP_KEYCLOAK_CLIENT_ID=waste-management-api
```

## 🏃 Démarrage

```bash
npm start
```

L'application sera accessible sur : **http://localhost:3000**

## 📁 Structure du projet

```
src/
├── components/          # Composants réutilisables
│   └── ProtectedRoute.js
├── context/             # Contexts React (Auth, etc.)
│   └── AuthContext.js
├── pages/               # Pages de l'application
│   ├── Home.js         # Page d'accueil
│   ├── Login.js        # Page de connexion
│   └── Dashboard.js    # Tableau de bord
├── services/            # Services API
│   ├── api.js          # Configuration Axios
│   └── auth.js         # Service d'authentification
├── App.js              # Composant principal
└── index.js            # Point d'entrée
```

## 🎨 Design

L'application utilise TailwindCSS avec :
- Palette de couleurs verte (éco-responsable)
- Design moderne et épuré
- Interface responsive
- Animations fluides

## 🔐 Authentification

L'authentification se fait via Keycloak :
1. L'utilisateur se connecte avec ses identifiants Keycloak
2. Un token JWT est récupéré et stocké localement
3. Ce token est automatiquement ajouté à chaque requête API

## 🛣️ Routes

- `/` - Page d'accueil (publique)
- `/login` - Connexion (publique)
- `/dashboard` - Tableau de bord (protégée)

## 🔧 Développement

### Ajouter une nouvelle page

1. Créer le fichier dans `src/pages/`
2. Importer dans `App.js`
3. Ajouter la route dans le Router

### Appeler l'API

```javascript
import api from '../services/api';

// GET
const response = await api.get('/endpoint');

// POST
const response = await api.post('/endpoint', data);
```

Le token d'authentification est automatiquement ajouté aux requêtes.

## 📝 TODO

- [ ] Ajouter page de création de signalements
- [ ] Ajouter liste des tutoriels
- [ ] Ajouter carte des centres de recyclage
- [ ] Ajouter page de classement communautaire
- [ ] Ajouter notifications en temps réel (Socket.io)

## 🎯 Prochaines fonctionnalités

- Système de notifications push
- Carte interactive avec géolocalisation
- Profil utilisateur détaillé
- Historique des actions
- Statistiques personnelles

---

**Note** : Assurez-vous que le backend et Keycloak sont démarrés avant de lancer le frontend.
