"use strict";

// Le bouton « Vérifier » : Godot enregistre le projet, le site en fait une copie, y ajoute l'épreuve
// de l'exercice, puis la lance. Le projet de l'élève n'est jamais modifié.

const ESSAI = "/verif";
const DELAI_ESSAI = 90000;

// null, ou { id, etape, tests, erreurs, boucles, coupe, fini, probleme }. etape : "enregistre", "essai" ou "fini".
let verification = null;

const pause = ms => new Promise(ok => setTimeout(ok, ms));
const enVerification = () => Boolean(verification && verification.etape !== "fini");

function verifier(ex) {
  if (enVerification()) return;
  if (etatEditeur.jeu) arreterJeu();
  verification = { id: ex.id, etape: "enregistre", tests: [], erreurs: [], boucles: [], coupe: null, fini: false, probleme: "" };
  etatEditeur.panneau = true;
  rendreAtelier();
  montrerResultat();
  // F5 fait tout enregistrer à Godot, puis il demande de lancer le jeu : voir verifierCopie.
  appuyerF5();
  verification.minuterie = setTimeout(() => finirVerification("Godot n'a pas lancé ton projet. Regarde s'il affiche une fenêtre ou un message, ferme-le, enregistre avec Ctrl+S, puis recommence."), 15000);
}

// Attend que Godot ait fini d'écrire ses fichiers dans le navigateur.
async function attendreEnregistrement() {
  let avant = null;
  for (let essai = 0; essai < 12; essai++) {
    await pause(essai ? 500 : 900);
    const cle = await avecFichiers("readonly", table => table.index("timestamp").openKeyCursor(null, "prev")).then(place => String(place && +place.key));
    if (cle === avant) return;
    avant = cle;
  }
}

async function ecrireCopie(fichiers) {
  const date = new Date();
  const racine = `${ESSAI}/projet`;
  const dossiers = new Set([racine]);
  for (const nom of Object.keys(fichiers)) {
    const morceaux = nom.split("/").slice(0, -1);
    morceaux.forEach((_, i) => dossiers.add(`${racine}/${morceaux.slice(0, i + 1).join("/")}`));
  }
  await avecFichiers("readwrite", table => {
    table.clear();
    for (const dossier of dossiers) table.put({ timestamp: date, mode: 0o40755 }, dossier);
    for (const [nom, contenu] of Object.entries(fichiers)) {
      table.put({ timestamp: date, mode: 0o100644, contents: typeof contenu === "string" ? new TextEncoder().encode(contenu) : contenu }, `${racine}/${nom}`);
    }
  }, ESSAI);
}

// Appelée quand Godot demande de lancer le jeu pendant une vérification.
async function verifierCopie(pid) {
  const cours = verification;
  const perdue = () => verification !== cours || cours.etape === "fini";
  clearTimeout(cours.minuterie);
  const ex = etatEditeur.ouvert;
  try {
    await attendreEnregistrement();
    if (perdue()) return;
    const tout = await lireProjet(ex, { cache: true });
    cours.fichiers = Object.fromEntries(Object.entries(tout).filter(([nom]) => !nom.startsWith(".godot/")));
    await ecrireCopie(projetVerif(ex, tout));
    if (perdue()) return;
    cours.etape = "essai";
    etatEditeur.vue = "jeu";
    rendreAtelier();
    await cadres.jeu.reset();
    if (perdue()) return;
    const reglages = { ...reglagesMoteur(pid, ["--path", `${ESSAI}/projet`, "--audio-driver", "Dummy", "--fixed-fps", "60"]), persistentPaths: [ESSAI], focusCanvas: false };
    const session = cadres.jeu.start(reglages, ({ data }) => {
      if (data.pid !== cadres.jeu.pid || perdue()) return;
      if (data.cmd === "started") {
        cadres.editeur.addSession(session);
        cours.minuterie = setTimeout(() => finirVerification("L'essai a pris trop de temps. Voici ce qui a pu être regardé."), DELAI_ESSAI);
      } else if (data.cmd === "stopped") finirVerification(cours.fini || cours.coupe ? "" : "Le jeu s'est arrêté avant la fin de l'essai.");
      else if (data.cmd === "error") finirVerification("Le jeu n'a pas pu démarrer. Réessaie.");
    }, true);
  } catch (erreur) {
    if (!perdue()) finirVerification(`La vérification n'a pas pu se faire (${erreur.message}).`);
  }
}

// Chaque ligne écrite par le jeu passe ici. L'épreuve écrit les siennes sous la forme « VERIF|{...} ».
function lireSortieVerif(texte) {
  if (!enVerification() || !texte.startsWith("VERIF|")) return false;
  const { t, ...donnees } = JSON.parse(texte.slice(6));
  if (t === "test") verification.tests.push(donnees);
  else if (t === "erreur") verification.erreurs.push(donnees);
  else if (t === "boucle") verification.boucles.push(donnees);
  else if (t === "coupe") verification.coupe = donnees;
  else if (t === "fin") verification.fini = true;
  const compte = document.getElementById("compte-verif");
  if (compte) compte.textContent = compteVerif();
  return true;
}

function finirVerification(probleme) {
  if (!enVerification()) return;
  clearTimeout(verification.minuterie);
  const v = verification;
  const ex = etatEditeur.ouvert;
  v.etape = "fini";
  v.probleme = probleme;
  v.erreurs = trierErreurs(v.erreurs, v.fichiers || {});
  v.reussi = v.fini && !probleme && !v.coupe && !v.boucles.length && v.tests.length > 0 && v.tests.every(test => test.ok) && !v.erreurs.some(erreur => erreur.grave);
  if (v.fichiers) arreterJeu();
  else rendreAtelier();
  avecFichiers("readwrite", table => table.clear(), ESSAI).catch(() => {});
  if (v.reussi) marquerVerifie(ex);
  rendreAtelier();
  montrerResultat();
}

function abandonnerVerification() {
  if (verification) clearTimeout(verification.minuterie);
  verification = null;
}

function montrerResultat() {
  document.getElementById("atelier-panneau").scrollTop = 0;
  if (!atelier.classList.contains("cache")) document.getElementById("resultat-verif")?.focus({ preventScroll: true });
}

// ---------- Affichage ----------

const compteVerif = () => {
  const n = verification.tests.length;
  return n ? `${n} point${n > 1 ? "s" : ""} regardé${n > 1 ? "s" : ""}` : "Godot démarre…";
};

const avecCode = texte => html(texte).replace(/`([^`]+)`/g, "<code>$1</code>");

function carteErreur({ titre, conseil, fichier, ligne, code, texte, boucle }) {
  return `<li class="erreur"><b>${avecCode(titre)}</b>
    <span class="lieu">${html(fichier)}, ligne ${ligne}</span>
    ${code ? `<pre><code>${html(code)}</code></pre>` : ""}
    <span>${avecCode(conseil)}</span>
    ${boucle ? "" : `<details><summary>Message de Godot</summary><span lang="en">${html(texte)}</span></details>`}</li>`;
}

function resultatVerif(ex) {
  if (!verification || verification.id !== ex.id) return "";
  const v = verification;
  const boite = (classe, contenu) => `<section id="resultat-verif" class="verif ${classe}" tabindex="-1" aria-live="polite">${contenu}</section>`;
  if (v.etape === "enregistre") return boite("", "<h2>Vérification</h2><p>Godot enregistre ton projet…</p>");
  if (v.etape === "essai") return boite("", `<h2>Vérification</h2><p>Le site joue à ta place pour essayer ton projet. Ne touche à rien, cela dure moins d'une minute.</p><p id="compte-verif">${compteVerif()}</p>`);

  const { note } = EPREUVES[ex.id];
  const aVoir = note ? `<p><b>À vérifier toi-même :</b> ${avecCode(note)}</p>` : "";
  const reussis = v.tests.filter(test => test.ok);
  const rates = v.tests.filter(test => !test.ok);
  const liste = tests => `<ul class="tests">${tests.map(test => `<li class="${test.ok ? "bon" : "rate"}"><span class="lecteur">${test.ok ? "Réussi : " : "À revoir : "}</span>${avecCode(test.texte)}${!test.ok && test.aide ? `<small>${avecCode(test.aide)}</small>` : ""}</li>`).join("")}</ul>`;
  if (v.reussi) return boite("reussi", `<h2>Tout fonctionne !</h2>${liste(reussis)}${aVoir}`);

  const lire = nom => v.fichiers?.[nom] ? new TextDecoder().decode(v.fichiers[nom]).split("\n") : [];
  const boucles = v.boucles.map(({ fichier, ligne }) => ({
    titre: "Cette boucle ne s'arrête jamais", fichier: fichier.replace(/^res:\/\//, ""), ligne, boucle: true,
    code: (lire(fichier.replace(/^res:\/\//, ""))[ligne - 1] || "").trim(),
    conseil: "Dans un `while`, quelque chose doit changer pour que la condition devienne fausse. Dans un jeu, ajoute aussi `await get_tree().process_frame` si la boucle doit durer."
  }));
  const graves = v.erreurs.filter(erreur => erreur.grave);
  const cartes = [...boucles, ...graves, ...v.erreurs.filter(erreur => !erreur.grave)];
  const illisible = graves.some(erreur => erreur.lecture);
  const vides = v.coupe && !cartes.length;
  return boite("a-revoir", `<h2>${illisible ? "Godot n'arrive pas à lire ton code" : "Pas encore"}</h2>
    ${v.probleme ? `<p>${html(v.probleme)}</p>` : ""}
    ${v.coupe?.long ? "<p>L'essai a duré trop longtemps et s'est arrêté. Corrige déjà ce qui suit.</p>" : vides ? "<p>L'essai s'est arrêté en route : une variable ou une fonction n'a pas la forme prévue. Compare tes scripts avec « Noms à respecter ».</p>" : ""}
    ${cartes.length ? `<h3>${cartes.length > 1 ? "Erreurs à corriger" : "Erreur à corriger"}</h3><ul class="erreurs">${cartes.slice(0, 4).map(carteErreur).join("")}</ul>${cartes.length > 4 ? `<p>Il y en a ${cartes.length - 4} de plus. Commence par la première : les autres en viennent souvent.</p>` : ""}` : ""}
    ${illisible ? "<p>Corrige, puis vérifie à nouveau : l'exercice sera essayé quand le code sera lisible.</p>"
      : `${rates.length ? `<h3>À revoir</h3>${liste(rates)}` : ""}${reussis.length ? `<details><summary>${reussis.length} point${reussis.length > 1 ? "s" : ""} déjà bon${reussis.length > 1 ? "s" : ""}</summary>${liste(reussis)}</details>` : ""}${aVoir}`}`);
}

// Les noms que l'épreuve utilise : l'élève doit écrire les mêmes.
function nomsARespecter(ex) {
  const groupes = Object.entries(nomsAttendus(ex)).filter(([, noms]) => noms.length);
  if (!groupes.length) return "";
  const dire = ([sorte, nom, nombre]) => `<code>${sorte === "signal" ? "signal " : ""}${html(nom)}${sorte === "fonction" ? (nombre ? "(…)" : "()") : ""}</code>`;
  return `<details><summary>Noms à respecter</summary><p>La vérification cherche exactement ces noms.</p><ul class="noms">${groupes.map(([script, noms]) => `<li>${html(script)} : ${noms.map(dire).join(", ")}</li>`).join("")}</ul></details>`;
}
