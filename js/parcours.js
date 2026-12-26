"use strict";

// Outils pour retrouver un module, un exercice ou une solution dans MODULES.

// Un module sans « parcours » fait partie du parcours 2D.
const PARCOURS = { "2d": "Parcours 2D", "3d": "Parcours 3D" };
const parcoursDe = module => module.parcours || "2d";
const modulesDe = parcours => MODULES.filter(module => parcoursDe(module) === parcours);
const rangDe = module => modulesDe(parcoursDe(module)).indexOf(module);

const EXERCICES = MODULES.flatMap(module => module.exercices.map(ex => ({ ...ex, module })));
const exercicesDe = parcours => EXERCICES.filter(ex => parcoursDe(ex.module) === parcours);

// Une solution tient dans un seul script, ou dans plusieurs fichiers nommés.
const codes = ex => ex.fichiers || (ex.solution ? [["Script", ex.solution]] : []);

// Certains projets prolongent celui du module d'avant. Les modules listés ici repartent de zéro.
const DEPARTS = { "2d": [1, 2, 3, 4, 5, 7], "3d": [1, 2] };
const reprendAvant = ex => Boolean(ex.projet) && !DEPARTS[parcoursDe(ex.module)].includes(rangDe(ex.module) + 1);
