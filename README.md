# Apprendre Godot

Un site en français pour apprendre à créer des jeux avec Godot 4, exercice par exercice.

- **Profil** : pseudo, personnage, niveau et XP.
- **Parcours** : deux parcours au choix, 2D (quatorze modules) et 3D (huit modules), avec leur carte et l'exercice à faire ensuite.
- **Exercices** : la liste complète, rangée par module, avec recherche, consignes, indices et solutions. Chaque module finit par un projet complet.
- **Éditeur** : le vrai éditeur Godot 4.8, dans la page. Chaque exercice a son projet, avec ses scènes et ses scripts vides déjà en place.
- **Vérifier** : dans l'éditeur, ce bouton essaie le projet à ta place, dit ce qui marche et explique les erreurs de code en français.

## Lancer le site

- **Windows** : double-clique sur `lancer-windows.bat`.
- **Mac ou Linux** : lance `python3 lancer.py` dans le dossier du site.

Il n'y a rien à installer sur Windows. Ouvrir `index.html` directement marche aussi, mais sans l'éditeur Godot : les navigateurs le bloquent hors d'un serveur.

## Modifier le site

| Fichier | Contenu |
| --- | --- |
| `js/contenu.js` | Modules 1 à 6 : les bases et un premier jeu |
| `js/contenu-avance.js` | Modules 7 à 10 : architecture, contrôle, combat et ennemis |
| `js/contenu-expert.js` | Modules 11 à 14 : monde, quêtes, finitions et publication |
| `js/contenu-3d.js` | Parcours 3D, modules 1 à 4 : espace, déplacement, physique et animation |
| `js/contenu-3d-suite.js` | Parcours 3D, modules 5 à 8 : combat, monde, aventure et publication |
| `js/parcours.js` | Retrouver un module, un exercice ou une solution |
| `js/projet.js` | Fabrique le projet Godot d'un exercice, à partir de son arbre de nœuds |
| `js/editeur.js` | L'onglet Éditeur : projets, lancement de Godot et du jeu |
| `js/economie.js` | Ralentit Godot quand rien ne bouge, et le met en pause quand il est caché |
| `js/verification.js` | Le bouton « Vérifier » : copie le projet, lance l'essai et affiche le résultat |
| `js/verification-godot.js` | Le script Godot ajouté à la copie, avec les fonctions utiles aux épreuves |
| `js/epreuves-*.js` | L'épreuve de chaque exercice, écrite en GDScript |
| `js/erreurs.js` | Les messages d'erreur de Godot, expliqués en français |
| `js/compte.js` | La connexion : comptes, envoi et réception de la progression et des projets |
| `js/connexion-config.js` | Les deux valeurs du projet Firebase |
| `js/app.js` | Les pages, la navigation et la progression |
| `css/style.css` | L'apparence |

À chaque mise en ligne, augmente le numéro `?v=` de tous les fichiers dans `index.html`. Sans cela, un navigateur peut garder dix minutes d'anciens fichiers avec la nouvelle page.

Un exercice rapporte 2 XP par minute prévue, et un projet 3 XP. Ces règles sont dans `js/app.js`, partie « XP et niveaux ».

Chaque exercice a une épreuve, rangée sous son identifiant. Un nouvel exercice doit avoir la sienne : `oui(condition, "ce qui doit marcher", "conseil si ça ne marche pas")`. Si une épreuve utilise une variable ou une fonction de l'élève, son nom se déclare sur la ligne `noms:`.

La progression est gardée dans le navigateur (`localStorage`), et aussi dans un compte si le joueur se connecte.

Les projets Godot sont gardés eux aussi dans le navigateur. Le bouton « Télécharger » de l'éditeur en donne une copie.

## Les comptes

La connexion est facultative et passe par Firebase (offre gratuite « Spark »). Sans configuration, elle n'apparaît pas.

1. Crée un projet sur [console.firebase.google.com](https://console.firebase.google.com/).
2. Dans Authentication, active la méthode Email/Password.
3. Crée une base Firestore en mode production, puis colle le contenu de `firestore.rules` dans son onglet Règles et publie.
4. Ajoute une application Web au projet, puis copie `apiKey` et `projectId` dans `js/connexion-config.js` (`cle` et `projet`). Ces valeurs sont publiques.

Si un projet a changé sur deux ordinateurs, le site demande quelle version garder. Un projet de plus de 1 Mo reste sur l'ordinateur.

## L'éditeur Godot

Le dossier `godot/` contient la version web officielle de Godot 4.8, sans modification ([licence MIT](godot/LICENSE.txt), [autres licences](godot/COPYRIGHT.txt)). Elle a besoin des en-têtes `Cross-Origin-Opener-Policy: same-origin` et `Cross-Origin-Embedder-Policy: require-corp`. Les deux lanceurs les envoient. Sur un autre hébergeur, `sw.js` les ajoute.
