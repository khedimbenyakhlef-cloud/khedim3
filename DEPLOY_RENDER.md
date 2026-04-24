# 🚀 DÉPLOIEMENT ALGÉRIE SENTINEL — Render.com
### Guide complet étape par étape

---

## ✅ OPTION A — Déploiement via GitHub (Recommandé)

### Étape 1 — Créer un compte GitHub (si pas encore fait)
1. Allez sur **https://github.com**
2. Créez un compte gratuit

### Étape 2 — Créer un nouveau dépôt GitHub
1. Cliquez sur **New repository**
2. Nom : `algerie-sentinel`
3. Visibilité : **Private** (recommandé)
4. Cliquez **Create repository**

### Étape 3 — Uploader les fichiers
**Option simple (sans terminal) :**
1. Dans votre dépôt GitHub, cliquez **uploading an existing file**
2. Glissez-déposez TOUS les fichiers du dossier `algerie-sentinel-render/`
3. Cliquez **Commit changes**

**Option terminal :**
```bash
git init
git add .
git commit -m "Algérie Sentinel v4"
git remote add origin https://github.com/VOTRE_USERNAME/algerie-sentinel.git
git push -u origin main
```

---

### Étape 4 — Créer un compte Render.com
1. Allez sur **https://render.com**
2. Cliquez **Get Started for Free**
3. Connectez-vous avec votre compte **GitHub** (recommandé)

### Étape 5 — Créer le service sur Render
1. Dans le dashboard Render, cliquez **New +** → **Web Service**
2. Connectez votre dépôt GitHub `algerie-sentinel`
3. Configurez comme suit :

| Champ | Valeur |
|-------|--------|
| **Name** | `algerie-sentinel` |
| **Region** | `Frankfurt (EU Central)` |
| **Branch** | `main` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Plan** | `Free` |

4. Dans **Environment Variables**, ajoutez :
   - `JWT_SECRET` → cliquez **Generate** (Render génère automatiquement)
   - `NODE_ENV` → `production`

5. Cliquez **Create Web Service**

### Étape 6 — Attendre le déploiement (~2-3 minutes)
Render va :
- Installer Node.js
- Exécuter `npm install`
- Démarrer le serveur avec `npm start`

### Étape 7 — Accéder à votre site
Votre URL sera : `https://algerie-sentinel.onrender.com`

---

## ✅ OPTION B — Déploiement direct ZIP (sans GitHub)

1. Allez sur **https://render.com** → **New +** → **Web Service**
2. Choisissez **Deploy from existing code** → **Upload ZIP**
3. Uploadez le fichier `algerie-sentinel-render.zip`
4. Configurez les mêmes paramètres qu'à l'Étape 5 ci-dessus

---

## ⚠️ NOTE IMPORTANTE — Plan Gratuit Render

Le plan gratuit **se met en veille** après 15 min d'inactivité.
- Premier chargement après veille : ~30 secondes
- Le dashboard envoie un ping `/api/health` toutes les 60s pour maintenir le service actif

**Pour éviter la mise en veille totalement :** passez au plan **Starter ($7/mois)**

---

## 🔐 Comptes par défaut

| Utilisateur | Mot de passe | Rôle |
|---|---|---|
| `beny-joe` | `sentinel2025` | 👑 Admin |
| `ops-alpha` | `alpha123` | 🎯 Opérateur |
| `ops-bravo` | `bravo123` | 🎯 Opérateur |
| `intel-01` | `intel123` | 🕵️ Intel |

> ⚠️ **Changez les mots de passe après déploiement !**

---

## 🌐 URLs après déploiement

```
Site principal :   https://algerie-sentinel.onrender.com
Dashboard C2 :     https://algerie-sentinel.onrender.com/dashboard.html
Rapports :         https://algerie-sentinel.onrender.com/reports.html
Chat :             https://algerie-sentinel.onrender.com/chat.html
API Health :       https://algerie-sentinel.onrender.com/api/health
WebSocket :        wss://algerie-sentinel.onrender.com/ws
```

---

*Fondé & Conçu par KHEDIM BENYAKHLEF dit BENY-JOE*
*Algérie Sentinel © 2026 — Système National de Surveillance Multidomaine*
