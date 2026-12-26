"use strict";

// Godot calcule au moins 60 images par seconde, même quand rien ne bouge. Ici, on ralentit
// l'éditeur et le jeu quand personne ne s'en sert, et on les met en pause quand ils sont cachés.
// rythmeMoteur (editeur.js) choisit le rythme : le temps minimum entre deux images, en ms.

const PLEIN = 12; // au plus 80 images par seconde : un écran à 144 Hz passe à 72, un écran à 60 Hz ne change pas
const PAUSE = Infinity;

const moteurs = {};

function surveillerMoteur(nom, cadre) {
  const page = cadre.contentWindow;
  const demander = page.requestAnimationFrame.bind(page);
  const moteur = moteurs[nom] = { derniere: 0, geste: 0, dessine: false, suite: 0, reprises: [], reveil: 0, sons: [] };
  const Son = page.AudioContext;

  page.requestAnimationFrame = rappel => {
    const tour = instant => {
      const attente = rythmeMoteur(nom, moteur);
      if (attente === PAUSE) {
        moteur.reprises.push(() => demander(tour));
        for (const son of moteur.sons) {
          if (son.state !== "running") continue;
          son.coupe = true;
          son.suspend().catch(() => {});
        }
        return;
      }
      const reste = attente - (instant - moteur.derniere);
      if (instant !== moteur.derniere && reste > 0) {
        if (attente === PLEIN) return demander(tour);
        // Au ralenti, le navigateur se repose vraiment entre deux images. Un geste réveille aussitôt Godot.
        moteur.reprises.push(() => demander(tour));
        if (!moteur.reveil) moteur.reveil = setTimeout(() => reprendreMoteur(moteur), reste);
        return;
      }
      moteur.derniere = instant;
      moteur.dessine = false;
      rappel(instant);
      moteur.suite = moteur.dessine ? moteur.suite + 1 : 0;
      // Plusieurs images dessinées d'affilée : quelque chose bouge. Un curseur qui clignote ne compte pas.
      if (moteur.suite > 1) moteur.geste = Math.max(moteur.geste, performance.now() - 2000);
    };
    return demander(tour);
  };

  if (Son) page.AudioContext = class extends Son {
    constructor(...reglages) {
      super(...reglages);
      moteur.sons.push(this);
    }
  };

  const { prototype } = page.WebGL2RenderingContext || {};
  for (const dessin of prototype ? ["clear", "drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced"] : []) {
    const dessiner = prototype[dessin];
    prototype[dessin] = function (...valeurs) {
      moteur.dessine = true;
      return dessiner.apply(this, valeurs);
    };
  }

  for (const geste of ["pointerdown", "pointermove", "pointerup", "wheel", "keydown", "keyup", "focus", "dragover", "drop"]) {
    page.addEventListener(geste, () => {
      moteur.geste = Math.max(moteur.geste, performance.now());
      reprendreMoteur(moteur);
    }, { capture: true, passive: true });
  }
}

// Relance ce qui attendait. Le rythme est revu à l'image suivante.
function reprendreMoteur(moteur) {
  clearTimeout(moteur.reveil);
  moteur.reveil = 0;
  if (!moteur.reprises.length) return;
  for (const son of moteur.sons) {
    if (son.coupe) son.resume().catch(() => {});
    son.coupe = false;
  }
  for (const reprendre of moteur.reprises.splice(0)) reprendre();
}

const reprendreMoteurs = () => Object.values(moteurs).forEach(reprendreMoteur);
