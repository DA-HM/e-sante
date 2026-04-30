# 🚀 Démarrage Rapide - Plateforme E-Santé Niger

## 📍 Emplacement du Projet
**Chemin complet :** `C:\Users\Dell\e-sante-platform`

---

## ⚡ Instructions Rapides (5 minutes)

### 1️⃣ **Vérifier que les fichiers existent**
```bash
# Ouvrir PowerShell et exécuter :
dir "C:\Users\Dell\e-sante-platform\backend\src"
# Vous devriez voir les dossiers apps/, libs/, common/
```

### 2️⃣ **Si VS Code n'affiche pas les fichiers**
- **Fermez complètement VS Code**
- **Rouvrez VS Code**
- **Fichier** → **Ouvrir le dossier** → Sélectionnez `C:\Users\Dell\e-sante-platform`
- **Ctrl+Shift+P** → Tapez "File: Refresh Explorer"

### 3️⃣ **Installer les dépendances**
```bash
# Backend
cd C:\Users\Dell\e-sante-platform\backend
npm install

# Frontend
cd C:\Users\Dell\e-sante-platform\frontend-web
npm install
```

### 4️⃣ **Configurer la base de données**
```bash
# PostgreSQL - créer la base
CREATE DATABASE e_sante_db;
CREATE USER e_sante_user WITH PASSWORD 'votre_mot_de_passe';
GRANT ALL PRIVILEGES ON DATABASE e_sante_db TO e_sante_user;
```

### 5️⃣ **Démarrer l'application**
```bash
# Backend (Terminal 1)
cd C:\Users\Dell\e-sante-platform\backend
npm run start:dev

# Frontend (Terminal 2)
cd C:\Users\Dell\e-sante-platform\frontend-web
npm run dev
```

---

## 🌐 Accès à la Plateforme

- **Frontend** : http://localhost:3001
- **Backend API** : http://localhost:3000
- **Documentation API** : http://localhost:3000/api
- **Admin** : http://localhost:3001/admin

---

## 👤 Premier Connexion (Admin)

- **Email** : admin@e-sante.ne
- **Mot de passe** : Admin123!
- **Important** : Changez immédiatement le mot de passe !

---

## 📋 Vérification Rapide

### ✅ **Backend OK ?**
```bash
curl http://localhost:3000/api/health
# Devrait retourner {"status": "ok"}
```

### ✅ **Frontend OK ?**
- Ouvrez http://localhost:3001
- Page de connexion visible

### ✅ **Base de Données OK ?**
- Vérifiez les logs du backend
- Pas d'erreurs de connexion PostgreSQL

---

## 🚨 Problèmes Courants

### **"Le dossier est vide"**
✅ **Solution** : Fermez et rouvrez VS Code

### **"Port déjà utilisé"**
✅ **Solution** : 
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### **"Erreur PostgreSQL"**
✅ **Solution** : Vérifiez que PostgreSQL est démarré

### **"Dépendances manquantes"**
✅ **Solution** : 
```bash
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Documentation Complète

- 📖 [Guide d'Installation Complet](INSTALLATION_GUIDE.md)
- 👥 [Manuel Utilisateur](USER_MANUAL.md)
- 👨‍💼 [Manuel Administrateur](ADMIN_MANUAL.md)

---

## 🎯 Prochaines Étapes

1. **Explorer** l'interface utilisateur
2. **Créer** des comptes de test
3. **Configurer** les notifications
4. **Personnaliser** l'apparence

---

**🏥 Votre plateforme E-Santé est prête ! Commencez à l'utiliser maintenant !**
