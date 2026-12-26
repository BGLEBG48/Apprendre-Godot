"use strict";

// Traduit les messages d'erreur de Godot : un titre, puis un conseil pour corriger.
// Dans les textes, ce qui est entre `accents graves` s'affiche comme du code.

const MOTS_GODOT = ("print str int float bool len range abs min max clamp clampf lerp lerpf randi randf randi_range randf_range move_toward sign round floor ceil sqrt sin cos " +
  "load preload get_node get_tree get_parent get_children add_child remove_child queue_free free add_to_group is_in_group find_child instantiate duplicate has_method call_deferred set_process " +
  "position global_position rotation rotation_degrees scale visible modulate name text texture velocity move_and_slide is_on_floor is_on_wall get_slide_collision_count show hide start stop play emit connect " +
  "look_at to_global to_local basis global_transform transform body_entered body_exited area_entered area_exited pressed timeout wait_time one_shot animation " +
  "Input is_action_pressed is_action_just_pressed is_action_just_released get_axis get_vector event is_action_pressed delta self true false null extends class_name " +
  "Vector2 Vector3 Vector2i Vector3i Color Node Node2D Node3D Sprite2D Area2D Area3D CharacterBody2D CharacterBody3D RigidBody2D RigidBody3D StaticBody2D StaticBody3D Label Timer Button Control Camera2D Camera3D " +
  "Array Dictionary String PackedScene Resource Tween Engine Time FileAccess JSON append erase size has keys values push_back pop_back pick_random shuffle filter map is_empty clear insert " +
  "create_tween tween_property create_timer change_scene_to_file reload_current_scene get_nodes_in_group get_first_node_in_group quit paused normalized length distance_to direction_to angle limit_length bounce dot cross " +
  "RED GREEN BLUE YELLOW WHITE BLACK ORANGE PURPLE GRAY CYAN MAGENTA PINK GOLD ZERO ONE UP DOWN LEFT RIGHT FORWARD BACK").split(" ");

const TYPES_SIMPLES = {
  bool: "vrai ou faux (`bool`)", int: "un nombre entier (`int`)", float: "un nombre à virgule (`float`)", String: "un texte (`String`)",
  Nil: "vide (`null`)", null: "vide (`null`)", "null instance": "vide (`null`)", Array: "une liste (`Array`)", Dictionary: "un dictionnaire (`Dictionary`)"
};
const typeSimple = nom => TYPES_SIMPLES[nom] || `\`${nom.replace(/^\w+ \((.+)\)$/, "$1")}\``;

// Nombre de lettres à changer pour passer d'un mot à l'autre, une inversion comptant pour une.
function ecartMots(a, b) {
  const t = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) t[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      t[i][j] = Math.min(t[i - 1][j] + 1, t[i][j - 1] + 1, t[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) t[i][j] = Math.min(t[i][j], t[i - 2][j - 2] + 1);
    }
  }
  return t[a.length][b.length];
}

function motProche(mot, candidats) {
  // Deux lettres d'écart ne passent que pour un mot assez long, qui commence pareil.
  const permis = candidat => mot.length > 4 && candidat[0].toLowerCase() === mot[0].toLowerCase() && Math.abs(candidat.length - mot.length) < 2 ? 2 : 1;
  let mieux = null;
  let score = 3;
  for (const candidat of new Set(candidats)) {
    if (candidat === mot || candidat.length < 2) continue;
    const ecart = candidat.toLowerCase() === mot.toLowerCase() ? 0.5 : ecartMots(mot, candidat);
    if (ecart <= permis(candidat) && ecart < score) [mieux, score] = [candidat, ecart];
  }
  return mieux;
}

const VIDE = "Cette variable est vide (`null`) à ce moment-là";
const CHEMINS = "Vérifie le chemin après `$` : il doit suivre les noms du panneau Scène, majuscules comprises. Une variable qui lit un nœud doit commencer par `@onready`.";
const MELANGE = "Un texte et un nombre ne se mélangent pas. Pour coller un nombre dans un texte, écris `str(nombre)`.";

// Chaque règle : le message de Godot, puis ce qu'on en dit. m : les morceaux du message. c : { ligne, proche(mot) }.
const REGLES_ERREURS = [
  // Écriture du code
  [/^Identifier "(.+)" not declared/, (m, c) => {
    const autre = { True: "true", False: "false", Null: "null", None: "null", then: ":", this: "self" }[m[1]] || c.proche(m[1]);
    return [`Godot ne connaît pas \`${m[1]}\``, autre ? `Voulais-tu écrire \`${autre}\` ? Les majuscules comptent.` : `Ce nom n'existe pas ici. Crée-le avec \`var ${m[1]}\` avant de t'en servir, ou vérifie l'orthographe. Si c'est un texte, mets-le entre guillemets.`];
  }],
  [/^(?:Static function|Function) "(.+?)\(\)" not found in base (.+?)\.?$/, (m, c) => {
    const autre = c.proche(m[1]);
    return [`La fonction \`${m[1]}()\` n'existe pas`, autre ? `Voulais-tu écrire \`${autre}()\` ?` : `Vérifie son nom, ou crée-la avec \`func ${m[1]}():\`.`];
  }],
  [/^Cannot find member "(.+)" in base "(.+)"/, (m, c) => {
    const autre = c.proche(m[1]);
    return [`\`${m[1]}\` n'existe pas dans \`${m[2]}\``, autre ? `Voulais-tu écrire \`${autre}\` ?` : m[2] === "Vector2" && m[1] === "z" ? "Un `Vector2` n'a que `x` et `y`." : "Vérifie l'orthographe, et que tu t'adresses au bon objet."];
  }],
  [/^Could not find type "(.+)"/, (m, c) => {
    const autre = c.proche(m[1]);
    return [`Le type \`${m[1]}\` n'existe pas`, `${autre ? `Voulais-tu écrire \`${autre}\` ? ` : ""}Pour créer ton propre type, ajoute \`class_name ${m[1]}\` en haut de son script, puis enregistre-le.`];
  }],
  [/^Expected ":" (?:after|or "when" after) "(\w+)"/, m => ["Il manque les deux-points", `Une ligne qui commence par \`${m[1]}\` se termine par \`:\`.`]],
  [/^Unexpected "Indent" in class body|^Expected "?:"? after function/, () => ["Il manque sans doute les deux-points", "La ligne `func` juste au-dessus doit se terminer par `:`. Si elle est juste, cette ligne est décalée pour rien."]],
  [/^Expected indented block after (.+?)\.?$/, m => ["Il manque un décalage", `${/function/.test(m[1]) ? "Le contenu d'une fonction" : "Ce qui dépend de la ligne au-dessus"} doit être décalé d'une tabulation (touche Tab). S'il n'y a encore rien à faire, écris \`pass\`.`]],
  [/found "Indent" instead/, () => ["Cette ligne est trop décalée", "Aligne-la avec celle du dessus : enlève une tabulation."]],
  [/^Unindent doesn't match/, () => ["Le décalage ne correspond à rien", "Aligne cette ligne avec le bloc dont elle fait partie, avec la touche Tab."]],
  [/^(?:Used|Mixed use of) .*(?:space|tab)/, () => ["Des espaces et des tabulations sont mélangés", "Efface le début de la ligne, puis décale-la avec la touche Tab, comme les autres lignes."]],
  [/^Unterminated string/, () => ["Un texte n'est pas fermé", "Il manque un guillemet `\"` à la fin du texte."]],
  [/^Expected closing "(.)"|^Expected .*closing "(.)"/, m => [`Il manque \`${m[1] || m[2]}\``, "Chaque parenthèse, crochet ou accolade ouvert doit être refermé. Regarde aussi la ligne du dessus."]],
  [/^Closing "(.)"/, m => [`Il y a un \`${m[1]}\` en trop`, "Il ne ferme rien, ou il ne va pas avec celui qui a été ouvert."]],
  [/^Assignment is not allowed/, () => ["Un seul `=` au lieu de deux", "`=` range une valeur. Pour comparer, écris `==`."]],
  [/^Expected statement, found "(else|elif)"/, m => [`Ce \`${m[1]}\` n'a pas de \`if\``, `\`${m[1]}\` doit être aligné avec le \`if\` auquel il répond, juste après son contenu.`]],
  [/^Expected statement, found "(.+)"/, m => [`\`${m[1]}\` n'est pas à sa place`, "Une ligne ne peut pas commencer par ça dans une fonction. Vérifie la ligne et celle du dessus."]],
  [/^Expected expression after "(.+)" operator/, (m, c) => /\+\+|--/.test(c.ligne)
    ? ["`++` n'existe pas dans Godot", "Pour ajouter 1, écris `vie += 1`. Pour enlever 1, écris `vie -= 1`."]
    : [`Il manque quelque chose après \`${m[1]}\``, "Écris la valeur qui suit le signe, ou enlève le signe."]],
  [/^Expected (?:expression|initializer) for variable|^Expected expression/, () => ["La valeur manque", "Écris une valeur après le signe `=`, ou enlève ce signe."]],
  [/^Expected end of statement .*found "(.+)"/, (m, c) => /^\s*print\s+/.test(c.ligne)
    ? ["Il manque des parenthèses", "Écris `print(\"...\")`."]
    : /\d,\d/.test(c.ligne) ? ["Une virgule à la place d'un point", "Un nombre à virgule s'écrit avec un point : `1.5`."]
      : ["Godot attendait la fin de la ligne", `Il reste \`${m[1]}\` en trop. Il manque peut-être un signe, une parenthèse ou un retour à la ligne avant.`]],
  [/^Unexpected (?:identifier )?"(.+)" in class body/, (m, c) => {
    const autre = motProche(m[1], ["func", "var", "const", "signal", "enum", "extends", "class_name", "static"]);
    if (/^(extends|class_name)$/.test(m[1])) return [`\`${m[1]}\` doit être tout en haut`, "Place cette ligne au début du script, une seule fois."];
    return autre ? [`\`${m[1]}\` ne veut rien dire ici`, `Voulais-tu écrire \`${autre}\` ?`] : ["Cette ligne est hors d'une fonction", "Décale-la d'une tabulation pour qu'elle fasse partie de la fonction du dessus."];
  }],
  [/^Standalone lambdas/, () => ["Une fonction est écrite dans une autre", "Enlève le décalage devant `func` : chaque fonction commence tout à gauche."]],
  [/^Expected opening "\(" after function name|^Expected function name/, () => ["La ligne `func` est incomplète", "Écris le nom, puis des parenthèses, puis deux-points : `func sauter():`."]],
  [/^Expected (?:variable|loop variable|parameter|constant|signal) name/, () => ["Il manque un nom valable", "Un nom commence par une lettre et ne contient ni espace, ni tiret."]],
  [/^Invalid character "(.+)"/, m => [`Le caractère \`${m[1]}\` n'est pas accepté`, /[“”«»‘’]/.test(m[1]) ? "Utilise des guillemets droits : `\"texte\"`." : "Efface-le. Il vient souvent d'un copier-coller."]],
  [/^There is already an? \w+ named "(.+)" declared/, m => [`\`${m[1]}\` est créé deux fois`, "Garde un seul `var`. Pour changer la valeur ensuite, écris le nom sans `var`."]],
  [/^(?:Function|Variable|Constant|Signal|Class) "(.+)" has the same name as/, m => [`\`${m[1]}\` existe déjà dans ce script`, "Garde un seul des deux, ou change un des noms."]],
  [/^Cannot assign a new value to a constant/, () => ["Une constante ne change jamais", "Remplace `const` par `var` si cette valeur doit bouger."]],
  [/^Cannot use "(break|continue)" outside/, m => [`\`${m[1]}\` ne marche que dans une boucle`, "Vérifie son décalage : il doit être à l'intérieur du `for` ou du `while`."]],
  [/^"yield" was removed/, () => ["`yield` est l'ancienne écriture", "Écris `await get_tree().create_timer(1.0).timeout`."]],
  [/^The function signature doesn't match the parent.*"(.+)"/, m => ["Cette fonction de Godot n'est pas écrite comme prévu", `Sa forme attendue est \`${m[1]}\`. Par exemple : \`func _process(delta: float) -> void:\`.`]],
  // Types et paramètres
  [/^Too (many|few) arguments for "(.+?)" call\. Expected at (?:most|least) (\d+) but received (\d+)/, m =>
    [`\`${m[2]}\` reçoit ${m[1] === "many" ? "trop de" : "trop peu de"} valeurs`, `Elle en attend ${m[3]} et en reçoit ${m[4]}. Regarde ce qu'il y a entre les parenthèses.`]],
  [/^Invalid call to function '(.+?)'.*Expected (\d+) argument/, m => [`\`${m[1]}()\` ne reçoit pas le bon nombre de valeurs`, `Elle en attend ${m[2]}. Compare avec la ligne \`func ${m[1]}(...)\`.`]],
  [/^Invalid operands|^Invalid operands to operator/, m => /String/.test(m.input) ? ["Ce calcul mélange un texte et un nombre", MELANGE] : /Nil/.test(m.input) ? ["Ce calcul utilise une valeur vide", "Une des deux variables n'a pas encore de valeur. Donne-lui-en une au départ."] : ["Ce calcul mélange deux choses différentes", "Vérifie que les deux côtés du signe sont du même genre."]],
  [/^(?:Cannot assign|Trying to assign|Cannot pass|Cannot return|Cannot have|Cannot include|Trying to return).*?type "?'?([\w ]+?)"?'? (?:as|to|because|in|cannot|from).*?(?:"([\w\[\]]+)"|type '(\w+)'|type (\w+))/, m => {
    const voulu = m[2] || m[3] || m[4];
    return ["La valeur n'est pas du bon type", `Godot attend ${typeSimple(voulu)}, mais reçoit ${typeSimple(m[1])}. Change la valeur, ou le type écrit après les deux-points.`];
  }],
  [/^Value of type "(.+?)" cannot be assigned to a variable of type "(.+?)"/, m => ["La valeur n'est pas du bon type", `Godot attend ${typeSimple(m[2])}, mais reçoit ${typeSimple(m[1])}. Change la valeur, ou le type écrit après les deux-points.`]],
  [/^Cannot infer the type of "(.+?)"/, m => [`Godot ne devine pas le type de \`${m[1]}\``, `Écris \`var ${m[1]} = ...\` avec \`=\` à la place de \`:=\`.`]],
  [/^A void function cannot return/, () => ["Cette fonction ne doit rien renvoyer", "Enlève la valeur après `return`, ou remplace `-> void` par le type renvoyé, comme `-> int`."]],
  [/^Not all code paths return/, () => ["Il manque un `return`", "Cette fonction promet une valeur (après `->`). Elle doit en renvoyer une dans tous les cas."]],
  [/^No constructor of "(.+)" matches/, m => [`\`${m[1]}\` ne reçoit pas les bonnes valeurs`, m[1].startsWith("Vector2") ? "Donne deux nombres : `Vector2(100, 50)`." : m[1].startsWith("Vector3") ? "Donne trois nombres : `Vector3(1, 0, 2)`." : "Vérifie ce qu'il y a entre les parenthèses."]],
  [/^Cannot call non-static function "(.+?)\(\)" on the class "(.+)" directly/, m => [`\`${m[2]}\` est un type, pas un objet de ta scène`, `Appelle \`${m[1]}()\` sur un nœud, par exemple \`$MonNoeud.${m[1]}()\`.`]],
  [/^Preload file "(.+)" does not exist/, m => [`Le fichier \`${m[1]}\` est introuvable`, "Vérifie son nom dans le panneau Fichiers. Tu peux le glisser dans le script pour écrire son chemin."]],
  // Pendant le jeu
  [/^Node not found: "(.*?)"/, m => [`Le nœud \`${m[1]}\` est introuvable`, CHEMINS]],
  [/^The InputMap action "(.+?)" doesn't exist/, m => [`L'action \`${m[1]}\` n'existe pas`, "Crée-la dans Projet > Paramètres du projet > Contrôles, avec exactement ce nom, puis donne-lui une touche."]],
  [/^(?:Failed loading resource|Cannot open file|Resource file not found): '?(res:\/\/[^\s']+?)\.?'?(?: \(|$)/, m => [`Le fichier \`${m[1]}\` est introuvable`, "Vérifie son nom et son dossier dans le panneau Fichiers."]],
  [/^Attempt to call function '(.+?)' in base '(?:null instance|previously freed)|^Cannot call method '(.+?)' on a (?:null value|previously freed)|^Invalid call\. Nonexistent function '(.+?)' in base '(?:Nil|null instance|previously freed)'/, m =>
    /freed/.test(m.input) ? ["Cet objet a déjà été supprimé", "Vérifie-le d'abord avec `if is_instance_valid(objet):`."] : [`\`${m[1] || m[2] || m[3]}()\` est appelée sur du vide`, `${VIDE}. ${CHEMINS}`]],
  [/^Invalid (?:access|assignment) .*?'(.+?)'.* on a base object of type '(?:null instance|Nil|previously freed)/, m =>
    /freed/.test(m.input) ? ["Cet objet a déjà été supprimé", "Vérifie-le d'abord avec `if is_instance_valid(objet):`."] : [`\`${m[1]}\` est demandé à du vide`, `${VIDE}. ${CHEMINS}`]],
  [/^Invalid call\. Nonexistent function '(.+?)'(?: \(via call\))? in base '(.+?)'/, (m, c) => {
    const autre = c.proche(m[1]);
    return [`La fonction \`${m[1]}()\` n'existe pas dans ${typeSimple(m[2])}`, autre ? `Voulais-tu écrire \`${autre}()\` ?` : "Vérifie son nom, et que le bon script est attaché au nœud."];
  }],
  [/^Invalid access to property or key '(.+?)' on a base object of type 'Dictionary'/, m => [`Le dictionnaire n'a pas de clé \`${m[1]}\``, `Vérifie l'orthographe, ou demande d'abord \`has("${m[1]}")\`.`]],
  [/^Invalid access of index '(.+?)' on a base object of type: 'Array'/, m => [`La liste n'a pas de case ${m[1]}`, "La première case est la 0, et la dernière est `size() - 1`. Vérifie aussi que la liste n'est pas vide."]],
  [/^Invalid (access|assignment) .*?'(.+?)'.* on a base object of type:? '(.+?)'/, (m, c) => {
    const autre = c.proche(m[2]);
    return [`\`${m[2]}\` n'existe pas, ou ne va pas, dans ${typeSimple(m[3])}`, autre ? `Voulais-tu écrire \`${autre}\` ?` : m[1] === "assignment" ? "Vérifie le nom, et que la valeur est du bon type." : "Vérifie l'orthographe, et que cette variable est créée dans le bon script."];
  }],
  [/^Division by zero|^Modulo by zero/, () => ["Tu divises par zéro", "Vérifie avec un `if` que le nombre du bas n'est pas 0."]],
  [/^Assertion failed/, () => ["Un `assert` a échoué", "La condition écrite dans cette ligne est fausse à ce moment du jeu."]],
  [/^Stack overflow|^Stack underflow/, () => ["Une fonction s'appelle elle-même sans fin", "Ajoute une condition qui l'arrête, ou enlève l'appel."]],
  [/^Signal '(.+?)' is already connected/, m => [`Le signal \`${m[1]}\` est relié deux fois`, "Garde une seule connexion : celle de l'éditeur (panneau Signaux) ou celle du code."]],
  [/^Error calling from signal '(.+?)'/, m => [`La fonction reliée au signal \`${m[1]}\` ne convient pas`, "Vérifie qu'elle existe et qu'elle accepte le même nombre de valeurs que le signal."]],
  [/^Can't add child .* already has a parent/, () => ["Ce nœud est ajouté deux fois", "Un nœud n'a qu'un parent. Crée-en un nouveau avec `instantiate()` à chaque fois."]]
];

// Les erreurs qui découlent d'une autre, et celles du chargement des fichiers.
const ERREUR_SUITE = /^(?:Failed to load script|Could not (?:resolve|parse|compile|preload)|Failed to (?:instantiate|compile)|Compile Error|Compilation failed|Failed parse script)/;

// erreur : { texte, fichier, ligne, genre } venue de Godot. fichiers : le projet de l'élève.
// Renvoie { titre, conseil, connue, suite, fichier, ligne, code, texte }.
function expliquerErreur(erreur, fichiers) {
  const lire = nom => typeof fichiers[nom] === "string" ? fichiers[nom] : fichiers[nom] ? new TextDecoder().decode(fichiers[nom]) : "";
  const fichier = erreur.fichier.replace(/^res:\/\//, "");
  const script = lire(fichier);
  const code = script.split("\n")[erreur.ligne - 1] || "";
  const texte = erreur.texte.replace(/^(?:(?:Parse|Compile) Error: )+/, "");
  const lecture = /^(?:Parse|Compile) Error: /.test(erreur.texte);
  const proche = mot => {
    const sansTexte = Object.keys(fichiers).filter(nom => nom.endsWith(".gd")).map(nom => lire(nom).replace(/"(?:\\.|[^"\\\n])*"|#.*/g, " ")).join("\n");
    const declares = [...sansTexte.matchAll(/\b(?:var|const|func|signal|enum|class_name|class|for)\s+([\p{L}_][\p{L}\p{N}_]*)/gu)].map(m => m[1]);
    return motProche(mot, [...declares, ...MOTS_GODOT]);
  };
  const base = { fichier, ligne: erreur.ligne, code: code.trim(), texte, lecture, suite: ERREUR_SUITE.test(texte) };
  for (const [motif, dire] of REGLES_ERREURS) {
    const m = texte.match(motif);
    if (!m) continue;
    const [titre, conseil] = dire(m, { ligne: code, proche });
    return { ...base, titre, conseil, connue: true };
  }
  if (erreur.genre === 3) return { ...base, titre: "Le shader contient une erreur", conseil: "Regarde la ligne : il manque souvent un point-virgule à la fin, ou un nom est mal écrit.", connue: true };
  return {
    ...base, connue: false,
    titre: lecture ? "Godot ne comprend pas cette ligne" : "Le jeu s'est arrêté sur cette ligne",
    conseil: "Compare-la avec l'exemple de la leçon ou avec la solution, signe par signe."
  };
}

// Garde l'essentiel : une erreur par ligne, sans celles qui découlent des autres.
function trierErreurs(erreurs, fichiers) {
  const toutes = erreurs.filter(e => e.fichier.startsWith("res://") && !e.fichier.endsWith("verif.gd"))
    .map(e => ({ ...expliquerErreur(e, fichiers), grave: e.genre >= 2 }))
    .filter(e => e.grave || (e.connue && !e.suite));
  const causes = toutes.filter(e => !e.suite);
  const parLigne = new Map();
  for (const erreur of causes.length ? causes : toutes) {
    const cle = `${erreur.fichier}:${erreur.ligne}`;
    // Un nœud introuvable explique mieux la ligne que la valeur vide qui en résulte.
    if (!parLigne.has(cle)) parLigne.set(cle, erreur);
    else if (erreur.grave) parLigne.get(cle).grave = true;
  }
  const tri = [...parLigne.values()];
  return tri.some(e => e.lecture) ? tri.filter(e => e.lecture) : tri;
}
