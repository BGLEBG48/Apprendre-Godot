"use strict";

// Fabrique un vrai projet Godot à partir d'un exercice : scènes, scripts de départ et réglages.
// Le même projet s'ouvre dans l'éditeur du site ou dans Godot sur un ordinateur.

const ICONE = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="#478cbf"/><rect x="12" y="18" width="40" height="22" rx="11" fill="#fff"/><circle cx="25" cy="29" r="4.5" fill="#182a38"/><circle cx="41" cy="29" r="4.5" fill="#182a38"/><path d="M27 48q5 4 10 0" fill="none" stroke="#182a38" stroke-width="3" stroke-linecap="round"/></svg>`;

// Touche de chaque action, sous forme de code de touche Godot. « clic » est le bouton gauche de la souris.
const TOUCHES = {
  courir: 4194325, plonger: 4194325, ruee: 88, interagir: 69, attaquer: 70, tirer: "clic",
  creuser: 67, poser: 86, inventaire: 73, verrouiller: 82
};

const enSerpent = nom => nom.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();

// ---------- Lecture de l'arbre ----------

// « Nom : Type, script.gd, groupe x », deux espaces par niveau, une ligne vide entre deux scènes.
function lireArbre(arbre) {
  return arbre.split("\n\n").map(bloc => {
    const chemin = [];
    const noeuds = bloc.split("\n").map(ligne => {
      const niveau = ligne.search(/\S/) / 2;
      const [debut, ...options] = ligne.trim().split(", ");
      const [nom, type] = debut.split(" : ");
      chemin.length = niveau;
      const parents = [...chemin];
      chemin.push(nom);
      return {
        nom, type, niveau, parents,
        script: options.find(option => option.endsWith(".gd")),
        groupe: (options.find(option => option.startsWith("groupe ")) || "").slice(7)
      };
    });
    return { fichier: `${enSerpent(noeuds[0].nom)}.tscn`, noeuds };
  });
}

// Un exercice sans arbre reçoit une petite scène autour du type de nœud qu'étend sa solution.
function arbreDe(ex) {
  if (ex.arbre) return ex.arbre;
  if (!ex.solution) return "Scene : Node2D";
  const type = ex.solution.match(/^extends (\w+)/m)[1];
  const script = `${enSerpent(ex.id.replaceAll("-", "_"))}.gd`;
  if (type === "Node2D" || type === "Control") return `Scene : ${type}, ${script}`;
  const objet = { CharacterBody2D: "Heros", AnimatableBody2D: "Plateforme", Area2D: "Zone", Label: "Texte" }[type] || "Objet";
  const enfants = /Body2D|Area2D/.test(type) ? "\n    Sprite2D : Sprite2D\n    CollisionShape2D : CollisionShape2D" : "";
  const sol = type === "CharacterBody2D" ? "\n  Sol : StaticBody2D\n    Image : ColorRect\n    CollisionShape2D : CollisionShape2D" : "";
  return `Scene : Node2D${sol}\n  ${objet} : ${type}, ${script}${enfants}`;
}

// Certaines scènes ne se testent pas seules : il leur faut un sol, une caméra ou une lumière.
function sceneEssai([scene, ...autres]) {
  const { type, nom } = scene.noeuds[0];
  const types = scene.noeuds.map(noeud => noeud.type);
  const instances = types.some(t => t.endsWith(".tscn")) || autres.some(s => s.noeuds.some(n => n.type === "Camera3D"));
  const en3D = types.some(t => t.endsWith("3D"));
  const corps = /^(Character|Rigid|Vehicle|Animatable)Body|^Area/.test(type);
  const sansCamera = en3D && !types.includes("Camera3D") && !instances;
  if (!corps && !sansCamera) return null;
  const d = en3D ? "3D" : "2D";
  const lignes = [`Essai : Node${d}`];
  if (corps) lignes.push(`  Sol : StaticBody${d}`, `    Image : ${en3D ? "MeshInstance3D" : "ColorRect"}`, `    CollisionShape${d} : CollisionShape${d}`);
  lignes.push(`  ${nom} : ${scene.fichier}`);
  if (sansCamera) lignes.push("  Camera3D : Camera3D");
  if (en3D && !types.includes("DirectionalLight3D")) lignes.push("  Lumiere : DirectionalLight3D");
  return lireArbre(lignes.join("\n"))[0];
}

// ---------- Écriture d'une scène ----------

const v2 = (x, y) => `Vector2(${x}, ${y})`;
const v3 = (x, y, z) => `Vector3(${x}, ${y}, ${z})`;

// Dimensions des objets en 3D, selon le nom ou le type du nœud qui les porte.
function boite3D(parent) {
  const parNom = { Sol: [60, 1, 60], Mur: [4, 3, 0.5], Plaque: [1.5, 0.2, 1.5], Porte: [2, 3, 0.3], Battant: [1, 2, 0.1], Arrivee: [3, 3, 3], Buggy: [1.6, 0.7, 3], Plateforme: [3, 0.4, 3] };
  return parNom[parent.nom] || [1, 1, 1];
}

const estPersonnage3D = parent => parent.type === "CharacterBody3D" || ["Modele", "Garde", "Habitant"].includes(parent.nom);

// Ressource à créer pour un nœud : [propriété, type, contenu].
function ressourceDe(noeud, parent) {
  const boite = parent ? boite3D(parent) : [1, 1, 1];
  const grande = parent && ["Alerte", "Zone"].includes(parent.nom);
  switch (noeud.type) {
    case "CollisionShape2D": {
      const taille = parent.nom === "Sol" ? v2(4000, 64) : grande ? v2(320, 320) : v2(64, 64);
      return ["shape", "RectangleShape2D", `size = ${taille}`];
    }
    case "CollisionShape3D":
      if (parent.nom === "Terrain") return null;
      if (estPersonnage3D(parent)) return ["shape", "CapsuleShape3D", "radius = 0.4\nheight = 1.8"];
      if (parent.type === "Area3D" && boite.join() === "1,1,1") return ["shape", "SphereShape3D", "radius = 1.0"];
      return ["shape", "BoxShape3D", `size = ${v3(...boite)}`];
    case "MeshInstance3D":
      if (parent && estPersonnage3D(parent)) return ["mesh", "CapsuleMesh", "radius = 0.4\nheight = 1.8"];
      if (["Soleil", "Terre", "Lune"].includes(noeud.nom)) {
        const rayon = { Soleil: 1.5, Terre: 0.5, Lune: 0.2 }[noeud.nom];
        return ["mesh", "SphereMesh", `radius = ${rayon}\nheight = ${rayon * 2}`];
      }
      if (noeud.nom === "Repere") return ["mesh", "CylinderMesh", "top_radius = 0.4\nbottom_radius = 0.4\nheight = 0.02"];
      if (noeud.nom === "Lame") return ["mesh", "BoxMesh", `size = ${v3(0.08, 0.08, 1.2)}`];
      return ["mesh", "BoxMesh", `size = ${v3(...boite)}`];
    case "AnimatedSprite2D": {
      const animation = nom => `{"frames": [{"duration": 1.0, "texture": ExtResource("icone")}], "loop": true, "name": &"${nom}", "speed": 5.0}`;
      return ["sprite_frames", "SpriteFrames", `animations = [${["repos", "course", "saut", "chute"].map(animation).join(", ")}]`];
    }
    case "CPUParticles3D": return ["mesh", "SphereMesh", "radius = 0.05\nheight = 0.1"];
    case "NavigationRegion3D": return ["navigation_mesh", "NavigationMesh", "geometry_parsed_geometry_type = 1"];
    case "WorldEnvironment": return ["environment", "Environment", "background_mode = 1\nbackground_color = Color(0.55, 0.78, 0.92, 1)\nambient_light_source = 2\nambient_light_color = Color(0.7, 0.78, 0.86, 1)"];
    default: return null;
  }
}

function reglagesDe(noeud, parent, place) {
  const { nom, type, niveau } = noeud;
  const lignes = [];
  if (type === "Sprite2D") lignes.push('texture = ExtResource("icone")');
  if (type === "ColorRect") {
    if (parent?.nom === "Sol") lignes.push("offset_left = -2000.0", "offset_top = -32.0", "offset_right = 2000.0", "offset_bottom = 32.0", "color = Color(0.31, 0.66, 0.42, 1)");
    else if (nom === "Ciel") lignes.push("offset_right = 1152.0", "offset_bottom = 648.0", "color = Color(0.55, 0.8, 0.94, 1)");
    else if (nom === "Sol") lignes.push("offset_top = 540.0", "offset_right = 1152.0", "offset_bottom = 648.0", "color = Color(0.31, 0.66, 0.42, 1)");
    else lignes.push("offset_left = -32.0", "offset_top = -32.0", "offset_right = 32.0", "offset_bottom = 32.0");
  }
  if (["Label", "Button", "CheckBox", "RichTextLabel", "ProgressBar", "HSlider", "LineEdit"].includes(type) && place.interface !== null) {
    lignes.push(`offset_left = 24.0`, `offset_top = ${24 + place.interface * 44}.0`, `offset_right = 264.0`, `offset_bottom = ${60 + place.interface * 44}.0`);
    if (/Label|Button|CheckBox/.test(type)) lignes.push(`text = "${nom}"`);
  }
  if (type === "Control" && niveau === 0) lignes.push("layout_mode = 3", "anchors_preset = 15", "anchor_right = 1.0", "anchor_bottom = 1.0");
  if (type === "SubViewportContainer") lignes.push("offset_right = 400.0", "offset_bottom = 400.0", "stretch = true");
  if (type === "SpringArm3D") lignes.push("spring_length = 4.0", `rotation = ${v3(-0.35, 0, 0)}`);
  if (type === "DirectionalLight3D") lignes.push(`rotation = ${v3(-0.9, 0.6, 0)}`, "shadow_enabled = true");
  if (type === "VehicleWheel3D") {
    lignes.push(`position = ${v3(nom.endsWith("Gauche") ? -0.8 : 0.8, -0.3, nom.startsWith("Avant") ? -1.1 : 1.1)}`, "wheel_radius = 0.35", "wheel_rest_length = 0.2", "suspension_stiffness = 40.0");
    lignes.push(nom.startsWith("Avant") ? "use_as_steering = true" : "use_as_traction = true");
  }
  if (nom === "Tete" || nom === "Pivot") lignes.push(`position = ${v3(0, 0.7, 0)}`);
  if (nom === "Lame") lignes.push(`position = ${v3(0, 0, -0.9)}`);
  if (nom === "Sortie") lignes.push(`position = ${v3(-1.8, 0.8, 0)}`);
  if (type === "Camera3D" && parent && parent.nom === "Buggy") lignes.push(`position = ${v3(0, 2.5, 5)}`, `rotation = ${v3(-0.3, 0, 0)}`);
  if (type === "Camera3D" && niveau === 1 && parent.type === "Node3D" && !["Tete", "Pivot"].includes(parent.nom)) lignes.push(`position = ${v3(0, 3, 9)}`, `rotation = ${v3(-0.25, 0, 0)}`);
  if (place.position) lignes.push(`position = ${place.position}`);
  return lignes;
}

// Répartit les objets placés directement dans une scène, pour qu'ils ne se chevauchent pas.
function placer(scene, scenes) {
  const racine = scene.noeuds[0];
  const enfants = scene.noeuds.filter(noeud => noeud.niveau === 1);
  const vraiType = noeud => {
    const autre = scenes.find(s => s.fichier === noeud.type);
    return autre ? autre.noeuds[0].type : noeud.type;
  };
  const mobile = noeud => /Body|^Area|^Sprite2D|^AnimatedSprite2D|^Node[23]D|^MeshInstance3D/.test(vraiType(noeud)) || noeud.type.endsWith(".tscn");
  const avecSol = scene.noeuds.some(noeud => noeud.nom === "Sol");
  const places = new Map();
  let rang = 0;
  if (["Node2D", "Node3D", "Node"].includes(racine.type)) {
    for (const noeud of enfants) {
      const type = vraiType(noeud);
      if (noeud.nom === "Sol" && type === "StaticBody2D") places.set(noeud, v2(576, 360));
      else if (noeud.nom === "Sol" && type === "StaticBody3D") places.set(noeud, v3(0, -0.5, 0));
      else if (["Pivot", "PivotCamera", "Region", "Eau", "Terrain", "Foret", "Ile", "Ciel"].includes(noeud.nom) || !mobile(noeud)) continue;
      else if (/Layer$|Control$/.test(type)) continue;
      else if (type.endsWith("2D")) places.set(noeud, v2(200 + (rang++ % 6) * 160, avecSol ? 260 : 200));
      else if (type.endsWith("3D")) {
        const x = rang === 0 ? 0 : Math.ceil(rang / 2) * (rang % 2 ? 3 : -3);
        places.set(noeud, v3(x, type === "CharacterBody3D" ? 1 : 0.5, 0));
        rang++;
      }
    }
  }
  return places;
}

function ecrireScene(scene, scenes) {
  const externes = [];
  const internes = [];
  const noeuds = [];
  const places = placer(scene, scenes);
  const rangs = {};
  if (scene.noeuds.some(noeud => /^(Animated)?Sprite2D$/.test(noeud.type))) externes.push('[ext_resource type="Texture2D" path="res://icon.svg" id="icone"]');

  scene.noeuds.forEach((noeud, i) => {
    const parent = noeud.niveau ? scene.noeuds.slice(0, i).findLast(autre => autre.niveau === noeud.niveau - 1) : null;
    const cheminParent = noeud.parents.slice(1).join("/") || ".";
    const instance = noeud.type.endsWith(".tscn");
    let ligne = `[node name="${noeud.nom}"${instance ? "" : ` type="${noeud.type}"`}`;
    if (parent) ligne += ` parent="${cheminParent}"`;
    if (noeud.groupe) ligne += ` groups=["${noeud.groupe}"]`;
    if (instance) {
      externes.push(`[ext_resource type="PackedScene" path="res://${noeud.type}" id="scene${i}"]`);
      ligne += ` instance=ExtResource("scene${i}")`;
    }
    const lignes = [`${ligne}]`];
    // Dans un conteneur, c'est le conteneur qui place ses enfants.
    const libre = parent && !/Container$/.test(parent.type);
    const place = { position: places.get(noeud), interface: libre ? (rangs[cheminParent] = (rangs[cheminParent] ?? -1) + 1) : null };
    lignes.push(...reglagesDe(noeud, parent, place));
    const ressource = ressourceDe(noeud, parent);
    if (ressource) {
      const [propriete, type, contenu] = ressource;
      internes.push(`[sub_resource type="${type}" id="r${i}"]\n${contenu}\n`);
      lignes.push(`${propriete} = SubResource("r${i}")`);
    }
    if (noeud.script) {
      externes.push(`[ext_resource type="Script" path="res://${noeud.script}" id="script${i}"]`);
      lignes.push(`script = ExtResource("script${i}")`);
    }
    noeuds.push(lignes.join("\n"));
  });
  return `[gd_scene format=3]\n\n${externes.join("\n")}\n\n${internes.join("\n")}\n${noeuds.join("\n\n")}\n`;
}

// ---------- Projet complet ----------

function ecrireReglages(ex, principale, globaux, actions) {
  const evenement = action => {
    const touche = TOUCHES[action];
    if (touche === "clic") return 'Object(InputEventMouseButton,"device":-1,"button_index":1,"pressed":true)';
    return `Object(InputEventKey,"device":-1,"physical_keycode":${touche})`;
  };
  const parties = [`config_version=5

[application]

config/name="${ex.titre.replaceAll('"', "'")}"
run/main_scene="res://${principale}"
config/features=PackedStringArray("4.8", "GL Compatibility")
config/icon="res://icon.svg"`];
  const noms = Object.entries(globaux);
  if (noms.length) parties.push(`[autoload]\n\n${noms.map(([nom, fichier]) => `${nom}="*res://${fichier}"`).join("\n")}`);
  if (actions.length) parties.push(`[input]\n\n${actions.map(action => `${action}={\n"deadzone": 0.2,\n"events": [${evenement(action)}]\n}`).join("\n")}`);
  parties.push('[rendering]\n\nrenderer/rendering_method="gl_compatibility"\nrenderer/rendering_method.mobile="gl_compatibility"');
  return `${parties.join("\n\n")}\n`;
}

// Les premières lignes d'un script : son nom de classe et son type, sans la réponse.
const ENTETE = /^(class_name|extends) /;
const entete = code => `${code.split("\n").filter(ligne => ENTETE.test(ligne)).join("\n")}\n`;

function scriptsDe(ex) {
  if (ex.fichiers) return Object.fromEntries(ex.fichiers);
  if (!ex.solution) return {};
  return { [arbreDe(ex).match(/\w+\.gd/)[0]]: ex.solution };
}

// Renvoie { fichiers: { nom: texte }, scene } : la scène est celle à ouvrir en premier.
function projetDe(ex, { solution = false } = {}) {
  const parcours = ex.module ? parcoursDe(ex.module) : "2d";
  // Un projet qui prolonge le précédent reprend ses fichiers, qui reprennent ceux d'avant, etc.
  const projets = exercicesDe(parcours).filter(autre => autre.projet);
  const etapes = [ex];
  while (reprendAvant(etapes[0])) etapes.unshift(projets[projets.findIndex(projet => projet.id === etapes[0].id) - 1]);

  const scripts = {};
  const scenes = new Map();
  let globaux = {};
  for (const etape of etapes) {
    const derniere = etape.id === ex.id;
    for (const scene of lireArbre(arbreDe(etape))) scenes.set(scene.fichier, scene);
    for (const [nom, code] of Object.entries(scriptsDe(etape))) {
      if (!derniere || solution) scripts[nom] = `${code}\n`;
      else if (scripts[nom]) scripts[nom] = entete(code) + scripts[nom].split("\n").filter(ligne => !ENTETE.test(ligne)).join("\n");
      else scripts[nom] = etape.depart ? `${etape.depart}\n` : nom.endsWith(".gd") ? entete(code) : `${code.split("\n")[0]}\n`;
    }
    globaux = { ...globaux, ...etape.globaux };
  }

  // Toute action utilisée par un script, même hérité, a besoin d'une touche.
  const code = etapes.flatMap(etape => Object.values(scriptsDe(etape))).join("\n");
  const actions = Object.keys(TOUCHES).filter(action => code.includes(`"${action}"`));

  const siennes = lireArbre(arbreDe(ex));
  const essai = sceneEssai(siennes);
  if (essai) scenes.set(essai.fichier, essai);
  const liste = [...scenes.values()];
  const principale = essai ? essai.fichier : siennes[0].fichier;

  const fichiers = {
    "project.godot": ecrireReglages(ex, principale, globaux, actions),
    "icon.svg": ICONE,
    // Au premier lancement, l'éditeur montre la vue 2D (0) ou 3D (1).
    ".godot/editor/editor_layout.cfg": `[docks]\n\ndock_12="2D,3D,Script,Game"\ndock_12_selected_tab_idx=${parcours === "3d" ? 1 : 0}\n`
  };
  for (const scene of liste) fichiers[scene.fichier] = ecrireScene(scene, liste);
  return { fichiers: { ...fichiers, ...scripts }, scene: principale };
}

// ---------- Archive .zip, sans compression ----------

const TABLE_CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});

function crc32(octets) {
  let crc = 0xffffffff;
  for (const octet of octets) crc = TABLE_CRC[(crc ^ octet) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

// fichiers : { chemin: texte ou Uint8Array }
function archiver(fichiers) {
  const texte = new TextEncoder();
  const morceaux = [];
  const index = [];
  let position = 0;
  for (const [chemin, contenuFichier] of Object.entries(fichiers)) {
    const nom = texte.encode(chemin);
    const donnees = typeof contenuFichier === "string" ? texte.encode(contenuFichier) : contenuFichier;
    // Champs communs aux deux en-têtes : version, noms en UTF-8, sans compression, date au 1er janvier 2026.
    const commun = [20, 0x0800, 0, 0, 0x5c21];
    const tailles = [crc32(donnees), donnees.length, donnees.length];
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    commun.forEach((valeur, i) => local.setUint16(4 + i * 2, valeur, true));
    tailles.forEach((valeur, i) => local.setUint32(14 + i * 4, valeur, true));
    local.setUint16(26, nom.length, true);
    const central = new DataView(new ArrayBuffer(46));
    central.setUint32(0, 0x02014b50, true);
    central.setUint16(4, 20, true);
    commun.forEach((valeur, i) => central.setUint16(6 + i * 2, valeur, true));
    tailles.forEach((valeur, i) => central.setUint32(16 + i * 4, valeur, true));
    central.setUint16(28, nom.length, true);
    central.setUint32(42, position, true);
    morceaux.push(local, nom, donnees);
    index.push(central, nom);
    position += 30 + nom.length + donnees.length;
  }
  const tailleIndex = index.reduce((somme, morceau) => somme + morceau.byteLength, 0);
  const fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true);
  fin.setUint16(8, index.length / 2, true);
  fin.setUint16(10, index.length / 2, true);
  fin.setUint32(12, tailleIndex, true);
  fin.setUint32(16, position, true);
  return new Blob([...morceaux, ...index, fin], { type: "application/zip" });
}
