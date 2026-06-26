# Etat d'avancement technique

Ce document synthétise l'état du projet a partir des fichiers inspectes dans le depot. Les pourcentages sont des estimations techniques, pas une mesure de couverture fonctionnelle certifiee.

## 1. Infrastructures et fondations implementees

### Backend NestJS

Les fondations de l'API sont largement en place :

- Bootstrap d'une API NestJS dans `backend/src/main.ts`.
- Securite HTTP avec `helmet`, compression HTTP, CORS et pipes de validation globaux.
- Filtres et intercepteurs globaux :
  - `AllExceptionsFilter`
  - `LoggingInterceptor`
  - `ResponseInterceptor`
- Documentation Swagger activee sur `api/docs`.
- Prefixe global `/api`.
- Gestion des signaux `SIGINT` et `SIGTERM`.
- Logging applicatif avec Winston via `backend/src/common/logger.ts`.
- Gestion des erreurs non capturees avec `uncaughtException` et `unhandledRejection`.

### Configuration et services transverses

La configuration centralisee est presente dans `backend/src/app.module.ts` avec `ConfigModule` et `registerAs` pour :

- PostgreSQL
- MongoDB
- Redis
- JWT
- MFA
- NFC
- Email
- SMS
- MinIO
- Firebase
- Application
- Securite

Les integrations techniques suivantes sont codees :

- TypeORM configure avec PostgreSQL, `autoLoadEntities`, retries et scripts de migrations.
- Bull + Redis pour les jobs/background.
- ScheduleModule pour les taches planifiees.
- ThrottlerModule pour le rate limiting.
- Scripts `build`, `lint`, `test`, `migration:*` et `seed` dans `backend/package.json`.

### Modules presents

Les modules suivants sont references dans `AppModule` :

- `DatabaseModule`
- `SecurityModule`
- `ValidationModule`
- `MessagingModule`
- `NFCModule`
- `FileStorageModule`
- `NotificationsLibModule`
- `CommonModule`
- `LaboratoryModule`
- `AnalyticsModule`
- `NotificationsServiceModule`

Des modules metiers existent aussi dans `backend/src/apps`, notamment auth, medical, pharmacy, laboratory, analytics et notifications.

## 2. Fonctionnalites avec preuves tangibles

| Fonctionnalite | Etat | Estimation |
| --- | --- | ---: |
| Bootstrap API + configuration globale | Termine | 95% |
| Swagger / documentation API | Termine | 95% |
| Logging Winston | Termine | 85% |
| TypeORM + PostgreSQL | En place | 80% |
| Bull + Redis | En place | 75% |
| Scripts migrations / seed | En place | 80% |
| Authentification, JWT, MFA | En cours | 65% |
| Gestion utilisateurs | En cours | 60% |
| Patients / dossiers medicaux | En cours | 65% |
| Rendez-vous | En cours | 65% |
| Prescriptions | En cours | 65% |
| Pharmacie | Partiel | 50% |
| Laboratoire | Partiel | 55% |
| Analytics / rapports | Partiel | 50% |
| Notifications | Partiel | 55% |
| Frontend web | Partiel | 45% |
| Mobile Flutter | Partiel | 45% |
| Tests automatises | Faible / a verifier | 20% |
| Monitoring / alerting | Non visible | 10% |

Estimation globale : environ 50%.

Cette estimation est plus elevee que celle basee uniquement sur le README, car des controleurs et services metiers sont bien presents dans le code. Elle reste limitee par l'absence de verification runtime, de tests executes et d'analyse exhaustive des flux.

## 3. Backend metier

Des controleurs existent pour plusieurs domaines :

- Auth : login, register, refresh, logout, MFA, sessions, password reset.
- Users : profil, MFA, sessions, preferences, stats, CRUD admin.
- Patients : CRUD, allergies, historique medical, signes vitaux, recherche, export, fusion.
- Rendez-vous : CRUD, confirmation, annulation, report, demarrage, completion, statistiques.
- Prescriptions : CRUD, dispensation, renouvellement, annulation, paiement, import/export, statistiques.
- Laboratory : tests, resultats, validation, notification.
- Analytics : patients, rendez-vous, epidemiologie, rapports, dashboard stats.
- Notifications : listage, envoi, lecture, preferences.

Point important : la presence de controleurs ne garantit pas que les services, entites, permissions, validations et tests couvrent completement les cas metiers.

## 4. Frontend

Le projet `frontend-web` contient :

- Next.js + TypeScript.
- Tailwind CSS.
- Composants UI de type shadcn/ui.
- `src/app`, `src/components`, `src/lib`.
- Client API Axios dans `frontend-web/src/lib/api.ts`.
- Pages auth et dashboard.

Limites observees :

- Certaines pages utilisent encore des donnees mockees, par exemple la page patients.
- L'integration effective avec l'API n'est pas generalisee.
- Les flux critiques doivent etre testes dans un navigateur : login, creation patient, rendez-vous, prescriptions.
- L'accessibilite, le responsive et les etats d'erreur/chargement restent a auditer.

## 5. Mobile

Le projet `mobile-app` contient une vraie base Flutter :

- `lib/main.dart`.
- Services core.
- Blocs pour auth, medical, rendez-vous, prescriptions, notifications, profil et resultats labo.
- Ecrans d'authentification.
- Configuration Android.

Limites observees :

- Aucun dossier `test` mobile visible lors de l'inspection.
- L'etat reel de synchronisation API, offline mode et stockage local doit etre verifie.
- Les flux utilisateur doivent etre executes sur emulateur ou appareil.

## 6. Documentation presente

Les documents suivants sont presents a la racine :

- `ADMIN_MANUAL.md`
- `USER_MANUAL.md`
- `INSTALLATION_GUIDE.md`
- `QUICK_START.md`
- `README.md`

Risque : la documentation annonce des fonctionnalites avancees qui doivent etre alignees avec le code reel, les tests et les preuves d'execution.

## 7. Problemes et risques identifies

### Configuration et runtime

- `ThrottlerModule.forRootAsync` retourne un tableau. Selon la version de `@nestjs/throttler`, la signature peut attendre un objet d'options ; a verifier par compilation et test runtime.
- CORS inclut `https://localhost:3000`, probablement inutile en developpement.
- Plusieurs valeurs sensibles par defaut existent dans le code : mot de passe PostgreSQL de dev, identifiants MinIO, cle NFC par defaut.
- `JWT_SECRET` et `JWT_REFRESH_SECRET` dependent de l'environnement ; leur presence et rotation doivent etre imposees en production.
- `uncaughtException` et `unhandledRejection` terminent le process, ce qui est defensible mais doit etre accompagne d'observabilite en production.

### Securite

- Le CSP autorise `unsafe-inline` pour les styles, ce qui reduit sa force.
- RBAC/permissions sur les donnees patients a verifier en profondeur.
- Chiffrement des donnees sensibles en base et gestion de cles a auditer.
- Politique de secrets a formaliser avec vault/secret manager ou equivalent.
- Rate limiting a valider car une mauvaise configuration exposerait l'API aux abus.

### Qualite et maintenabilite

- `app.module.ts` concentre beaucoup de configuration ; des fichiers `config/*.ts` dedies rendraient la maintenance plus claire.
- Les claims de couverture, conformite RGPD/HIPAA et IA doivent etre lies a des preuves.
- Les tests automatises semblent insuffisants ou non visibles a partir de la recherche effectuee.

### Frontend/API

- Le client frontend appelle certains endpoints avec des verbes ou routes potentiellement differents du backend. Exemple a verifier : certaines actions backend utilisent `POST`, tandis que le client API emploie parfois `PATCH`.
- Plusieurs pages semblent encore en mode maquette avec donnees statiques.

## 8. Priorites recommandees

1. Executer `npm run build`, `npm run test` et `npm run lint` cote backend.
2. Corriger ou confirmer la configuration `ThrottlerModule`.
3. Aligner les routes frontend avec les controleurs backend.
4. Remplacer les donnees mockees frontend par appels API progressifs.
5. Ajouter des tests e2e sur les flux critiques : auth, patient, rendez-vous, prescription.
6. Verifier RBAC, guards, ownership des ressources et exposition des donnees patients.
7. Externaliser les configurations dans des fichiers dedies et valider les variables obligatoires en production.
8. Mettre en place monitoring, logs structures, alerting et strategie de backup.

## 9. Conclusion

Le projet dispose de fondations techniques solides : bootstrap API, configuration centralisee, modules, Swagger, TypeORM, Redis/Bull, frontend Next.js et base Flutter. Le risque principal n'est pas l'absence de structure, mais l'ecart possible entre les fonctionnalites annoncees et leur niveau reel de finition, de test, de securite et d'integration.

L'etape suivante doit etre une verification par execution : build, tests, lancement local, parcours des flux critiques et comparaison systematique frontend/backend.
