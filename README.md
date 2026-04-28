# E-Santé Niger - Plateforme de Gestion Centralisée des Dossiers Médicaux

## Architecture

- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS + Shadcn/ui
- **Backend**: NestJS + TypeScript + Microservices
- **Base de données**: PostgreSQL + MongoDB
- **Cache**: Redis
- **Messages**: RabbitMQ
- **Mobile**: Flutter
- **Infrastructure**: Docker + Kubernetes

## Structure du Projet

```
e-sante-platform/
├── frontend-web/                 # Application web Next.js
├── mobile-app/                   # Application Flutter
├── backend/                      # Backend NestJS monorepo
├── infrastructure/               # Docker, K8s, Terraform
├── shared/                       # Types et utils partagés
└── docs/                        # Documentation technique
```

## Installation

```bash
# Cloner le repository
git clone <repository-url>
cd e-sante-platform

# Démarrer l'environnement de développement
docker-compose up -d

# Installer les dépendances
npm run install:all

# Démarrer les services
npm run dev
```

## Sécurité

Ce projet implémente les standards de sécurité les plus élevés pour les données médicales :
- RGPD compliant
- HIPAA principles
- OWASP Top 10 protection
- MFA obligatoire
- Chiffrement AES-256

## Licence

© 2025 - Université Islamique au Niger - Département Informatique
