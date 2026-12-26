# Apprendre Godot

Un site en français pour apprendre à créer des jeux avec Godot 4, exercice par exercice.

- **Profil** : pseudo, personnage, niveau et XP.
- **Parcours** : la carte des six modules et l'exercice à faire ensuite.
- **Exercices** : la liste complète, rangée par module, avec recherche, consignes, indices et solutions. Chaque module finit par un projet complet.

## Lancer le site

Ouvre `index.html` dans un navigateur. Il n'y a rien à installer.

## Modifier le site

| Fichier | Contenu |
| --- | --- |
| `js/contenu.js` | Les modules, les exercices et les projets |
| `js/app.js` | Les pages, la navigation et la progression |
| `css/style.css` | L'apparence |

Un exercice rapporte 2 XP par minute prévue, et un projet 3 XP. Ces règles sont dans `js/app.js`, partie « XP et niveaux ».

La progression est gardée dans le navigateur (`localStorage`). Elle ne suit pas d'un appareil à l'autre.
