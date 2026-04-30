# 🚀 Guide d'Installation - Plateforme E-Santé Niger

## 📋 Prérequis

### Système Requis
- **OS** : Windows 10/11, macOS 10.15+, ou Linux (Ubuntu 18.04+)
- **RAM** : Minimum 8GB, recommandé 16GB
- **Stockage** : 20GB d'espace libre
- **Processeur** : 64-bit, multi-core

### Logiciels Requis
1. **Node.js** v18.0+ ([Télécharger](https://nodejs.org/))
2. **npm** v8.0+ ou **yarn** v1.22+
3. **PostgreSQL** v14+ ([Télécharger](https://www.postgresql.org/download/))
4. **MongoDB** v5.0+ ([Télécharger](https://www.mongodb.com/try/download/community))
5. **Redis** v6.0+ ([Télécharger](https://redis.io/download))
6. **Docker** & **Docker Compose** (Optionnel mais recommandé)
7. **Git** ([Télécharger](https://git-scm.com/))

---

## 📁 Emplacement du Projet

**Chemin complet :** `C:\Users\Dell\e-sante-platform`

---

## 🔧 ÉTAPE 1 : Configuration de l'Environnement

### 1.1 Vérification des Prérequis
```bash
# Vérifier Node.js
node --version
# Doit afficher v18.0.0 ou supérieur

# Vérifier npm
npm --version
# Doit afficher 8.0.0 ou supérieur

# Vérifier PostgreSQL
psql --version
# Doit afficher 14.0 ou supérieur
```

### 1.2 Cloner le Projet (si nécessaire)
```bash
# Si le projet n'est pas déjà dans votre dossier
cd C:\Users\Dell
# Le projet devrait déjà être ici : e-sante-platform
```

### 1.3 Configuration des Variables d'Environnement

**Créer le fichier `.env` dans le dossier racine :**

```bash
cd C:\Users\Dell\e-sante-platform
copy .env.example .env
```

**Éditer le fichier `.env` avec vos configurations :**

```env
# Base de données PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=votre_mot_de_passe
DB_DATABASE=e_sante_db

# MongoDB
MONGODB_URI=mongodb://localhost:27017/e_sante_mongo

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=votre_secret_jwt_tres_long_et_securise
JWT_EXPIRES_IN=24h

# Application
NODE_ENV=development
PORT=3000
FRONTEND_PORT=3001

# Email (pour les notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=votre_email@gmail.com
EMAIL_PASS=votre_mot_de_passe_app

# Services externes
BULL_QUEUE_REDIS_URL=redis://localhost:6379
```

---

## 🗄️ ÉTAPE 2 : Configuration des Bases de Données

### 2.1 PostgreSQL
```sql
-- Ouvrir psql et créer la base de données
CREATE DATABASE e_sante_db;
CREATE USER e_sante_user WITH PASSWORD 'votre_mot_de_passe';
GRANT ALL PRIVILEGES ON DATABASE e_sante_db TO e_sante_user;
```

### 2.2 MongoDB
```bash
# Démarrer MongoDB
# Windows : Services MongoDB ou mongod.exe
# macOS : brew services start mongodb-community
# Linux : sudo systemctl start mongod
```

### 2.3 Redis
```bash
# Démarrer Redis
# Windows : redis-server
# macOS : brew services start redis
# Linux : sudo systemctl start redis
```

---

## 💻 ÉTAPE 3 : Installation des Dépendances

### 3.1 Backend NestJS
```bash
cd C:\Users\Dell\e-sante-platform\backend

# Installer les dépendances
npm install

# Ou avec yarn
yarn install
```

### 3.2 Frontend Next.js
```bash
cd C:\Users\Dell\e-sante-platform\frontend-web

# Installer les dépendances
npm install

# Ou avec yarn
yarn install
```

### 3.3 Application Mobile Flutter
```bash
cd C:\Users\Dell\e-sante-platform\mobile-app

# Installer les dépendances Flutter
flutter pub get
```

---

## 🏗️ ÉTAPE 4 : Migration de la Base de Données

### 4.1 Générer les Migrations
```bash
cd C:\Users\Dell\e-sante-platform\backend

# Générer les migrations TypeORM
npm run migration:generate -- -n InitialMigration

# Exécuter les migrations
npm run migration:run
```

### 4.2 Seeder les Données Initiales
```bash
# Créer un administrateur par défaut
npm run seed:admin

# Charger les données de référence
npm run seed:reference
```

---

## 🚀 ÉTAPE 5 : Démarrage de l'Application

### 5.1 Démarrer le Backend
```bash
cd C:\Users\Dell\e-sante-platform\backend

# Mode développement
npm run start:dev

# Mode production
npm run build
npm run start:prod
```

### 5.2 Démarrer le Frontend
```bash
cd C:\Users\Dell\e-sante-platform\frontend-web

# Mode développement
npm run dev

# Mode production
npm run build
npm run start
```

### 5.3 Démarrer l'Application Mobile
```bash
cd C:\Users\Dell\e-sante-platform\mobile-app

# Démarrer en mode développement
flutter run

# Build pour production
flutter build apk
flutter build ios
```

---

## 🐳 ÉTAPE 6 : Docker (Optionnel)

### 6.1 Utiliser Docker Compose
```bash
cd C:\Users\Dell\e-sante-platform

# Démarrer tous les services
docker-compose up -d

# Vérifier les services
docker-compose ps

# Arrêter les services
docker-compose down
```

### 6.2 Fichier Docker Compose
Le fichier `docker-compose.dev.yml` est déjà configuré avec :
- PostgreSQL
- MongoDB
- Redis
- Backend NestJS
- Frontend Next.js

---

## ✅ ÉTAPE 7 : Vérification de l'Installation

### 7.1 Accès aux Services
- **Frontend** : http://localhost:3001
- **Backend API** : http://localhost:3000
- **Documentation API** : http://localhost:3000/api
- **Admin Dashboard** : http://localhost:3001/admin

### 7.2 Tests de Connexion
```bash
# Tester l'API Backend
curl http://localhost:3000/api/health

# Tester la connexion à la base de données
npm run test:db-connection
```

---

## 🔧 ÉTAPE 8 : Configuration Post-Installation

### 8.1 Créer le Premier Administrateur
1. Accédez à http://localhost:3001/admin
2. Utilisez les identifiants par défaut :
   - **Email** : admin@e-sante.ne
   - **Mot de passe** : Admin123!
3. Changez immédiatement le mot de passe

### 8.2 Configuration des Services
1. **Notifications** : Configurez les emails/SMS
2. **Paiements** : Configurez les passerelles de paiement
3. **Stockage** : Configurez le stockage de fichiers
4. **Sauvegarde** : Configurez les sauvegardes automatiques

---

## 🚨 Dépannage

### Problèmes Communs

**1. "Le dossier apparaît vide dans VS Code"**
```bash
# Solution : Recharger VS Code
# Ctrl+Shift+P → "Developer: Reload Window"
# Ou fermez et rouvrez VS Code
```

**2. "Erreur de connexion à PostgreSQL"**
```bash
# Vérifier que PostgreSQL est démarré
# Windows : Services PostgreSQL
# Vérifier les identifiants dans .env
```

**3. "Erreur de dépendances manquantes"**
```bash
# Nettoyer et réinstaller
cd backend
rm -rf node_modules package-lock.json
npm install
```

**4. "Port déjà utilisé"**
```bash
# Tuer les processus sur les ports
# Windows :
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Logs et Debugging
```bash
# Logs du backend
cd backend
npm run start:dev -- --verbose

# Logs de la base de données
# PostgreSQL : logs dans data/log/
# MongoDB : logs dans /var/log/mongodb/
```

---

## 📚 Documentation Complémentaire

- [Manuel Utilisateur](USER_MANUAL.md)
- [Guide Administrateur](ADMIN_MANUAL.md)
- [Documentation API](API_DOCUMENTATION.md)
- [Guide Développeur](DEVELOPER_GUIDE.md)

---

## 🎯 Prochaines Étapes

1. **Personnaliser** l'apparence et les fonctionnalités
2. **Configurer** les services externes (paiements, emails)
3. **Déployer** en production
4. **Former** les utilisateurs finaux
5. **Monitorer** les performances

---

## 📞 Support Technique

Pour toute question ou problème :
- **Email** : support@e-sante.ne
- **Documentation** : https://docs.e-sante.ne
- **GitHub Issues** : https://github.com/e-sante-niger/platform/issues

---

**🎉 Félicitations ! Votre plateforme E-Santé est maintenant prête à être utilisée !**
