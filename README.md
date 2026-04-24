# 🛡️ ALGÉRIE SENTINEL v3
### Système National de Surveillance & Détection Multidomaine
**Fondé & Conçu par KHEDIM BENYAKHLEF dit BENY-JOE**

---

## 📋 NOUVELLES FONCTIONNALITÉS v3

| Module | Description | Fichier |
|--------|-------------|---------|
| 🗺 **Dashboard C2 avancé** | Filtres par wilaya/menace/priorité, WebSocket live | `public/dashboard.html` |
| ⚡ **WebSocket temps réel** | Alertes broadcast instantanées, simulation live | `server/server.js` |
| 💬 **Chat Chiffré** | 8 canaux, chiffrement AES-256-GCM simulé, multi-opérateurs | `public/chat.html` |
| 📄 **Rapports PDF** | Génération dynamique, export PDF avec jsPDF, graphiques | `public/reports.html` |
| 📱 **PWA / Mobile** | Service Worker, offline, installation smartphone | `public/sw.js` + `manifest.json` |
| 🔒 **Backend API** | Node.js + Express + WebSocket, JWT auth, REST complet | `server/server.js` |

---

## 🚀 DÉPLOIEMENT RAPIDE (Frontend seul — Netlify)

```bash
# 1. Dézipper le projet
unzip algerie-sentinel-v3.zip
cd algerie-sentinel-v3

# 2. Déployer sur Netlify
# Glisser-déposer le dossier /public sur app.netlify.com
# OU connecter votre repo GitHub
```

Le frontend fonctionne **sans backend** — les WebSockets sont simulés côté client.

---

## 🖥️ DÉPLOIEMENT COMPLET (Backend + Frontend)

### Prérequis
- Node.js 18+
- npm

### Installation
```bash
cd algerie-sentinel-v3
npm install
npm start
# Serveur sur http://localhost:3001
```

### Variables d'environnement
```env
PORT=3001
JWT_SECRET=votre-secret-tres-long-ici
```

### Comptes par défaut
| Utilisateur | Mot de passe | Rôle |
|-------------|--------------|------|
| beny-joe | sentinel2025 | Admin |
| ops-alpha | alpha123 | Opérateur |
| ops-bravo | bravo123 | Opérateur |
| intel-01 | intel123 | Intel |

> ⚠️ **Changer les mots de passe en production !**

---

## 📡 API REST

### Authentification
```
POST /api/auth/login
Body: { "username": "beny-joe", "password": "sentinel2025" }
→ { token: "JWT...", user: {...} }
```

### Détections
```
GET  /api/detections?priority=1&wilaya=Alger&limit=50
POST /api/detections  (body: { ico, type, priority, lat, lon, wilaya, note })
GET  /api/detections/stats
```

### Chat
```
GET  /api/chat/:channel?limit=50
POST /api/chat/:channel  (body: { text })
```
Canaux: `general`, `alger`, `sahara`, `maritime`, `cyber`, `intel`, `ouest`, `est`

### Rapports
```
GET  /api/reports/generate?period=today&wilaya=Alger&threatType=💣
```

### WebSocket
```javascript
const ws = new WebSocket('ws://localhost:3001/ws');
ws.send(JSON.stringify({ type: 'AUTH', token: 'JWT...' }));
// Events reçus: INIT | DETECTION | ALERT | CHAT_MESSAGE | TYPING
```

---

## 📱 INSTALLATION COMME APPLICATION MOBILE (PWA)

1. Ouvrir le site dans Chrome (Android) ou Safari (iPhone)
2. Une bannière d'installation apparaît automatiquement
3. Appuyer sur **"INSTALLER"**
4. L'app s'installe sur l'écran d'accueil avec icône SENTINEL
5. Fonctionne hors-ligne pour les pages déjà visitées
6. Notifications push pour les alertes P1 (si autorisées)

---

## 🏗️ ARCHITECTURE

```
algerie-sentinel-v3/
├── public/                  ← Frontend statique (déployable Netlify)
│   ├── index.html           ← Page d'accueil (landing)
│   ├── dashboard.html       ← Centre C2 + carte + filtres
│   ├── chat.html            ← Chat chiffré multi-canaux
│   ├── reports.html         ← Rapports + export PDF
│   ├── sw.js                ← Service Worker (PWA)
│   └── manifest.json        ← Manifest PWA
├── server/
│   └── server.js            ← Backend Node.js (optionnel)
├── package.json
├── netlify.toml
└── README.md
```

---

## 🔧 PROCHAINES ÉTAPES RECOMMANDÉES

1. **Base de données réelle** — Remplacer l'in-memory store par PostgreSQL ou MongoDB
2. **Vrai chiffrement** — Implémenter Web Crypto API pour AES-256-GCM côté client
3. **Authentification page login** — Page de connexion dédiée avec animation boot
4. **Notifications push réelles** — Configurer VAPID keys pour les push WebSocket → PWA
5. **Carte avancée** — Ajouter polygones GeoJSON des wilayas (disponibles sur data.gov.dz)
6. **CI/CD** — Pipeline GitHub Actions → Netlify pour déploiement automatique

---

## 🇩🇿 DÉDICACE

Dédié à la **République Algérienne Démocratique et Populaire**  
À ses **58 wilayas** — De la Méditerranée au Grand Sahara  
مُهدى إلى الجمهورية الجزائرية الديمقراطية الشعبية

---
*ALGÉRIE SENTINEL © 2025 — Fondé par KHEDIM BENYAKHLEF dit BENY-JOE*
