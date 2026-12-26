# Apprendre Godot

Un site en français pour apprendre à créer des jeux avec Godot 4, exercice par exercice.

- **Profil** : pseudo, personnage, niveau et XP.
- **Parcours** : deux parcours au choix, 2D (quatorze modules) et 3D (huit modules), avec leur carte et l'exercice à faire ensuite.
- **Exercices** : la liste complète, rangée par module, avec recherche, consignes, indices et solutions. Chaque module finit par un projet complet.
- **Éditeur** : le vrai éditeur Godot 4.8, dans la page. Chaque exercice a son projet, avec ses scènes et ses scripts vides déjà en place.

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
| `js/app.js` | Les pages, la navigation et la progression |
| `css/style.css` | L'apparence |

Un exercice rapporte 2 XP par minute prévue, et un projet 3 XP. Ces règles sont dans `js/app.js`, partie « XP et niveaux ».

La progression est gardée dans le navigateur (`localStorage`). Elle ne suit pas d'un appareil à l'autre.

Les projets Godot sont gardés eux aussi dans le navigateur. Le bouton « Télécharger » de l'éditeur en donne une copie.

## L'éditeur Godot

Le dossier `godot/` contient la version web officielle de Godot 4.8, sans modification ([licence MIT](godot/LICENSE.txt), [autres licences](godot/COPYRIGHT.txt)). Elle a besoin des en-têtes `Cross-Origin-Opener-Policy: same-origin` et `Cross-Origin-Embedder-Policy: require-corp`. Les deux lanceurs les envoient. Sur un autre hébergeur, `sw.js` les ajoute.
