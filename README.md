# OGS BOOST — application de suivi de musculation

Application web responsive de suivi des séances, des charges, du volume et de la surcharge progressive.

## Prérequis
- Node.js 20 ou plus récent
- npm
- (Optionnel) un projet Supabase pour la synchronisation multi-appareils et l'authentification.

## Lancer en local

```bash
npm install
npm run dev
```

Ouvre l'adresse affichée par Vite, généralement `http://localhost:5173`.

Créer une version de production :

```bash
npm run build
npm run preview
```

Le dossier `dist/` contient le site compilé.

## Fonctionnalités incluses
- Tableau de bord et indicateurs de progression.
- Carnet de séances : exercice, charge et répétitions par série.
- Historique trié par date.
- Graphique de progression par exercice.
- Volume d'entraînement (kg × répétitions).
- Estimation du 1RM avec la formule d'Epley.
- Suggestion de progression par double progression.
- Sauvegarde locale dans le navigateur.
- Préparation de la synchronisation Supabase.
- Interface adaptée aux mobiles.

## Activer Supabase
1. Crée un projet sur https://supabase.com.
2. Ouvre le SQL Editor et exécute `supabase/schema.sql`.
3. Dans les paramètres API du projet, récupère l'URL et la clé `anon` publique.
4. Copie `.env.example` vers `.env.local`.
5. Renseigne `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.
6. Active le fournisseur d'authentification souhaité dans Supabase Auth.

La synchronisation du prototype nécessite une session Supabase déjà authentifiée. L'interface de connexion et le chargement automatique multi-appareils sont des étapes à terminer avant une mise en production publique. Le mode local reste utilisable sans compte.

## Déploiement Vercel
1. Pousse le projet dans un dépôt Git.
2. Importe le dépôt dans Vercel.
3. Ajoute les variables d'environnement Supabase dans les paramètres du projet.
4. Déploie avec la commande de build `npm run build` et le dossier de sortie `dist`.

## Règle de surcharge progressive
La recommandation est volontairement conservatrice :
- Toutes les séries atteignent le haut de la plage cible : proposer l'incrément configuré.
- Les séries restent dans la plage : conserver la charge et chercher des répétitions.
- Toutes les séries sont sous le bas de la plage : consolider ou envisager une réduction selon la fatigue.

Les recommandations sont indicatives. Elles ne remplacent pas le jugement de l'athlète, une technique maîtrisée, la récupération ni l'avis d'un professionnel.

## Avant une vraie mise en production
- Ajouter une page d'inscription/connexion Supabase.
- Charger les séances du compte connecté et synchroniser les modifications.
- Ajouter validation serveur et limites de taille des champs.
- Ajouter tests unitaires et tests end-to-end.
- Ajouter sauvegardes, monitoring, politique de confidentialité et procédure de suppression/export des données.
- Tester la logique de progression avec les exercices, machines et conventions de charge réellement utilisés.


## Installation sur Android (PWA)

Le projet inclut un manifeste et un service worker. Après déploiement sur un domaine HTTPS :
1. Ouvrir l'adresse du site dans Chrome sur Android.
2. Ouvrir le menu ⋮ puis choisir « Installer l'application » (ou « Ajouter à l'écran d'accueil »).
3. Confirmer : l'icône OGS BOOST apparaît sur l'écran d'accueil.

L'application reste une PWA (application web installée), pas un APK natif. La première mise en ligne doit être faite depuis un service d'hébergement.
