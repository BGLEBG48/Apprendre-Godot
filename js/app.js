"use strict";

// ---------- Progression, gardée dans ce navigateur ----------

const CLE = "apprendre-godot";
const COULEURS = { bleu: "#478cbf", corail: "#f2604f", jaune: "#f5b932", vert: "#4fa86b", prune: "#8a5a9e" };
const ACCESSOIRES = { rien: "Rien", casquette: "Casquette", couronne: "Couronne", antenne: "Antenne" };

function profilVide() {
  // fait : { idExercice: date }, consignes : { idExercice: [numéros cochés] }
  // verifies : { idExercice: date }, les exercices réussis avec le bouton « Vérifier » de l'éditeur
  // parcours : celui affiché sur la page Parcours
  return { parcours: "2d", pseudo: "", couleur: "corail", accessoire: "rien", fait: {}, verifies: {}, consignes: {} };
}

let stockageOk = true;

// Ne garde d'une progression lue que ce que le site connaît.
function nettoyerProfil(lu) {
  const vide = profilVide();
  if (!lu || typeof lu !== "object") return vide;
  const objet = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
  const dates = v => Object.fromEntries(Object.entries(objet(v)).filter(([, date]) => typeof date === "string"));
  return {
    parcours: Object.hasOwn(PARCOURS, lu.parcours) ? lu.parcours : vide.parcours,
    pseudo: typeof lu.pseudo === "string" ? lu.pseudo.slice(0, 24) : "",
    couleur: Object.hasOwn(COULEURS, lu.couleur) ? lu.couleur : vide.couleur,
    accessoire: Object.hasOwn(ACCESSOIRES, lu.accessoire) ? lu.accessoire : vide.accessoire,
    fait: dates(lu.fait),
    verifies: dates(lu.verifies),
    consignes: Object.fromEntries(Object.entries(objet(lu.consignes)).filter(([, v]) => Array.isArray(v)))
  };
}

function charger() {
  try {
    return nettoyerProfil(JSON.parse(localStorage.getItem(CLE)));
  } catch {
    return profilVide();
  }
}

// prevenir : envoie aussi le changement au compte, si on est connecté.
function enregistrer({ prevenir = true } = {}) {
  try {
    localStorage.setItem(CLE, JSON.stringify(profil));
    stockageOk = true;
  } catch {
    stockageOk = false;
  }
  if (prevenir) signalerChangement();
}

let profil = charger();
enregistrer({ prevenir: false });

const estFait = ex => Boolean(profil.fait[ex.id]);
const nbFaits = liste => liste.filter(estFait).length;
const moduleFini = module => module.exercices.every(estFait);
const prochain = () => exercicesDe(profil.parcours).find(ex => !estFait(ex));

// ---------- XP et niveaux ----------

// L'XP se calcule à partir des exercices terminés : elle n'est jamais enregistrée à part.
const xpDe = ex => ex.duree * (ex.projet ? 3 : 2);
const xpTotale = () => EXERCICES.filter(estFait).reduce((somme, ex) => somme + xpDe(ex), 0);

// XP nécessaire pour atteindre un niveau : 0, 50, 150, 300, 500...
const seuil = niveau => 25 * niveau * (niveau - 1);

function niveauActuel() {
  const xp = xpTotale();
  let niveau = 1;
  while (xp >= seuil(niveau + 1)) niveau++;
  return { niveau, xp, debut: seuil(niveau), fin: seuil(niveau + 1) };
}

// ---------- Outils d'affichage ----------

const contenu = document.getElementById("contenu");
const menuProfil = document.getElementById("menu-profil");

const html = texte => String(texte).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const jour = date => new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

// Le personnage tient dans un carré de 100 x 100, pieds posés sur y = 100.
function personnage() {
  const accessoire = {
    rien: "",
    casquette: `<path d="M24 32q2-22 27-22t26 22z" fill="#24384a"/><path d="M70 25h24q3 7-4 7H70z" fill="#24384a"/>`,
    couronne: `<path d="M29 24V3l11 9L50 0l10 12 11-9v21z" fill="#f5b932"/><path d="M29 18h42v6H29z" fill="#d6951a"/>`,
    antenne: `<path d="M50 22V8" stroke="#24384a" stroke-width="4"/><circle cx="50" cy="6" r="6" fill="#f5b932"/>`
  }[profil.accessoire];
  return `<path d="M32 80h13v17q0 3-3 3H28q0-6 4-7zM55 80h13v13q4 1 4 7H58q-3 0-3-3z" fill="#24384a"/>
    <rect x="18" y="20" width="64" height="66" rx="24" fill="${COULEURS[profil.couleur]}"/>
    <path d="M64 20.8A24 24 0 0 1 82 44v18a24 24 0 0 1-24 24H44q24-6 24-34 0-20-4-31z" fill="#0f2233" opacity=".18"/>
    <rect x="27" y="34" width="46" height="27" rx="13" fill="#fff"/>
    <circle cx="42" cy="47" r="5.5" fill="#182a38"/><circle cx="61" cy="47" r="5.5" fill="#182a38"/>
    <path d="M44 70q7 6 14 0" fill="none" stroke="#182a38" stroke-width="3.5" stroke-linecap="round"/>${accessoire}`;
}
const avatar = () => `<svg class="avatar" viewBox="0 -4 100 108" aria-hidden="true">${personnage()}</svg>`;

function barre(fait, total, nom = "Progression") {
  return `<div class="barre" role="progressbar" aria-label="${nom}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${fait}"><i style="width:${(100 * fait) / total}%"></i></div>`;
}

const titreModule = module => `Module ${parcoursDe(module) === "3d" ? "3D " : ""}${rangDe(module) + 1} : ${html(module.titre)}`;

function duree(minutes) {
  if (minutes < 60) return `${minutes}&nbsp;min`;
  return `${Math.floor(minutes / 60)}&nbsp;h${minutes % 60 ? `&nbsp;${minutes % 60}` : ""}`;
}

function ligneExercice(ex) {
  return `<li><a class="ligne${estFait(ex) ? " fait" : ""}${ex.projet ? " projet" : ""}" href="#exercice-${ex.id}">
    <svg class="coche" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7 12.5l3.5 3.5L17 9"/></svg>
    <span><b>${ex.projet ? "Projet : " : ""}${html(ex.titre)}</b><small>${estFait(ex) ? "Terminé" : `Environ ${duree(ex.duree)}`}</small></span><em>${xpDe(ex)} XP</em></a></li>`;
}

// ---------- Carte du parcours ----------

// Position du dessus de chaque plateforme. La suite se répète au-delà de six modules.
const HAUTEURS = [318, 262, 298, 226, 270, 190];

function carte() {
  const modules = modulesDe(profil.parcours);
  const pas = 190;
  const largeur = modules.length * pas + 60;
  const suivant = prochain();
  const actuelle = suivant ? modules.indexOf(suivant.module) : modules.length - 1;

  const plateformes = modules.map((module, i) => {
    const x = 30 + i * pas;
    const y = HAUTEURS[i % HAUTEURS.length];
    const finie = moduleFini(module);
    const herbe = finie
      ? `<path d="M-4 0q0-9 10-9h138q10 0 10 9v7q-9 13-18 0-9 13-18 0-9 13-18 0-9 13-18 0-9 13-18 0-9 13-18 0-9 13-18 0-9 13-14 0z" class="herbe"/><path d="M128-9q-2-14-9-18 11 1 12 13 1-11 10-14-7 7-7 19z" class="herbe"/>`
      : "";
    return `<a href="#module-${module.id}" class="plateforme" aria-label="${html(module.titre)}, ${nbFaits(module.exercices)} sur ${module.exercices.length}">
      <g transform="translate(${x} ${y})">
        <path d="M0 0h150v${440 - y}H0z" class="${finie ? "terre" : "pierre"}"/>
        <path d="M112 0h38v${440 - y}h-38z" class="ombre"/>${herbe}
        <text x="12" y="38"><tspan class="grand">${nbFaits(module.exercices)}/${module.exercices.length}</tspan>${couper(module.titre).map((l, n) => `<tspan x="12" dy="${n ? 19 : 25}">${html(l)}</tspan>`).join("")}</text>
      </g></a>`;
  }).join("");

  // Le décor se répète tous les 1200 points, quelle que soit la longueur du parcours.
  const decor = Array.from({ length: Math.ceil(largeur / 1200) }, (_, i) => `<g transform="translate(${i * 1200} 0)">
    <path d="M0 330q120-120 270-50t260-40q140-90 290 0t380 90V440H0z" class="loin"/>
    <path d="M0 390q160-80 330-20t340-30q150-50 300 10t230 40V440H0z" class="pres"/>
    <circle cx="740" cy="96" r="${i ? 0 : 46}" class="soleil"/>
    <g class="nuage"><path d="M90 120q0-24 26-24 8-26 38-22 24 2 28 24 30-2 30 22z"/><path d="M560 74q0-18 20-18 8-20 30-16 18 2 22 18 24 0 24 16z"/><path d="M905 128q0-20 22-20 8-22 32-18 20 2 24 20 24-2 24 18z"/></g></g>`).join("");

  const px = 30 + actuelle * pas;
  const py = HAUTEURS[actuelle % HAUTEURS.length] - (moduleFini(modules[actuelle]) ? 8 : 0);
  const dernier = modules.length - 1;
  const fx = 30 + dernier * pas + 104;
  const fy = HAUTEURS[dernier % HAUTEURS.length];

  return `<div class="cadre-carte"><button type="button" data-defiler="-1" aria-label="Voir les modules précédents"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
  <button type="button" data-defiler="1" aria-label="Voir les modules suivants"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
  <div class="carte" id="carte" data-x="${px / largeur}"><svg style="width:${largeur * 0.92}px" viewBox="0 0 ${largeur} 440" role="group" aria-label="Carte des modules">
    ${decor}
    ${plateformes}
    <g transform="translate(${fx} ${fy})"><path d="M0 0V-96" class="mat"/><path d="M2-94q18-10 34 0t30-2v36q-14 10-30 2t-34 0z" class="drapeau"/></g>
    <g transform="translate(${px + 14} ${py - 84}) scale(.84)">${personnage()}</g>
  </svg></div></div>`;
}

// Coupe un titre en lignes courtes pour tenir sur une plateforme.
function couper(titre) {
  const lignes = [""];
  for (const mot of titre.split(" ")) {
    const n = lignes.length - 1;
    if (lignes[n] && (lignes[n] + " " + mot).length > 16) lignes.push(mot);
    else lignes[n] = (lignes[n] + " " + mot).trim();
  }
  return lignes;
}

// ---------- Pages ----------

function pageParcours(adresse) {
  const demande = MODULES.find(module => adresse === `module-${module.id}`);
  if (demande) choisirParcours(parcoursDe(demande));
  const modules = modulesDe(profil.parcours);
  const exercices = exercicesDe(profil.parcours);
  const faits = nbFaits(exercices);
  const suivant = prochain();
  const ouvert = demande || (suivant ? suivant.module : modules.at(-1));
  const action = suivant
    ? `<a class="bouton" href="#exercice-${suivant.id}">${faits ? "Continuer" : "Commencer"} : ${html(suivant.titre)}</a>`
    : `<p><b>Tu as terminé tout le parcours. Bravo !</b></p>`;

  return `<header class="ciel"><div class="entete"><div><h1>Ton parcours</h1>
      <div class="choix" role="group" aria-label="Choisir un parcours">${Object.entries(PARCOURS).map(([cle, nom]) =>
        `<button type="button" id="parcours-${cle}" data-parcours="${cle}" aria-pressed="${profil.parcours === cle}">${nom}</button>`).join("")}</div>
      <p>${faits} sur ${exercices.length} exercices terminés</p></div>${action}</div>${carte()}</header>
    <div class="page modules">${modules.map(module => `<details id="module-${module.id}"${module === ouvert ? " open" : ""}>
      <summary><h2>${titreModule(module)}</h2><span>${nbFaits(module.exercices)} sur ${module.exercices.length}</span></summary>
      <p>${html(module.resume)}</p>${barre(nbFaits(module.exercices), module.exercices.length)}
      <ul class="liste large">${module.exercices.map(ligneExercice).join("")}</ul></details>`).join("")}</div>`;
}

function choisirParcours(parcours) {
  profil.parcours = parcours;
  enregistrer();
}

// filtre.module contient l'identifiant d'un module, ou « 2d » ou « 3d » pour un parcours entier.
const filtre = { etat: "tous", module: "", texte: "" };

function pageExercices() {
  const etats = { tous: "Tous", faire: "À faire", faits: "Terminés", projets: "Projets" };
  return `<div class="page"><h1>Exercices</h1>
    <div class="filtres"><div class="choix" role="group" aria-label="Filtrer les exercices">${Object.entries(etats).map(([cle, nom]) =>
      `<button type="button" id="filtre-${cle}" data-filtre="${cle}" aria-pressed="${filtre.etat === cle}">${nom}</button>`).join("")}</div>
      <select id="choix-module" aria-label="Choisir un module"><option value="">Tous les modules</option>${Object.entries(PARCOURS).map(([cle, nom]) => {
        const option = (valeur, texte) => `<option value="${valeur}"${filtre.module === valeur ? " selected" : ""}>${texte}</option>`;
        return `<optgroup label="${nom}">${option(cle, `Tout le parcours ${cle.toUpperCase()}`)}${modulesDe(cle).map(module => option(module.id, titreModule(module))).join("")}</optgroup>`;
      }).join("")}</select>
      <input type="search" id="recherche" placeholder="Rechercher, par exemple : saut" aria-label="Rechercher un exercice" value="${html(filtre.texte)}"></div>
    <div id="resultats" aria-live="polite">${resultats()}</div></div>`;
}

const simplifier = texte => texte.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function resultats() {
  const mots = simplifier(filtre.texte).split(/\s+/).filter(Boolean);
  const garde = ex => {
    if (filtre.etat === "faire" && estFait(ex)) return false;
    if (filtre.etat === "faits" && !estFait(ex)) return false;
    if (filtre.etat === "projets" && !ex.projet) return false;
    const texte = simplifier([ex.titre, ex.but, ex.notion].join(" "));
    return mots.every(mot => texte.includes(mot));
  };
  const groupes = MODULES.filter(module => !filtre.module || [module.id, parcoursDe(module)].includes(filtre.module)).map(module => [module, module.exercices.filter(garde)]).filter(([, liste]) => liste.length);
  if (!groupes.length) {
    if (mots.length || filtre.module) return `<p class="vide">Aucun exercice ne correspond. Essaie un autre mot ou un autre filtre.</p>`;
    return `<p class="vide">${filtre.etat === "faits" ? "Tu n'as pas encore terminé d'exercice. Les exercices terminés apparaîtront ici." : "Tu as terminé tous les exercices. Bravo !"}</p>`;
  }
  return groupes.map(([module, liste]) => `<section><h2>${titreModule(module)}</h2><ul class="liste large">${liste.map(ligneExercice).join("")}</ul></section>`).join("");
}

// Un projet revoit tous les exercices de son module et des modules d'avant, dans le même parcours.
function revisions(projet) {
  const vus = modulesDe(parcoursDe(projet.module)).slice(0, rangDe(projet.module) + 1).reverse();
  return `<section><h2>Ce que tu vas revoir</h2>${vus.map((module, i) => {
    const liste = module.exercices.filter(ex => !ex.projet);
    return `<details${i ? "" : " open"}><summary>${titreModule(module)} (${nbFaits(liste)} sur ${liste.length})</summary><ul class="liste large">${liste.map(ligneExercice).join("")}</ul></details>`;
  }).join("")}</section>`;
}

// Ce qu'il faut créer avant de coder : nœuds, scripts globaux, actions et code de départ.
function preparation(ex) {
  const noms = liste => liste.map(nom => `<code>${html(nom)}</code>`).join(", ");
  const parties = [];
  if (ex.arbre) parties.push(`<p>Chaque ligne donne le nom du nœud, son type, puis son script et son groupe s'il en a.${ex.arbre.includes(".tscn") ? " Un type en .tscn est une autre scène à placer là." : ""}</p><pre class="arbre" tabindex="0">${html(ex.arbre)}</pre>`);
  if (ex.globaux) parties.push(`<p>Scripts globaux à déclarer : ${Object.entries(ex.globaux).map(([nom, fichier]) => `${noms([nom])} (${html(fichier)})`).join(", ")}.</p>`);
  if (ex.actions) parties.push(`<p>Actions à créer dans les contrôles du projet : ${noms(ex.actions)}.</p>`);
  const depart = ex.depart ? `<section><h2>Code de départ</h2>${blocCode("Script", ex.depart, "depart")}</section>` : "";
  return (parties.length ? `<section class="preparation"><h2>À préparer</h2>${parties.join("")}</section>` : "") + depart;
}

const blocCode = (nom, code, cle) =>
  `<div class="code"><div><b>${html(nom)}</b><button type="button" data-copier="${cle}">Copier</button></div><pre tabindex="0"><code>${html(code)}</code></pre></div>`;

function listeConsignes(ex) {
  const cochees = profil.consignes[ex.id] || [];
  return `<ol class="consignes">${ex.consignes.map((c, i) =>
    `<li><label><input type="checkbox" id="consigne-${i}" data-consigne="${i}"${cochees.includes(i) ? " checked" : ""}><span>${html(c)}</span></label></li>`).join("")}</ol>`;
}

const solutionDe = ex => codes(ex).length ? `<details><summary>Voir la solution</summary>${codes(ex).length > 1 && reprendAvant(ex) ? "<p>Un script absent de cette liste reste le même que dans le projet précédent.</p>" : ""}${codes(ex).map(([nom, code], i) => blocCode(nom, code, i)).join("")}</details>` : "";

const boutonTerminer = ex =>
  `<button type="button" id="terminer" class="bouton${estFait(ex) ? " discret" : ""}">${estFait(ex) ? "Remettre à faire" : `J'ai réussi (+${xpDe(ex)} XP)`}</button>`;

function pageExercice(ex) {
  const suite = exercicesDe(parcoursDe(ex.module));
  const apres = suite[suite.indexOf(ex) + 1];
  return `<article class="page exercice"><p><a href="#exercices">Tous les exercices</a></p>
    <h1>${ex.projet ? "Projet : " : ""}${html(ex.titre)}</h1><p class="but">${html(ex.but)}</p>
    <p class="infos">${titreModule(ex.module)}. Environ ${duree(ex.duree)}, ${xpDe(ex)} XP.</p>
    <section class="notion"><h2>À savoir</h2><p>${html(ex.notion)}</p>
      <p><a href="https://docs.godotengine.org/fr/4.x/${ex.doc[1]}.html" target="_blank" rel="noopener">Documentation : ${html(ex.doc[0])}</a></p></section>
    ${ex.projet ? revisions(ex) : ""}
    ${preparation(ex)}
    <section><h2>À toi de jouer</h2>
      <p><a class="bouton" href="#editeur-${ex.id}">Ouvrir dans l'éditeur Godot</a></p>${listeConsignes(ex)}</section>
    <details><summary>Voir un indice</summary><p>${html(ex.indice)}</p></details>
    ${solutionDe(ex)}
    <section class="reussite"><div><h2>C'est réussi si</h2><p>${html(ex.reussite)}</p>
      ${ex.bonus ? `<p><b>Pour aller plus loin :</b> ${html(ex.bonus)}</p>` : ""}
      ${estFait(ex) ? `<p>Terminé le ${jour(profil.fait[ex.id])}${profil.verifies[ex.id] ? ", et vérifié dans l'éditeur" : ""}.</p>` : ""}</div>
      ${boutonTerminer(ex)}</section>
    ${apres ? `<p><a href="#exercice-${apres.id}">Exercice suivant : ${html(apres.titre)}</a></p>` : `<p><a href="#parcours">Retour au parcours</a></p>`}</article>`;
}

function pageProfil() {
  const faits = nbFaits(EXERCICES);
  const finis = MODULES.filter(moduleFini).length;
  const projets = EXERCICES.filter(ex => ex.projet);
  const { niveau, xp, debut, fin } = niveauActuel();
  const derniers = EXERCICES.filter(estFait).sort((a, b) => String(profil.fait[b.id]).localeCompare(String(profil.fait[a.id]))).slice(0, 3);
  const choix = (nom, valeurs, contenuChoix) => Object.keys(valeurs).map(v =>
    `<label><input type="radio" id="${nom}-${v}" name="${nom}" value="${v}"${profil[nom] === v ? " checked" : ""}>${contenuChoix(v)}</label>`).join("");

  return `<header class="ciel identite"><div id="grand-avatar">${avatar()}</div><div><h1 id="nom-affiche">${html(profil.pseudo || "Ton profil")}</h1>
      <p>${!prochain() ? `${PARCOURS[profil.parcours]} terminé` : `Module en cours : ${html(prochain().module.titre)}`}</p>
      <div class="niveau"><b>Niveau ${niveau}</b><span>${xp} XP</span>${barre(xp - debut, fin - debut, "XP du niveau")}<p>Encore ${fin - xp} XP pour le niveau ${niveau + 1}</p></div><div id="invitation-compte">${invitationCompte()}</div></div></header>
    <div class="page profil">
    <dl class="chiffres"><div><dt>${faits > 1 ? "Exercices terminés" : "Exercice terminé"}</dt><dd>${faits}<small>/${EXERCICES.length}</small></dd></div>
      <div><dt>${finis > 1 ? "Modules finis" : "Module fini"}</dt><dd>${finis}<small>/${MODULES.length}</small></dd></div>
      <div><dt>${nbFaits(projets) > 1 ? "Projets réalisés" : "Projet réalisé"}</dt><dd>${nbFaits(projets)}<small>/${projets.length}</small></dd></div></dl>
    <div class="deux"><section><h2>Ton personnage</h2>
      <label for="pseudo">Pseudo</label><input id="pseudo" type="text" maxlength="24" autocomplete="nickname" placeholder="Choisis un pseudo" value="${html(profil.pseudo)}">
      <fieldset><legend>Couleur</legend><div class="couleurs">${choix("couleur", COULEURS, v => `<i style="background:${COULEURS[v]}"></i><span class="lecteur">${v}</span>`)}</div></fieldset>
      <fieldset><legend>Accessoire</legend><div class="accessoires">${choix("accessoire", ACCESSOIRES, v => `<span>${ACCESSOIRES[v]}</span>`)}</div></fieldset></section>
    <section><h2>Derniers exercices terminés</h2>
      ${derniers.length ? `<ul class="liste">${derniers.map(ligneExercice).join("")}</ul>` : `<p>Rien pour l'instant. Ton premier exercice t'attend.</p><a class="bouton" href="#exercice-${EXERCICES[0].id}">Commencer</a>`}</section></div>
    ${sectionCompte()}
    <section class="donnees"><h2>Tes données</h2><p>${stockageOk
      ? connecte() ? "Ton profil, ta progression et tes projets sont gardés dans ce navigateur et dans ton compte, chez Firebase (Google). Les autres joueurs ne peuvent pas les voir, seulement la personne qui gère le site."
        : "Ton profil et ta progression sont gardés dans ce navigateur, sur cet appareil. Ils ne sont envoyés nulle part."
      : "Ce navigateur bloque l'enregistrement : ta progression sera perdue en fermant la page."}</p>
      <div id="zone-effacer"><button type="button" id="effacer" class="bouton discret">Tout effacer</button></div></section></div>`;
}

// ---------- Navigation ----------

function annoncer(texte) {
  const annonce = document.getElementById("annonce");
  annonce.textContent = texte;
  annonce.classList.add("visible");
  clearTimeout(annonce.minuterie);
  annonce.minuterie = setTimeout(() => annonce.classList.remove("visible"), 4000);
}

function afficherMenu() {
  rendreLienCompte();
  const { niveau, xp, debut, fin } = niveauActuel();
  menuProfil.innerHTML = `${avatar()}<div><b>${html(profil.pseudo || "Sans pseudo")}</b>${barre(xp - debut, fin - debut, "XP du niveau")}<small>Niveau ${niveau}, ${xp} XP</small></div>`;
}

let exerciceOuvert = null;

function afficher({ garderPosition = false } = {}) {
  const adresse = location.hash.slice(1);
  let onglet = "parcours";
  exerciceOuvert = null;

  if (adresse.startsWith("exercice-")) exerciceOuvert = EXERCICES.find(ex => ex.id === adresse.slice(9)) || null;
  const dansEditeur = adresse === "editeur" || adresse.startsWith("editeur-");
  if (dansEditeur) {
    onglet = "editeur";
    exerciceOuvert = EXERCICES.find(ex => ex.id === adresse.slice(8)) || null;
  } else if (exerciceOuvert || adresse === "exercices") onglet = "exercices";
  else if (adresse === "profil" || adresse === "compte") onglet = "profil";

  if (!dansEditeur) cacherAtelier();
  document.body.classList.toggle("dans-editeur", dansEditeur);
  contenu.hidden = dansEditeur;
  if (dansEditeur) {
    contenu.innerHTML = "";
    // Sans exercice précis, l'onglet revient au projet déjà affiché.
    const affiche = adresse === "editeur" ? etatEditeur.demande : null;
    const demande = exerciceOuvert || affiche || PROJET_LIBRE;
    exerciceOuvert = demande.module ? demande : null;
    montrerAtelier(demande);
  } else if (exerciceOuvert) contenu.innerHTML = pageExercice(exerciceOuvert);
  else contenu.innerHTML = { profil: pageProfil, parcours: pageParcours, exercices: pageExercices }[onglet](adresse);

  document.title = exerciceOuvert ? `${exerciceOuvert.titre} · Apprendre Godot` : "Apprendre Godot";
  for (const lien of document.querySelectorAll("[data-onglet]")) {
    if (lien.dataset.onglet === onglet) lien.setAttribute("aria-current", "page");
    else lien.removeAttribute("aria-current");
  }
  afficherMenu();

  const zone = document.getElementById("carte");
  if (zone) zone.scrollLeft = zone.dataset.x * zone.scrollWidth - 24;
  if (garderPosition) return;
  const cible = (adresse.startsWith("module-") || adresse === "compte") && document.getElementById(adresse);
  if (cible) cible.scrollIntoView();
  else window.scrollTo(0, 0);
}

window.addEventListener("hashchange", () => {
  afficher();
  if (!contenu.hidden) contenu.focus({ preventScroll: true });
});

// Le lien d'évitement déplace le focus sans changer de page.
document.getElementById("evitement").addEventListener("click", e => {
  e.preventDefault();
  (contenu.hidden ? atelier : contenu).focus();
});

// Si la progression change dans un autre onglet du navigateur, on la reprend.
window.addEventListener("storage", e => {
  if (e.key !== CLE && e.key !== null) return;
  profil = charger();
  afficher({ garderPosition: true });
});

// ---------- Actions ----------

function terminerExercice(ex) {
  const avant = niveauActuel().niveau;
  profil.fait[ex.id] = new Date().toISOString();
  enregistrer();
  const apres = niveauActuel().niveau;
  annoncer(`+${xpDe(ex)} XP${apres > avant ? `. Tu passes au niveau ${apres} !` : ""}`);
}

// L'éditeur a essayé le projet, et tout fonctionne.
function marquerVerifie(ex) {
  profil.verifies[ex.id] = new Date().toISOString();
  if (estFait(ex)) enregistrer();
  else terminerExercice(ex);
  afficherMenu();
}

function surClic(e) {
  const bouton = e.target.closest("button");
  if (!bouton) return;

  if (bouton.dataset.defiler) {
    const zone = document.getElementById("carte");
    zone.scrollBy({ left: bouton.dataset.defiler * zone.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  } else if (bouton.dataset.parcours) {
    choisirParcours(bouton.dataset.parcours);
    if (location.hash.startsWith("#module-")) history.replaceState(null, "", "#parcours");
    afficher({ garderPosition: true });
    document.getElementById(`parcours-${profil.parcours}`).focus({ preventScroll: true });
  } else if (bouton.dataset.filtre) {
    filtre.etat = bouton.dataset.filtre;
    for (const b of contenu.querySelectorAll("[data-filtre]")) b.setAttribute("aria-pressed", b === bouton);
    document.getElementById("resultats").innerHTML = resultats();
  } else if (bouton.id === "terminer") {
    if (estFait(exerciceOuvert)) {
      delete profil.fait[exerciceOuvert.id];
      delete profil.verifies[exerciceOuvert.id];
      enregistrer();
      annoncer(`${xpDe(exerciceOuvert)} XP retirés`);
    } else terminerExercice(exerciceOuvert);
    afficher({ garderPosition: true });
    document.getElementById("terminer").focus({ preventScroll: true });
  } else if (bouton.dataset.copier) {
    const dire = texte => { bouton.textContent = texte; setTimeout(() => (bouton.textContent = "Copier"), 1800); };
    if (!navigator.clipboard) return dire("Copie impossible");
    navigator.clipboard.writeText(bouton.dataset.copier === "depart" ? exerciceOuvert.depart : codes(exerciceOuvert)[bouton.dataset.copier][1]).then(() => dire("Copié"), () => dire("Copie impossible"));
  } else if (bouton.id === "effacer") {
    document.getElementById("zone-effacer").innerHTML = `<p><b>Effacer ton profil et toute ta progression${connecte() ? ", sur tous tes ordinateurs" : ""} ? C'est définitif.</b></p>
      <button type="button" id="confirmer" class="bouton">Oui, tout effacer</button> <button type="button" id="annuler" class="bouton discret">Annuler</button>`;
    document.getElementById("annuler").focus();
  } else if (bouton.id === "annuler" || bouton.id === "confirmer") {
    if (bouton.id === "confirmer") {
      profil = profilVide();
      enregistrer();
    }
    afficher({ garderPosition: true });
    document.getElementById("effacer").focus({ preventScroll: true });
  }
}

function surSaisie(e) {
  const champ = e.target;
  if (champ.id === "choix-module") {
    filtre.module = champ.value;
    document.getElementById("resultats").innerHTML = resultats();
  } else if (champ.id === "recherche") {
    filtre.texte = champ.value;
    document.getElementById("resultats").innerHTML = resultats();
  } else if (champ.id === "pseudo") {
    profil.pseudo = champ.value.trim();
    document.getElementById("nom-affiche").textContent = profil.pseudo || "Ton profil";
    enregistrer();
    afficherMenu();
  } else if (champ.type === "radio") {
    profil[champ.name] = champ.value;
    document.getElementById("grand-avatar").innerHTML = avatar();
    enregistrer();
    afficherMenu();
  } else if (champ.dataset.consigne) {
    const cochees = new Set(profil.consignes[exerciceOuvert.id]);
    const numero = Number(champ.dataset.consigne);
    if (champ.checked) cochees.add(numero);
    else cochees.delete(numero);
    profil.consignes[exerciceOuvert.id] = [...cochees];
    enregistrer();
  }
}

// Le panneau de l'éditeur affiche les mêmes consignes et boutons que la page d'un exercice.
for (const zone of [contenu, atelier]) {
  zone.addEventListener("click", surClic);
  zone.addEventListener("input", surSaisie);
}

afficher();
