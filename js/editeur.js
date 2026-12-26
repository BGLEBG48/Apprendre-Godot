"use strict";

// L'éditeur Godot officiel (version web, dossier godot/) dans l'onglet Éditeur.
// Chaque exercice a son propre projet, gardé dans ce navigateur (IndexedDB).

const MOTEUR = new URL("godot/godot.editor", document.baseURI).href;
const TAILLE_MOTEUR = 74138150;
const MAISON = "/home/web_user";
const DISPOSITION = ".godot/editor/editor_layout.cfg"; // les panneaux ouverts dans Godot
const REPRISE = "apprendre-godot-editeur";

const PROJET_LIBRE = {
  id: "libre", titre: "Projet libre", module: null, duree: 0,
  but: "Un projet vide, pour essayer tes idées.", consignes: [],
  arbre: "Scene : Node2D"
};

const atelier = document.getElementById("atelier");
const dossierDe = ex => `${MAISON}/projets/${ex.id}`;

// demande : l'exercice affiché dans l'onglet. ouvert : celui dont le projet est chargé dans Godot.
const etatEditeur = { demande: null, ouvert: null, phase: "accueil", avance: 0, message: "", vue: "editeur", panneau: true };

// ---------- Fichiers des projets ----------

// Godot range ses fichiers dans une base IndexedDB, avec un enregistrement par fichier ou dossier.
function ouvrirBase(nom) {
  return new Promise((ok, erreur) => {
    const demande = indexedDB.open(nom, 21);
    demande.onupgradeneeded = () => {
      const base = demande.result;
      const table = base.objectStoreNames.contains("FILE_DATA") ? demande.transaction.objectStore("FILE_DATA") : base.createObjectStore("FILE_DATA");
      if (!table.indexNames.contains("timestamp")) table.createIndex("timestamp", "timestamp", { unique: false });
    };
    demande.onsuccess = () => ok(demande.result);
    demande.onerror = () => erreur(demande.error);
  });
}

async function avecFichiers(mode, action, nom = MAISON) {
  const base = await ouvrirBase(nom);
  try {
    return await new Promise((ok, erreur) => {
      const transaction = base.transaction("FILE_DATA", mode);
      const demande = action(transaction.objectStore("FILE_DATA"));
      transaction.oncomplete = () => ok(demande && demande.result);
      transaction.onerror = transaction.onabort = () => erreur(transaction.error);
    });
  } finally {
    base.close();
  }
}

// Tout ce qui se trouve dans un dossier, sans les dossiers au nom voisin.
const dedans = dossier => IDBKeyRange.bound(`${dossier}/`, `${dossier}/\uffff`);

const projetExiste = async ex => Boolean(await avecFichiers("readonly", table => table.getKey(`${dossierDe(ex)}/project.godot`)));

// Écrit des fichiers dans un dossier, avec les sous-dossiers qu'il faut.
function ecrireFichiers(table, racine, fichiers) {
  const date = new Date();
  const dossiers = new Set([racine]);
  for (const [nom, contenu] of Object.entries(fichiers)) {
    const morceaux = nom.split("/").slice(0, -1);
    morceaux.forEach((_, i) => dossiers.add(`${racine}/${morceaux.slice(0, i + 1).join("/")}`));
    table.put({ timestamp: date, mode: 0o100644, contents: typeof contenu === "string" ? new TextEncoder().encode(contenu) : contenu }, `${racine}/${nom}`);
  }
  for (const dossier of dossiers) table.put({ timestamp: date, mode: 0o40755 }, dossier);
}

const ecrireProjet = (ex, fichiers = projetDe(ex).fichiers) => avecFichiers("readwrite", table => {
  table.delete(dedans(dossierDe(ex)));
  table.put({ timestamp: new Date(), mode: 0o40755 }, `${MAISON}/projets`);
  ecrireFichiers(table, dossierDe(ex), fichiers);
});

const effacerProjet = ex => avecFichiers("readwrite", table => {
  table.delete(dedans(dossierDe(ex)));
  table.delete(dossierDe(ex));
});

// Les identifiants des projets commencés dans ce navigateur.
const projetsIci = async () => (await avecFichiers("readonly", table => table.getAllKeys(dedans(`${MAISON}/projets`))))
  .map(chemin => chemin.slice(MAISON.length).match(/^\/projets\/([^/]+)\/project\.godot$/)?.[1]).filter(Boolean);

// La date du dernier fichier changé, sans compter ceux que l'éditeur recrée.
async function dateProjet(ex) {
  let date = 0;
  await avecFichiers("readonly", table => {
    const parcours = table.openCursor(dedans(dossierDe(ex)));
    parcours.onsuccess = () => {
      const place = parcours.result;
      if (!place) return;
      if (place.value.contents && !place.key.includes("/.godot/")) date = Math.max(date, +place.value.timestamp);
      place.continue();
    };
  });
  return date;
}

// Les fichiers du projet. Le dossier .godot, que l'éditeur recrée tout seul, ne vient que si on demande le cache.
async function lireProjet(ex, { cache = false } = {}) {
  const debut = `${dossierDe(ex)}/`;
  const fichiers = {};
  await avecFichiers("readonly", table => {
    const parcours = table.openCursor(dedans(dossierDe(ex)));
    parcours.onsuccess = () => {
      const place = parcours.result;
      if (!place) return;
      const nom = place.key.slice(debut.length);
      if (place.value.contents && (cache ? !nom.startsWith(".godot/editor/") : !nom.startsWith(".godot/"))) fichiers[nom] = place.value.contents;
      place.continue();
    };
  });
  return Object.keys(fichiers).length ? fichiers : null;
}

async function telechargerProjet(ex) {
  let fichiers = null;
  try {
    fichiers = await lireProjet(ex);
  } catch { /* Pas de projet commencé ici : on donne celui de départ. */ }
  if (!fichiers) {
    fichiers = projetDe(ex).fichiers;
    delete fichiers[DISPOSITION];
  }
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(archiver(Object.fromEntries(Object.entries(fichiers).map(([nom, donnees]) => [`${ex.id}/${nom}`, donnees]))));
  lien.download = `${ex.id}.zip`;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(lien.href), 10000);
}

// ---------- Isolation demandée par le moteur ----------

// Renvoie la raison pour laquelle Godot ne peut pas tourner ici, ou une chaîne vide.
function empechement() {
  if (self.crossOriginIsolated) return "";
  if (location.protocol === "file:") return "fichier";
  if (self.top !== self || !self.isSecureContext || !("serviceWorker" in navigator)) return "page";
  return "";
}

// Le fichier sw.js ajoute les en-têtes manquants, puis la page doit être rechargée une fois.
async function isolerPage(ex) {
  if (sessionStorage.getItem(REPRISE)) {
    sessionStorage.removeItem(REPRISE);
    throw new Error("Ce navigateur refuse l'isolation dont Godot a besoin. Essaie avec une version récente de Chrome, Edge ou Firefox.");
  }
  await navigator.serviceWorker.register("sw.js");
  await navigator.serviceWorker.ready;
  if (!navigator.serviceWorker.controller) await new Promise(ok => navigator.serviceWorker.addEventListener("controllerchange", ok, { once: true }));
  sessionStorage.setItem(REPRISE, ex.id);
  location.reload();
  return new Promise(() => {});
}

// ---------- Moteur ----------

let cadres = null;

function chargerMoteur() {
  return new Promise((ok, erreur) => {
    if (self.EngineIFrame) return ok();
    const script = document.createElement("script");
    script.src = `${MOTEUR}.js`;
    script.onload = () => ok();
    script.onerror = () => erreur(new Error("Le dossier godot/ est introuvable à côté du site."));
    document.head.append(script);
  });
}

async function preparerCadres() {
  if (cadres) return;
  await chargerMoteur();
  const habiller = cadre => {
    const style = cadre.contentDocument.createElement("style");
    style.textContent = "html,body{margin:0;height:100%;overflow:hidden;background:#1c2a36}canvas{display:block;outline:none}";
    cadre.contentDocument.head.append(style);
  };
  cadres = {
    editeur: new EngineIFrame(MOTEUR, document.getElementById("cadre-editeur"), cadre => {
      habiller(cadre);
      surveillerMoteur("editeur", cadre);
    }),
    jeu: new EngineIFrame(MOTEUR, document.getElementById("cadre-jeu"), cadre => {
      habiller(cadre);
      surveillerMoteur("jeu", cadre);
      // Pendant une vérification, les résultats arrivent par la sortie du jeu.
      const { console: sortie } = cadre.contentWindow;
      for (const nom of ["log", "error"]) {
        const ecrire = sortie[nom].bind(sortie);
        sortie[nom] = (...textes) => lireSortieVerif(textes.join(" ")) || ecrire(...textes);
      }
    })
  };
}

const RALENTI = 95; // environ 10 images par seconde
let cacheDepuis = 0;

// Le temps minimum entre deux images de l'éditeur ou du jeu. Voir economie.js.
function rythmeMoteur(nom, moteur) {
  const instant = performance.now();
  const { phase, vue, jeu } = etatEditeur;
  if (phase !== "pret") {
    // Après l'ouverture, Godot a encore du travail : il garde son rythme quinze secondes.
    if (nom === "editeur") moteur.geste = instant + 12000;
    return 0;
  }
  if (nom === "jeu") {
    if (enVerification()) return 0;
    if (atelier.classList.contains("cache")) return PAUSE;
    return vue === "jeu" ? PLEIN : 60;
  }
  if (enVerification()) return verification.etape === "enregistre" ? PLEIN : RALENTI;
  // Trois secondes de délai, pour finir un enregistrement en cours.
  if (atelier.classList.contains("cache")) return instant - cacheDepuis > 3000 ? PAUSE : PLEIN;
  if (jeu && vue === "jeu") return RALENTI;
  return instant - moteur.geste < 3000 ? PLEIN : RALENTI;
}

const reglagesMoteur = (pid, args) => ({
  pid, args, locale: "fr", persistentPaths: [MAISON], unloadAfterInit: true, canvasResizePolicy: 2,
  fileSizes: { [`${MOTEUR}.wasm`]: TAILLE_MOTEUR }
});

const echec = erreur => {
  etatEditeur.phase = "erreur";
  etatEditeur.message = erreur instanceof Error ? erreur.message : String(erreur);
  rendreAtelier();
};

function montrerVue(vue) {
  etatEditeur.vue = vue;
  rendreAtelier();
  cadres?.[vue].focus();
}

async function lancerJeu(pid, args) {
  etatEditeur.jeu = true;
  etatEditeur.vue = "jeu";
  rendreAtelier();
  await cadres.jeu.reset();
  const session = cadres.jeu.start(reglagesMoteur(pid, args), ({ data }) => {
    if (data.pid !== cadres.jeu.pid) return;
    if (data.cmd === "started") {
      cadres.editeur.addSession(session);
      cadres.jeu.focus();
    } else if (data.cmd === "stopped") arreterJeu();
    else if (data.cmd === "error") {
      arreterJeu();
      annoncer("Le jeu n'a pas pu démarrer. Relance-le depuis Godot.");
    }
  }, true);
}

// Le bouton du site appuie sur F5 à la place du joueur.
function appuyerF5() {
  cadres.editeur.focus();
  const { document: page, KeyboardEvent: Touche } = document.getElementById("cadre-editeur").contentWindow;
  for (const type of ["keydown", "keyup"]) {
    page.getElementById("godot-canvas").dispatchEvent(new Touche(type, { key: "F5", code: "F5", bubbles: true, cancelable: true }));
  }
}

function arreterJeu() {
  signalerChangement(etatEditeur.ouvert);
  etatEditeur.jeu = false;
  cadres.jeu.reset();
  montrerVue("editeur");
}

async function lancerEditeur(ex, args) {
  await cadres.editeur.reset();
  etatEditeur.phase = "chargement";
  etatEditeur.avance = 0;
  etatEditeur.vue = "editeur";
  rendreAtelier();
  // L'éditeur garde au moins six fils d'exécution pour lui, et en laisse quatre à ses calculs.
  // Chaque fil prend de la mémoire : pas plus de douze, même sur un gros processeur.
  const fils = 12;
  const pid = Math.round(Math.random() * 2 ** 30);
  let relance = null;
  cadres.editeur.start({ ...reglagesMoteur(pid, args), emscriptenPoolSize: fils, godotPoolSize: Math.floor(fils / 3) }, ({ data }) => {
    if (data.pid !== cadres.editeur.pid) return;
    if (data.cmd === "progress") {
      etatEditeur.avance = data.msg[1] ? data.msg[0] / data.msg[1] : 0;
      const jauge = document.getElementById("jauge-moteur");
      if (jauge) jauge.innerHTML = jaugeMoteur();
    } else if (data.cmd === "started") {
      etatEditeur.phase = "pret";
      rendreAtelier();
      if (!atelier.classList.contains("cache")) cadres.editeur.focus();
    } else if (data.cmd === "error") echec(data.msg);
    else if (data.cmd === "execute") {
      const [nouveauPid, , nouveauxArgs] = data.msg;
      if (nouveauxArgs.some(arg => arg === "--editor" || arg === "-e")) relance = nouveauxArgs;
      else if (nouveauxArgs.includes("--project-manager")) return;
      else if (enVerification()) verifierCopie(nouveauPid);
      else lancerJeu(nouveauPid, nouveauxArgs);
    } else if (data.cmd === "terminate" && data.msg === cadres.jeu.pid) {
      if (enVerification()) finirVerification("La vérification a été arrêtée depuis Godot.");
      else arreterJeu();
    }
    else if (data.cmd === "stopped") {
      if (relance) return lancerEditeur(ex, relance);
      fermerEditeur();
    }
  });
}

function fermerEditeur() {
  signalerChangement(etatEditeur.ouvert);
  abandonnerVerification();
  cadres.jeu.reset();
  cadres.editeur.reset();
  Object.assign(etatEditeur, { ouvert: null, jeu: false, phase: "accueil", vue: "editeur" });
  rendreAtelier();
}

async function ouvrirProjet(ex, { neuf = false } = {}) {
  try {
    etatEditeur.phase = "chargement";
    etatEditeur.avance = 0;
    rendreAtelier();
    if (!self.crossOriginIsolated) await isolerPage(ex);
    sessionStorage.removeItem(REPRISE);
    await preparerCadres();
    await attendreCompte();
    abandonnerVerification();
    await Promise.all([cadres.jeu.reset(), cadres.editeur.reset()]);
    etatEditeur.jeu = false;
    if (neuf || !(await projetExiste(ex))) await ecrireProjet(ex);
    etatEditeur.ouvert = ex;
    await lancerEditeur(ex, ["--editor", "--single-window", "--path", dossierDe(ex), `res://${projetDe(ex).scene}`]);
  } catch (erreur) {
    etatEditeur.ouvert = null;
    echec(erreur);
  }
}

// ---------- Affichage ----------

const jaugeMoteur = () => etatEditeur.avance && etatEditeur.avance < 1
  ? `${barre(Math.round(etatEditeur.avance * 100), 100, "Téléchargement de Godot")}<p>Téléchargement de Godot : ${Math.round(etatEditeur.avance * 100)} %</p>`
  : `<p>Démarrage de Godot, environ une demi-minute.</p>`;

function accueilEditeur(ex) {
  const { phase, ouvert, message } = etatEditeur;
  const zip = `<button type="button" class="bouton discret" data-editeur="telecharger">Télécharger le projet (.zip)</button>`;
  const raison = empechement();
  if (raison) {
    return `<h2>Godot ne peut pas s'ouvrir dans cette page</h2>
      <p>${raison === "fichier"
        ? "Un navigateur bloque l'éditeur quand le site est ouvert comme un simple fichier. Ferme cet onglet, puis double-clique sur <b>lancer-windows.bat</b> dans le dossier du site. Sur Mac ou Linux, lance <b>python3 lancer.py</b>."
        : "Cet aperçu ne donne pas à l'éditeur les droits dont il a besoin. Il fonctionne quand le site est lancé sur ton ordinateur ou mis en ligne."}</p>
      <p>${raison === "fichier" ? `En attendant, télécharge le projet de cet exercice, puis importe-le dans Godot sur ton ordinateur ou dans <a href="https://editor.godotengine.org/" target="_blank" rel="noopener">l'éditeur en ligne officiel</a>.` : `En attendant, tu peux travailler dans <a href="https://editor.godotengine.org/" target="_blank" rel="noopener">l'éditeur en ligne officiel</a>.`}</p>
      ${raison === "fichier" ? zip : ""}`;
  }
  if (phase === "erreur") {
    return `<h2>Godot n'a pas pu démarrer</h2><p>${html(message)}</p>
      <div class="boutons"><button type="button" class="bouton" data-editeur="ouvrir">Réessayer</button>${zip}</div>`;
  }
  if (phase === "chargement") return `<h2>Ouverture du projet</h2><div id="jauge-moteur">${jaugeMoteur()}</div>`;
  if (ouvert) {
    return `<h2>Changer de projet ?</h2>
      <p>« ${html(ouvert.titre)} » est encore ouvert dans Godot. Enregistre-le avec Ctrl+S avant de continuer : ce qui n'est pas enregistré sera perdu.</p>
      <div class="boutons"><a class="bouton" href="#editeur-${ouvert.id}">Revenir à ce projet</a>
      <button type="button" class="bouton discret" data-editeur="ouvrir">Ouvrir « ${html(ex.titre)} »</button></div>`;
  }
  return `<h2>${html(ex.titre)}</h2>
    <p>${ex === PROJET_LIBRE ? ex.but : "Le vrai éditeur Godot s'ouvre ici, avec les nœuds et les scripts vides de cet exercice déjà en place."}</p>
    <button type="button" class="bouton" data-editeur="ouvrir">Ouvrir dans Godot</button>
    <p><small>La première fois, le navigateur télécharge environ 75 Mo. Un ordinateur avec un clavier et une souris est conseillé.</small></p>`;
}

function rendreAtelier() {
  const ex = etatEditeur.demande;
  if (!ex) return;
  const visible = !atelier.classList.contains("cache");
  const actif = etatEditeur.phase === "pret" && etatEditeur.ouvert.id === ex.id;
  const verif = actif && enVerification();
  const onglet = (vue, nom) => `<button type="button" id="vue-${vue}" data-vue="${vue}" aria-pressed="${etatEditeur.vue === vue}">${nom}</button>`;

  document.getElementById("atelier-barre").innerHTML = `<h1>${ex.module ? `<a href="#exercice-${ex.id}">${html(ex.titre)}</a>` : html(ex.titre)}</h1>
    ${actif && etatEditeur.jeu ? `<div class="choix" role="group" aria-label="Choisir la fenêtre">${onglet("editeur", "Éditeur")}${onglet("jeu", "Jeu")}</div>
      <button type="button" class="bouton discret" data-editeur="arreter">Arrêter le jeu</button>` : ""}
    ${actif && !verif && ex.module ? `<button type="button" class="bouton" data-editeur="verifier">Vérifier</button>` : ""}
    ${actif && !verif && !etatEditeur.jeu ? `<button type="button" class="bouton${ex.module ? " discret" : ""}" data-editeur="lancer">Lancer le jeu</button>` : ""}
    ${verif && verification.etape === "essai" ? `<button type="button" class="bouton discret" data-editeur="arreter-verif">Arrêter la vérification</button>` : ""}
    ${actif && !verif ? `<button type="button" class="bouton discret" data-editeur="telecharger">Télécharger</button>
      <button type="button" class="bouton discret" data-editeur="recommencer">Recommencer</button>
      <button type="button" class="bouton discret" data-editeur="fermer" title="Ferme le projet et libère la mémoire de l'ordinateur">Fermer Godot</button>` : ""}
    ${ex.module ? `<button type="button" id="bouton-panneau" class="bouton discret" data-editeur="panneau" aria-expanded="${etatEditeur.panneau}" aria-controls="atelier-panneau">Consignes</button>`
      : `<a class="bouton discret" href="#editeur-${prochain()?.id || EXERCICES[0].id}">Exercice en cours</a>`}`;

  const panneau = document.getElementById("atelier-panneau");
  panneau.hidden = !(ex.module && etatEditeur.panneau);
  panneau.innerHTML = visible && !panneau.hidden ? panneauExercice(ex) : "";

  const accueil = document.getElementById("atelier-accueil");
  accueil.hidden = actif;
  accueil.innerHTML = actif ? "" : `<div>${accueilEditeur(ex)}</div>`;
  for (const vue of ["editeur", "jeu"]) document.getElementById(`cadre-${vue}`).classList.toggle("cache", !actif || etatEditeur.vue !== vue);
  document.getElementById("atelier-scene").classList.toggle("en-essai", verif);
  reprendreMoteurs();
}

function panneauExercice(ex) {
  return `${resultatVerif(ex)}<p class="but">${html(ex.but)}</p>
    <p><small>Les nœuds et les scripts vides sont déjà là. Si une consigne demande d'en créer un qui existe, passe à la suivante. Quand tu as fini, clique sur <b>Vérifier</b> : le site essaie ton projet et t'aide à trouver les erreurs.</small></p>
    ${listeConsignes(ex)}
    ${nomsARespecter(ex)}
    <details><summary>Voir un indice</summary><p>${html(ex.indice)}</p></details>
    ${solutionDe(ex)}
    <section><h2>C'est réussi si</h2><p>${html(ex.reussite)}</p></section>
    ${boutonTerminer(ex)}`;
}

function montrerAtelier(ex) {
  atelier.classList.remove("cache");
  etatEditeur.demande = ex;
  // Après une erreur, un autre exercice repart de l'accueil.
  if (etatEditeur.phase === "erreur") etatEditeur.phase = "accueil";
  rendreAtelier();
  if (sessionStorage.getItem(REPRISE) === ex.id) {
    if (self.crossOriginIsolated) sessionStorage.removeItem(REPRISE);
    ouvrirProjet(ex);
  }
}

// Godot se met en pause pendant qu'on lit une autre page du site. Le projet reste ouvert.
function cacherAtelier() {
  if (atelier.classList.contains("cache")) return;
  atelier.classList.add("cache");
  cacheDepuis = performance.now();
  if (etatEditeur.ouvert) signalerChangement(etatEditeur.ouvert);
  rendreAtelier();
}

atelier.addEventListener("click", e => {
  const bouton = e.target.closest("button");
  if (!bouton) return;
  const ex = etatEditeur.demande;
  if (bouton.dataset.vue) return montrerVue(bouton.dataset.vue);
  switch (bouton.dataset.editeur) {
    case "ouvrir": return ouvrirProjet(ex);
    case "telecharger": return telechargerProjet(ex);
    case "lancer": return appuyerF5();
    case "verifier": return verifier(ex);
    case "arreter-verif": return finirVerification("Tu as arrêté la vérification.");
    case "arreter": return arreterJeu();
    case "panneau":
      etatEditeur.panneau = !etatEditeur.panneau;
      rendreAtelier();
      return document.getElementById("bouton-panneau").focus();
    case "recommencer":
      bouton.dataset.editeur = "confirmer";
      bouton.textContent = "Effacer mon travail ?";
      setTimeout(() => bouton.isConnected && rendreAtelier(), 5000);
      return;
    case "fermer":
      bouton.dataset.editeur = "confirmer-fermer";
      bouton.textContent = "Fermer ? Enregistre avant avec Ctrl+S";
      setTimeout(() => bouton.isConnected && rendreAtelier(), 5000);
      return;
    case "confirmer-fermer": return fermerEditeur();
    case "confirmer": return ouvrirProjet(ex, { neuf: true });
  }
});

// Prévient avant de fermer la page si Godot est ouvert.
window.addEventListener("beforeunload", e => {
  if (etatEditeur.phase === "pret") e.preventDefault();
});
