# KeyTrack : Application de Gestion des Métadonnées et de Traçabilité des Clés Cryptographiques

KeyTrack est une application web sécurisée conçue pour centraliser la gestion des métadonnées des clés privées et publiques. Son objectif est de réduire les risques de sécurité (clés expirées, manque de traçabilité) et d'améliorer la conformité en fournissant une source unique de vérité sur le cycle de vie de chaque clé.

**Attention :** KeyTrack ne stocke JAMAIS les clés privées ou publiques elles-mêmes. Il gère uniquement les informations descriptives (métadonnées).

## Stack Technique

| Composant | Technologie | Justification |
| --------- | ----------- | ------------- |
| Frontend | React (avec Vite & TailwindCSS) | Interface utilisateur moderne, réactive et fluide. |
| Backend (API) | Go | Performance, robustesse et sécurité pour la logique métier et les tâches planifiées (alertes). |
| Base de Données | MySQL | Base de données relationnelle pour gérer les liens complexes (historique de renouvellement). |
| Conteneurisation | Docker / Docker Compose | Environnement de développement et de déploiement unifié. |

## Fonctionnalités Clés

- **Référentiel Centralisé :** Création et consultation de fiches de clé complètes.
- **Importation Intelligente :** Extraction de métadonnées (algorithme, date de création) à partir de fichiers de clé publique (Mock intégré).
- **Traçabilité :** Liaison automatique entre les anciennes clés archivées et les nouvelles clés renouvelées.
- **Alertes Proactives :** Logique de détection sur les Dashboard pour les clés à proximité de l'expiration.
- **Tableau de Bord :** Vue synthétique des indicateurs clés (clés actives, expirations à venir).
- **Sécurité :** Authentification sécurisée avec JWT et hachage des mots de passe.

## Installation Locale (via Docker Compose)

Pour démarrer KeyTrack localement, assurez-vous que :
1. Docker et Docker Desktop sont installés et lancés.
2. Un service MySQL local est lancé sur le port 3306 avec l'accès root défini dans vos variables de configuration (référez-vous à `.env`). Le backend créera la BDD automatique.

Exécutez ensuite la commande suivante :
```bash
docker-compose up --build
```

L'application sera accessible sur :
- **Frontend** : http://localhost:3000
- **API** : http://localhost:8080/api

*Par défaut, un utilisateur est généré automatiquement au premier redémarrage (Login : admin / Mdp : admin123).*
