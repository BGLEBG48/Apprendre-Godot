"use strict";

// La connexion, facultative : elle garde la progression et les projets dans un compte (Firebase),
// pour les retrouver sur un autre ordinateur. Tout passe par des adresses web, sans bibliothèque.

const CLE_COMPTE = "apprendre-godot-compte";
const IDENTITE = "https://identitytoolkit.googleapis.com/v1/accounts";
const JETONS = "https://securetoken.googleapis.com/v1/token";
const DONNEES = `https://firestore.googleapis.com/v1/projects/${CONNEXION.projet}/databases/(default)/documents`;
const connexionPossible = Boolean(CONNEXION.cle && CONNEXION.projet);
// Un document Firestore fait 1 Mo au plus.
const TAILLE_PROJET = 1000000;

// { uid, email, reprise, base, projets }. reprise : le jeton qui garde la connexion.
// base : la progression lors du dernier échange. projets : { id: { empreinte, version } }, de même.
let compte = lireCompte();
let jeton = { valeur: "", fin: 0 };
// conflits : [{ id, version, ici, compte }], les projets modifiés des deux côtés, avec leurs dates.
const suivi = { message: "", erreur: false, occupe: false, mode: compte ? "entrer" : "creer", heure: null, conflits: [], tropGros: [], confirme: "" };

function lireCompte() {
  try {
    const lu = JSON.parse(localStorage.getItem(CLE_COMPTE));
    return lu && lu.uid ? { base: null, projets: {}, reprise: "", ...lu } : null;
  } catch {
    return null;
  }
}

function garderCompte() {
  try {
    if (compte) localStorage.setItem(CLE_COMPTE, JSON.stringify(compte));
    else localStorage.removeItem(CLE_COMPTE);
  } catch { /* Sans stockage, il faudra se reconnecter à la prochaine visite. */ }
}

const connecte = () => Boolean(connexionPossible && compte?.reprise);

// ---------- Échanges avec Firebase ----------

const MESSAGES_COMPTE = {
  EMAIL_EXISTS: "Un compte existe déjà avec cette adresse. Connecte-toi.",
  INVALID_LOGIN_CREDENTIALS: "L'adresse ou le mot de passe est faux.",
  EMAIL_NOT_FOUND: "L'adresse ou le mot de passe est faux.",
  INVALID_PASSWORD: "L'adresse ou le mot de passe est faux.",
  INVALID_EMAIL: "Cette adresse e-mail n'est pas valable.",
  WEAK_PASSWORD: "Ce mot de passe est trop court.",
  PASSWORD_DOES_NOT_MEET_REQUIREMENTS: "Ce mot de passe est trop simple.",
  TOO_MANY_ATTEMPTS_TRY_LATER: "Trop d'essais. Attends quelques minutes.",
  USER_DISABLED: "Ce compte est désactivé.",
  RESOURCE_EXHAUSTED: "Le service de comptes est complet pour aujourd'hui. Ton travail reste sur cet ordinateur.",
  SESSION: "Ta connexion a expiré. Connecte-toi à nouveau.",
  RESEAU: "Connexion à internet impossible. Ton travail reste sur cet ordinateur."
};

class ErreurCompte extends Error {
  constructor(code) {
    super(MESSAGES_COMPTE[code] || `Le service de comptes a répondu par une erreur (${code}).`);
    this.code = code;
  }
}

async function appeler(adresse, options = {}) {
  let reponse;
  try {
    reponse = await fetch(adresse, options);
  } catch {
    throw new ErreurCompte("RESEAU");
  }
  const contenu = await reponse.json().catch(() => ({}));
  if (reponse.ok) return contenu;
  const { message = "", status = "" } = contenu.error || {};
  const code = message.split(" ")[0];
  throw new ErreurCompte(adresse.startsWith(DONNEES) ? status || String(reponse.status) : code || String(reponse.status));
}

const demanderIdentite = (action, corps) => appeler(`${IDENTITE}:${action}?key=${CONNEXION.cle}`, {
  method: "POST", headers: { "Content-Type": "application/json", "X-Firebase-Locale": "fr" }, body: JSON.stringify(corps)
});

async function jetonValide() {
  if (jeton.valeur && Date.now() < jeton.fin) return jeton.valeur;
  try {
    const lu = await appeler(`${JETONS}?key=${CONNEXION.cle}`, {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: compte.reprise })
    });
    jeton = { valeur: lu.id_token, fin: Date.now() + (lu.expires_in - 60) * 1000 };
    compte.reprise = lu.refresh_token;
    garderCompte();
    return jeton.valeur;
  } catch (erreur) {
    if (!["TOKEN_EXPIRED", "USER_DISABLED", "USER_NOT_FOUND", "INVALID_REFRESH_TOKEN"].includes(erreur.code)) throw erreur;
    compte.reprise = "";
    garderCompte();
    throw new ErreurCompte("SESSION");
  }
}

const adresseDonnees = chemin => `${DONNEES}/joueurs/${compte.uid}${chemin}`;

async function demanderDonnees(adresse, { methode = "GET", corps } = {}) {
  const options = { method: methode, headers: { Authorization: `Bearer ${await jetonValide()}` } };
  if (corps) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(corps);
  }
  return appeler(adresse, options);
}

const lireDonnees = (chemin, options) => demanderDonnees(adresseDonnees(chemin), options);

// version : celle qu'on a vue en dernier. Firebase refuse d'écraser une version plus récente.
async function ecrireDonnees(chemin, champs, version) {
  const nom = adresseDonnees(chemin).slice(adresseDonnees("").indexOf("projects/"));
  const corps = { writes: [{ update: { name: nom, fields: champs }, currentDocument: version ? { updateTime: version } : { exists: false } }] };
  const recu = await demanderDonnees(`${DONNEES}:commit`, { methode: "POST", corps });
  return recu.writeResults[0].updateTime;
}

const dejaChange = erreur => ["FAILED_PRECONDITION", "ALREADY_EXISTS", "ABORTED", "NOT_FOUND"].includes(erreur.code);

// ---------- Progression ----------

const pareil = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Réunit la progression d'ici et celle du compte, à partir de leur dernière version commune.
// Ce qui n'a changé que d'un côté est repris. Un exercice terminé d'un seul côté reste terminé.
function fusionner(base, ici, la) {
  const choisir = (b, i, l) => pareil(i, b) ? l : pareil(l, b) ? i : i === undefined ? l : l === undefined ? i
    : Array.isArray(i) && Array.isArray(l) ? [...new Set([...i, ...l])].sort((x, y) => x - y) : i;
  const resultat = {};
  for (const cle of Object.keys(ici)) {
    if (!["fait", "verifies", "consignes"].includes(cle)) {
      resultat[cle] = choisir(base[cle], ici[cle], la[cle]);
      continue;
    }
    resultat[cle] = {};
    for (const id of new Set([...Object.keys(ici[cle]), ...Object.keys(la[cle])])) {
      const valeur = choisir(base[cle][id], ici[cle][id], la[cle][id]);
      if (valeur !== undefined) resultat[cle][id] = valeur;
    }
  }
  return resultat;
}

async function echangerProfil() {
  for (let essai = 0; ; essai++) {
    const recu = await lireDonnees("").catch(erreur => {
      if (erreur.code === "NOT_FOUND") return null;
      throw erreur;
    });
    const depart = structuredClone(profil);
    const la = recu ? nettoyerProfil(JSON.parse(recu.fields.profil.stringValue)) : profilVide();
    const commun = fusionner(nettoyerProfil(compte.base), depart, la);
    if (!recu || !pareil(commun, la)) {
      try {
        await ecrireDonnees("", { profil: { stringValue: JSON.stringify(commun) } }, recu?.updateTime);
      } catch (erreur) {
        if (dejaChange(erreur) && essai < 3) continue;
        throw erreur;
      }
    }
    compte.base = commun;
    garderCompte();
    // L'élève a pu avancer pendant l'échange.
    const nouveau = fusionner(depart, profil, commun);
    if (!pareil(nouveau, profil)) {
      profil = nouveau;
      enregistrer({ prevenir: false });
      if (contenu.contains(document.activeElement) && /^(INPUT|SELECT)$/.test(document.activeElement.tagName)) afficherMenu();
      else afficher({ garderPosition: true });
    }
    return;
  }
}

// ---------- Projets de l'éditeur ----------

const enBase64 = octets => new Promise((ok, erreur) => {
  const lecteur = new FileReader();
  lecteur.onload = () => ok(lecteur.result.slice(lecteur.result.indexOf(",") + 1));
  lecteur.onerror = () => erreur(lecteur.error);
  lecteur.readAsDataURL(new Blob([octets]));
});
const deBase64 = texte => Uint8Array.from(atob(texte), c => c.charCodeAt(0));
const passer = async (octets, transformation) => new Uint8Array(await new Response(new Blob([octets]).stream().pipeThrough(transformation)).arrayBuffer());

async function emballer(fichiers) {
  const textes = {};
  for (const [nom, octets] of Object.entries(fichiers)) textes[nom] = await enBase64(octets);
  return passer(new TextEncoder().encode(JSON.stringify(textes)), new CompressionStream("gzip"));
}

async function deballer(octets) {
  const textes = JSON.parse(new TextDecoder().decode(await passer(octets, new DecompressionStream("gzip"))));
  return Object.fromEntries(Object.entries(textes).map(([nom, texte]) => [nom, deBase64(texte)]));
}

async function empreinteDe(fichiers) {
  const sha = async octets => [...new Uint8Array(await crypto.subtle.digest("SHA-256", octets))].map(o => o.toString(16).padStart(2, "0")).join("");
  const lignes = [];
  for (const nom of Object.keys(fichiers).sort()) lignes.push(`${nom} ${await sha(fichiers[nom])}`);
  return sha(new TextEncoder().encode(lignes.join("\n")));
}

const projetNomme = id => id === PROJET_LIBRE.id ? PROJET_LIBRE : EXERCICES.find(ex => ex.id === id);

async function envoyerProjet(ex, fichiers, empreinte, version) {
  const paquet = await emballer(fichiers);
  if (paquet.length > TAILLE_PROJET) {
    if (!suivi.tropGros.includes(ex.id)) suivi.tropGros.push(ex.id);
    return;
  }
  suivi.tropGros = suivi.tropGros.filter(id => id !== ex.id);
  const ecrite = await ecrireDonnees(`/projets/${ex.id}`, {
    empreinte: { stringValue: empreinte },
    modifie: { timestampValue: new Date(await dateProjet(ex)).toISOString() },
    fichiers: { bytesValue: await enBase64(paquet) }
  }, version);
  compte.projets[ex.id] = { empreinte, version: ecrite };
  garderCompte();
}

async function recevoirProjet(ex) {
  const recu = await lireDonnees(`/projets/${ex.id}`);
  const fichiers = await deballer(deBase64(recu.fields.fichiers.bytesValue));
  // Godot garde ses fichiers en mémoire : on ne change pas un projet ouvert.
  if (etatEditeur.ouvert?.id === ex.id) return;
  await ecrireProjet(ex, { [DISPOSITION]: projetDe(ex).fichiers[DISPOSITION], ...fichiers });
  compte.projets[ex.id] = { empreinte: recu.fields.empreinte.stringValue, version: recu.updateTime };
  garderCompte();
}

async function listeDuCompte() {
  const liste = {};
  let page = "";
  do {
    const recu = await lireDonnees(`/projets?pageSize=300&mask.fieldPaths=empreinte&mask.fieldPaths=modifie${page && `&pageToken=${encodeURIComponent(page)}`}`);
    for (const { name, fields, updateTime } of recu.documents || []) {
      liste[name.split("/").pop()] = { empreinte: fields.empreinte.stringValue, modifie: fields.modifie.timestampValue, version: updateTime };
    }
    page = recu.nextPageToken || "";
  } while (page);
  return liste;
}

// Compare tous les projets d'ici avec ceux du compte.
async function echangerProjets() {
  const la = await listeDuCompte();
  const conflits = [];
  for (const id of new Set([...await projetsIci(), ...Object.keys(la)])) {
    const ex = projetNomme(id);
    if (!ex) continue;
    const fichiers = await lireProjet(ex);
    const ici = fichiers && await empreinteDe(fichiers);
    const base = compte.projets[id];
    const distant = la[id];
    if (distant && ici === distant.empreinte) compte.projets[id] = { empreinte: ici, version: distant.version };
    else if (distant && (!ici || ici === base?.empreinte)) await recevoirProjet(ex);
    else if (!distant || distant.empreinte === base?.empreinte) await envoyerProjet(ex, fichiers, ici, distant?.version);
    else conflits.push({ id, version: distant.version, ici: await dateProjet(ex), compte: Date.parse(distant.modifie) });
  }
  suivi.conflits = conflits;
  garderCompte();
}

// N'envoie que les projets qui viennent de changer ici. Renvoie false s'il faut tout comparer.
async function envoyerChanges(ids) {
  for (const id of ids) {
    if (suivi.conflits.some(conflit => conflit.id === id)) continue;
    const ex = projetNomme(id);
    const fichiers = await lireProjet(ex);
    const empreinte = fichiers && await empreinteDe(fichiers);
    if (!empreinte || empreinte === compte.projets[id]?.empreinte) continue;
    try {
      await envoyerProjet(ex, fichiers, empreinte, compte.projets[id]?.version);
    } catch (erreur) {
      if (dejaChange(erreur)) return false;
      throw erreur;
    }
  }
  return true;
}

async function choisirVersion(id, garder) {
  const conflit = suivi.conflits.find(c => c.id === id);
  const ex = projetNomme(id);
  if (!conflit || suivi.occupe) return;
  if (garder === "compte" && etatEditeur.ouvert?.id === id) return direCompte("Ferme d'abord ce projet dans l'éditeur, avec « Fermer Godot ».", true);
  await travailler(async () => {
    if (garder === "compte") await recevoirProjet(ex);
    else {
      const fichiers = await lireProjet(ex);
      await envoyerProjet(ex, fichiers, await empreinteDe(fichiers), conflit.version);
    }
    suivi.conflits = suivi.conflits.filter(c => c !== conflit);
  });
}

// ---------- Synchronisation ----------

let enCours = Promise.resolve();
let premierEchange = Promise.resolve();
let minuterieCompte = 0;
let dernierComplet = 0;
const projetsChanges = new Set();

// Une seule action à la fois. Renvoie true si elle a réussi.
function travailler(action) {
  const suite = enCours.then(async () => {
    suivi.occupe = true;
    direCompte("Synchronisation…");
    try {
      await action();
      suivi.heure = new Date();
      direCompte("");
      return true;
    } catch (erreur) {
      if (!(erreur instanceof ErreurCompte)) console.error(erreur);
      direCompte(erreur instanceof ErreurCompte ? erreur.message : `La synchronisation n'a pas marché (${erreur.message}).`, true);
      return false;
    } finally {
      suivi.occupe = false;
      rendreCompte();
    }
  });
  enCours = suite;
  return suite;
}

const synchroniser = ({ complet = false } = {}) => {
  clearTimeout(minuterieCompte);
  minuterieCompte = 0;
  return travailler(async () => {
    if (!connecte()) return;
    await echangerProfil();
    const ids = [...projetsChanges];
    projetsChanges.clear();
    try {
      if (complet || !(await envoyerChanges(ids))) {
        await echangerProjets();
        dernierComplet = Date.now();
      }
    } catch (erreur) {
      for (const id of ids) projetsChanges.add(id);
      throw erreur;
    }
  });
};

// Appelée à chaque changement de la progression, ou d'un projet si on donne son exercice.
function signalerChangement(ex) {
  if (!connecte()) return;
  if (ex) projetsChanges.add(ex.id);
  clearTimeout(minuterieCompte);
  minuterieCompte = setTimeout(synchroniser, 4000);
}

// Avant d'ouvrir un projet, laisse arriver la version du compte.
const attendreCompte = () => connecte() ? Promise.race([premierEchange, new Promise(ok => setTimeout(ok, 10000))]) : null;

if (connexionPossible) {
  window.addEventListener("load", () => {
    if (connecte()) premierEchange = synchroniser({ complet: true });
  });
  document.addEventListener("visibilitychange", () => {
    if (!connecte()) return;
    if (document.hidden) {
      if (etatEditeur.ouvert) projetsChanges.add(etatEditeur.ouvert.id);
      if (minuterieCompte || projetsChanges.size) synchroniser();
    } else if (Date.now() - dernierComplet > 600000) synchroniser({ complet: true });
  });
  setInterval(() => {
    if (!document.hidden && etatEditeur.ouvert) signalerChangement(etatEditeur.ouvert);
  }, 120000);
  window.addEventListener("storage", e => {
    if (e.key !== CLE_COMPTE) return;
    compte = lireCompte();
    jeton = { valeur: "", fin: 0 };
    rendreCompte();
  });
}

// ---------- Entrer, sortir ----------

async function entrer(email, motDePasse, nouveau) {
  const recu = await demanderIdentite(nouveau ? "signUp" : "signInWithPassword", { email, password: motDePasse, returnSecureToken: true });
  jeton = { valeur: recu.idToken, fin: Date.now() + (recu.expiresIn - 60) * 1000 };
  const memoire = compte?.uid === recu.localId ? compte : { base: null, projets: {} };
  compte = { ...memoire, uid: recu.localId, email: recu.email, reprise: recu.refreshToken };
  suivi.mode = "entrer";
  garderCompte();
}

async function envoyerFormulaire(formulaire) {
  if (suivi.occupe) return;
  const email = formulaire.elements.email.value.trim();
  const motDePasse = formulaire.elements.motdepasse?.value;
  const { mode } = suivi;
  suivi.occupe = true;
  direCompte("Un instant…");
  try {
    if (mode === "oubli") {
      await demanderIdentite("sendOobCode", { requestType: "PASSWORD_RESET", email }).catch(erreur => {
        if (erreur.code !== "EMAIL_NOT_FOUND") throw erreur;
      });
      suivi.mode = "entrer";
      suivi.occupe = false;
      rendreCompte();
      return direCompte("Si un compte existe avec cette adresse, un e-mail vient de partir. Regarde aussi dans les indésirables.");
    }
    await entrer(email, motDePasse, mode === "creer");
  } catch (erreur) {
    suivi.occupe = false;
    return direCompte(erreur.message, true);
  }
  suivi.occupe = false;
  suivi.conflits = [];
  rendreCompte();
  document.getElementById("compte")?.focus({ preventScroll: true });
  premierEchange = synchroniser({ complet: true });
}

// Tout est envoyé, puis retiré de cet ordinateur. Si l'envoi échoue, rien n'est retiré.
async function sortir() {
  if (etatEditeur.ouvert) return direCompte("Ferme d'abord Godot dans l'onglet Éditeur, avec « Fermer Godot ».", true);
  const { uid } = compte;
  const envoye = await synchroniser({ complet: true });
  if (compte?.uid !== uid) return;
  const complet = envoye && !suivi.conflits.length && !suivi.tropGros.length;
  compte = null;
  jeton = { valeur: "", fin: 0 };
  garderCompte();
  if (complet) {
    for (const id of await projetsIci()) if (projetNomme(id)) await effacerProjet(projetNomme(id));
    profil = profilVide();
    enregistrer();
  }
  Object.assign(suivi, { conflits: [], tropGros: [], heure: null, confirme: "" });
  afficher({ garderPosition: true });
  direCompte(complet ? "Tu es déconnecté. Ton travail est dans ton compte." : "Tu es déconnecté. Tout n'a pas pu être envoyé, donc ton travail reste aussi sur cet ordinateur.");
}

async function supprimerCompte(motDePasse) {
  const { email } = compte;
  const reussi = await travailler(async () => {
    // Le mot de passe est redemandé : on ne supprime pas un compte laissé ouvert par quelqu'un d'autre.
    await entrer(email, motDePasse, false);
    for (const id of Object.keys(await listeDuCompte())) await lireDonnees(`/projets/${id}`, { methode: "DELETE" });
    await lireDonnees("", { methode: "DELETE" });
    await demanderIdentite("delete", { idToken: jeton.valeur });
    compte = null;
    garderCompte();
  });
  if (!reussi) return;
  Object.assign(suivi, { conflits: [], tropGros: [], heure: null, confirme: "" });
  rendreCompte();
  direCompte("Ton compte est supprimé. Ton travail reste sur cet ordinateur.");
}

// ---------- Affichage ----------

function direCompte(message, erreur = false) {
  Object.assign(suivi, { message, erreur });
  const zone = document.getElementById("compte-message");
  if (!zone) return;
  zone.textContent = message || etatSynchro();
  zone.classList.toggle("rate", erreur);
}

const etatSynchro = () => connecte() && suivi.heure ? `Synchronisé à ${suivi.heure.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}.` : "";

function contenuCompte() {
  const message = `<p id="compte-message" role="status"${suivi.erreur ? ' class="rate"' : ""}>${html(suivi.message || etatSynchro())}</p>`;
  const bouton = (action, texte, genre = " discret") => `<button type="button" class="bouton${genre}" data-compte="${action}">${texte}</button>`;
  if (!connecte()) {
    const { mode } = suivi;
    const titres = { entrer: "Se connecter", creer: "Créer un compte", oubli: "Mot de passe oublié" };
    return `<h2>${titres[mode]}</h2>
      <p>${mode === "oubli" ? "Écris ton adresse : tu recevras un lien pour choisir un nouveau mot de passe." : "Facultatif. Un compte garde ta progression et tes projets, pour continuer sur un autre ordinateur."}</p>
      <form id="formulaire-compte"><label for="compte-email">Adresse e-mail</label><input id="compte-email" name="email" type="email" autocomplete="email" required value="${html(compte?.email || "")}">
        ${mode === "oubli" ? "" : `<label for="compte-motdepasse">Mot de passe</label><input id="compte-motdepasse" name="motdepasse" type="password" required autocomplete="${mode === "creer" ? "new-password" : "current-password"}"${mode === "creer" ? ' minlength="8" aria-describedby="aide-motdepasse"' : ""}>
        ${mode === "creer" ? `<small id="aide-motdepasse">Au moins 8 caractères. N'utilise pas celui d'un autre site.</small>` : ""}`}
        <button type="submit" class="bouton">${mode === "oubli" ? "Recevoir le lien" : titres[mode]}</button></form>
      ${message}
      <div class="boutons">${mode === "entrer" ? bouton("creer", "Créer un compte") + bouton("oubli", "Mot de passe oublié") : mode === "creer" ? bouton("entrer", "J'ai déjà un compte") : bouton("entrer", "Retour")}</div>`;
  }
  const date = instant => new Date(instant).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  const nom = id => html(projetNomme(id).titre);
  const { confirme } = suivi;
  return `<h2>Ton compte</h2><p>Connecté avec <b>${html(compte.email)}</b>. Ta progression et tes projets enregistrés te suivent sur tes autres ordinateurs.</p>
    ${message}
    ${suivi.conflits.map(({ id, ici, compte: la }) => `<div class="conflit"><p><b>${nom(id)}</b> a été modifié sur deux ordinateurs. Quelle version garder ? L'autre sera remplacée.</p>
      <div class="boutons"><button type="button" class="bouton discret" data-compte="garder-ici" data-projet="${id}">Celle d'ici (${date(ici)})</button>
      <button type="button" class="bouton discret" data-compte="garder-compte" data-projet="${id}">Celle du compte (${date(la)})</button></div></div>`).join("")}
    ${suivi.tropGros.length ? `<p>Trop gros pour le compte (plus de 1 Mo) : ${suivi.tropGros.map(nom).join(", ")}. Utilise « Télécharger » dans l'éditeur pour ${suivi.tropGros.length > 1 ? "les" : "le"} copier.</p>` : ""}
    ${confirme === "sortir" ? `<p><b>Ton travail sera envoyé dans ton compte, puis retiré de cet ordinateur.</b></p><div class="boutons">${bouton("sortir-oui", "Se déconnecter", "")}${bouton("annuler", "Annuler")}</div>`
      : confirme === "supprimer" ? `<form id="formulaire-suppression"><p><b>Supprimer ton compte et tout ce qu'il contient ? C'est définitif.</b> Ton travail reste sur cet ordinateur.</p>
        <label for="compte-motdepasse">Mot de passe</label><input id="compte-motdepasse" name="motdepasse" type="password" required autocomplete="current-password">
        <div class="boutons"><button type="submit" class="bouton">Supprimer mon compte</button>${bouton("annuler", "Annuler")}</div></form>`
      : `<div class="boutons">${bouton("synchroniser", "Synchroniser maintenant")}${bouton("sortir", "Se déconnecter")}${bouton("supprimer", "Supprimer mon compte")}</div>`}`;
}

// Le lien du menu et le bouton en haut du profil, tant qu'on n'est pas connecté.
const invitationCompte = () => connexionPossible && !connecte() ? `<p><a class="bouton" href="#compte">Créer un compte ou se connecter</a></p>` : "";

function rendreLienCompte() {
  document.getElementById("lien-compte").hidden = !connexionPossible || connecte();
  const invitation = document.getElementById("invitation-compte");
  if (invitation) invitation.innerHTML = invitationCompte();
}

const sectionCompte = () => connexionPossible ? `<section id="compte" class="compte" tabindex="-1">${contenuCompte()}</section>` : "";

function rendreCompte() {
  rendreLienCompte();
  const zone = document.getElementById("compte");
  if (!zone) return;
  // Ne coupe pas quelqu'un qui écrit.
  if (zone.contains(document.activeElement) && document.activeElement.tagName === "INPUT" && document.activeElement.value) return;
  const actif = zone.contains(document.activeElement) && document.activeElement !== zone;
  zone.innerHTML = contenuCompte();
  if (actif) zone.focus({ preventScroll: true });
}

document.getElementById("contenu").addEventListener("submit", e => {
  e.preventDefault();
  if (e.target.id === "formulaire-compte") {
    document.activeElement.blur();
    envoyerFormulaire(e.target);
  } else if (e.target.id === "formulaire-suppression" && !suivi.occupe) {
    document.activeElement.blur();
    supprimerCompte(e.target.elements.motdepasse.value);
  }
});

document.getElementById("contenu").addEventListener("click", e => {
  const bouton = e.target.closest("[data-compte]");
  if (!bouton) return;
  const action = bouton.dataset.compte;
  if (["entrer", "creer", "oubli"].includes(action)) {
    const email = document.getElementById("compte-email").value;
    Object.assign(suivi, { mode: action, message: "", erreur: false });
    document.getElementById("compte").innerHTML = contenuCompte();
    const champ = document.getElementById("compte-email");
    champ.value = email;
    champ.focus({ preventScroll: true });
  } else if (["sortir", "supprimer", "annuler"].includes(action)) {
    suivi.confirme = action === "annuler" ? "" : action;
    document.getElementById("compte").innerHTML = contenuCompte();
    document.querySelector("#compte input, #compte [data-compte=sortir-oui], #compte [data-compte=synchroniser]").focus({ preventScroll: true });
  } else if (action === "sortir-oui") sortir();
  else if (action === "synchroniser") {
    if (etatEditeur.ouvert) projetsChanges.add(etatEditeur.ouvert.id);
    synchroniser({ complet: true });
  } else choisirVersion(bouton.dataset.projet, action === "garder-ici" ? "ici" : "compte");
});
