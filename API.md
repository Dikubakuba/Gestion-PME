# Connexion au serveur

Le frontend utilise l’API Express du dossier `../Serveur-AppMobil-PME`. Configurez `src/environments/environment.ts` avec une adresse joignable depuis l’appareil qui exécute l’application :

- Navigateur sur le même ordinateur : `http://localhost:3000/api`
- Téléphone ou émulateur : remplacez `localhost` par l’adresse IP du serveur sur le réseau local.
- Production : `environment.prod.ts` pointe vers `/api`; le serveur web doit transférer ce chemin vers l’API, ou l’URL doit être remplacée par l’adresse HTTPS de l’API.

L’API a besoin de MongoDB, de `MONGODB_URI` et d’un `JWT_SECRET` d’au moins 32 caractères dans le fichier `.env` du serveur. Depuis `Serveur-AppMobil-PME`, installez les paquets avec `npm install`, puis démarrez avec `npm run dev`. Le point de contrôle public est `GET /api/health`.

La connexion et l’inscription utilisent `/api/auth/login` et `/api/auth/register`. Le jeton de session est joint automatiquement aux requêtes privées. Les projets, leurs tâches et le journal financier sont isolés par entreprise sur le serveur.

Pour autoriser le frontend en production, renseignez `CORS_ORIGIN` dans l’environnement du serveur avec l’origine exacte de l’application. Utilisez HTTPS pour l’application et l’API.
