"use strict";

// Le script ajouté à une copie du projet pour vérifier un exercice.
// Il écoute la Sortie et les erreurs, joue à la place de l'élève, puis écrit chaque résultat
// sur une ligne « VERIF|{...} » que le site relit (voir verification.js).
const SCRIPT_VERIF = String.raw`extends Node

class Ecoute extends Logger:
	var verrou := Mutex.new()
	var textes: Array[String] = []
	var erreurs: Array[Dictionary] = []
	var casse: bool = false

	func _log_message(message: String, erreur: bool) -> void:
		if erreur or message.begins_with("VERIF|"):
			return
		verrou.lock()
		textes.append(message)
		verrou.unlock()

	func _log_error(_fonction: String, fichier: String, ligne: int, code: String, raison: String, _editeur: bool, genre: int, traces: Array[ScriptBacktrace]) -> void:
		var erreur := {"texte": raison if raison else code, "fichier": fichier, "ligne": ligne, "genre": genre}
		if genre != ERROR_TYPE_SCRIPT and genre != ERROR_TYPE_SHADER:
			for trace in traces:
				for i in trace.get_frame_count():
					if erreur.fichier.begins_with("res://") and not erreur.fichier.ends_with("verif.gd"):
						break
					erreur.fichier = trace.get_frame_file(i)
					erreur.ligne = trace.get_frame_line(i)
		verrou.lock()
		if genre == ERROR_TYPE_SCRIPT and fichier.ends_with("/verif.gd"):
			casse = true
		erreurs.append(erreur)
		verrou.unlock()

var ecoute := Ecoute.new()
var s: Node  # la scène lancée
var c: Node  # le nœud principal de l'exercice
var fini: bool = false
var horloge: float = 0.0  # temps du jeu, en secondes
var depart_reel: int = Time.get_ticks_msec()
var dernier_tour: int = Time.get_ticks_msec()
var dernier_dessin: int = 0
var erreurs_dites: int = 0
var deja_dites := {}
var tours: int = 0
var image: int = -1
var coupees := {}
var fichiers: Array[String] = []

func _init() -> void:
	OS.add_logger(ecoute)
	process_priority = -1000
	lister("res://")

func _ready() -> void:
	process_mode = PROCESS_MODE_ALWAYS
	await get_tree().process_frame
	await get_tree().process_frame
	var valide := controler_scripts()
	s = get_tree().current_scene
	if valide and s == null:
		oui(false, "La scène de l'exercice s'ouvre", "Vérifie que " + ATTENDU.scene + " existe encore et qu'elle est enregistrée.")
	if not valide or s == null or not controler_structure() or not controler_noms():
		return fin()
	c = par(ATTENDU.principal) if ATTENDU.principal else s
	await w(3)
	await epreuve()
	await w(2)
	fin()

func _process(delta: float) -> void:
	horloge += delta
	alleger()
	if fini:
		return
	dire_erreurs()
	if ecoute.casse or Time.get_ticks_msec() - depart_reel > 60000:
		envoyer({"t": "coupe", "long": not ecoute.casse})
		fin()

# Le jeu avance d'un soixantième de seconde par image. Sur un ordinateur lent, on ne dessine
# que quelques images par seconde, pour que l'essai ne dure pas plus longtemps.
func alleger() -> void:
	var instant := Time.get_ticks_msec()
	if RenderingServer.render_loop_enabled:
		RenderingServer.render_loop_enabled = instant - dernier_tour < 30
		dernier_dessin = instant
	elif instant - dernier_dessin > 250:
		RenderingServer.render_loop_enabled = true
	dernier_tour = instant

func _exit_tree() -> void:
	if not fini:
		fin()

# ---------- Résultats ----------

func envoyer(donnees: Dictionary) -> void:
	print("VERIF|" + JSON.stringify(donnees))

func oui(vrai: Variant, texte: String, aide: String = "") -> bool:
	if not fini:
		envoyer({"t": "test", "ok": true if vrai else false, "texte": texte, "aide": aide})
	return true if vrai else false

func dire_erreurs() -> void:
	ecoute.verrou.lock()
	var nouvelles := ecoute.erreurs.slice(erreurs_dites)
	erreurs_dites = ecoute.erreurs.size()
	ecoute.verrou.unlock()
	for erreur: Dictionary in nouvelles:
		var cle := "%s:%s:%s" % [erreur.fichier, erreur.ligne, erreur.texte]
		if deja_dites.has(cle) or deja_dites.size() > 30:
			continue
		deja_dites[cle] = true
		envoyer({"t": "erreur"}.merged(erreur))

func fin() -> void:
	if fini:
		return
	dire_erreurs()
	fini = true
	envoyer({"t": "fin"})
	if is_inside_tree():
		get_tree().quit()

# ---------- Contrôles faits avant chaque épreuve ----------

func lister(dossier: String) -> void:
	for nom in DirAccess.get_files_at(dossier):
		fichiers.append(dossier.path_join(nom))
	for nom in DirAccess.get_directories_at(dossier):
		if not nom.begins_with(".") and nom != "addons":
			lister(dossier.path_join(nom))

# Retrouve un fichier par son nom, même s'il a été rangé dans un dossier.
func ou(nom: String) -> String:
	for chemin in fichiers:
		if chemin.get_file() == nom:
			return chemin
	return ""

func controler_scripts() -> bool:
	var valide := true
	for chemin in fichiers:
		if chemin.get_extension() == "gd" and chemin.get_file() != "verif.gd":
			var script: Variant = load(chemin)
			if not script is Script or not script.can_instantiate():
				valide = false
	return valide

func controler_structure() -> bool:
	var valide := true
	for scene: Dictionary in ATTENDU.scenes:
		var chemin := ou(scene.fichier)
		if chemin == "" or not load(chemin) is PackedScene:
			valide = oui(false, "La scène " + scene.fichier + " existe", "Elle fait partie de l'exercice. Recrée-la, ou clique sur Recommencer pour repartir du projet de départ.")
			continue
		var racine: Node = load(chemin).instantiate()
		for attendu: Array in scene.noeuds:
			var noeud := racine.get_node_or_null(NodePath(attendu[0]))
			var nom: String = attendu[0] if attendu[0] != "." else scene.racine
			if noeud == null:
				valide = oui(false, "Le nœud « %s » existe dans %s" % [nom, scene.fichier], "Je ne le trouve pas. Garde le même nom, majuscules comprises, et la même place dans l'arbre.")
			elif attendu[1] and not noeud.is_class(attendu[1]):
				valide = oui(false, "« %s » est un %s" % [nom, attendu[1]], "C'est un %s pour l'instant. Fais un clic droit sur le nœud, puis « Changer le type »." % noeud.get_class())
			elif attendu[2] and (noeud.get_script() == null or noeud.get_script().resource_path.get_file() != attendu[2]):
				valide = oui(false, "Le script %s est attaché à « %s »" % [attendu[2], nom], "Fais glisser %s depuis le Système de fichiers sur ce nœud, puis enregistre la scène." % attendu[2])
		racine.free()
	return valide

func script_nomme(qui: String) -> Script:
	if qui.begins_with("classe "):
		return classe(qui.trim_prefix("classe "))
	var chemin := ou(qui)
	return load(chemin) if chemin else null

func controler_noms() -> bool:
	var valide := true
	for qui: String in ATTENDU.noms:
		var script := script_nomme(qui)
		if script == null:
			var nom := qui.trim_prefix("classe ")
			valide = oui(false, "« %s » existe" % nom, "Crée un script avec la ligne : class_name %s" % nom if qui.begins_with("classe ") else "Crée ce script dans le projet, avec exactement ce nom.")
			continue
		var variables := script.get_script_property_list().map(func(p: Dictionary) -> String: return p.name)
		var signaux := script.get_script_signal_list().map(func(p: Dictionary) -> String: return p.name)
		var constantes := script.get_script_constant_map()
		var lieu: String = script.resource_path.get_file()
		for attendu: Array in ATTENDU.noms[qui]:
			var nom: String = attendu[1]
			match attendu[0]:
				"variable":
					if not nom in variables and not constantes.has(nom):
						valide = oui(false, "La variable « %s » existe dans %s" % [nom, lieu], "Je ne la trouve pas. Déclare-la tout en haut du script, en dehors des fonctions, avec exactement ce nom : var %s" % nom)
				"signal":
					if not nom in signaux:
						valide = oui(false, "Le signal « %s » existe dans %s" % [nom, lieu], "Déclare-le en haut du script : signal %s" % nom)
				"fonction":
					var methode := {}
					for candidate: Dictionary in script.get_script_method_list():
						if candidate.name == nom and methode.is_empty():
							methode = candidate
					if methode.is_empty():
						valide = oui(false, "La fonction « %s » existe dans %s" % [nom, lieu], "Je ne la trouve pas. Écris-la avec exactement ce nom : func %s(...)" % nom)
					elif attendu[2] >= 0 and (attendu[2] > methode.args.size() or attendu[2] < methode.args.size() - methode.default_args.size()):
						valide = oui(false, "« %s » reçoit %s" % [nom, ["aucun paramètre", "un paramètre"][attendu[2]] if attendu[2] < 2 else "%s paramètres" % attendu[2]], "Pour l'instant, elle en reçoit %s. Regarde ce qui est écrit entre ses parenthèses." % methode.args.size())
	return valide

# Appelée à chaque tour des boucles while de l'élève, pour ne jamais bloquer la page.
func tour(fichier: String, ligne: int) -> bool:
	var maintenant := Engine.get_process_frames()
	if maintenant != image:
		image = maintenant
		tours = 0
	tours += 1
	if tours < 3000000:
		return true
	tours = 0
	var cle := "%s:%s" % [fichier, ligne]
	if not coupees.has(cle):
		coupees[cle] = true
		envoyer({"t": "boucle", "fichier": fichier, "ligne": ligne})
	return false

# ---------- Outils des épreuves ----------

# Attend un nombre de pas physiques.
func w(nombre: int = 1) -> void:
	for i in nombre:
		await get_tree().physics_frame

func sec(duree: float) -> void:
	var but := horloge + duree
	while horloge < but:
		await get_tree().process_frame
	await w(1)

# Attend au moins deux images affichées et deux pas physiques.
func deux() -> void:
	await get_tree().process_frame
	await get_tree().process_frame
	await w(2)

func rapide(fois: int = 4) -> void:
	Engine.time_scale = fois
	Engine.physics_ticks_per_second = 60 * fois
	Engine.max_physics_steps_per_frame = 8 * fois

# Cherche un nœud par son chemin ou son nom.
func n(nom: String, dans: Node = null) -> Node:
	var base := dans if dans else get_tree().current_scene
	if base == null:
		return null
	if base.name == nom:
		return base
	var trouve := base.get_node_or_null(NodePath(nom))
	return trouve if trouve else base.find_child(nom, true, false)

func tous(type: String, dans: Node = null) -> Array[Node]:
	var base := dans if dans else get_tree().current_scene
	var liste := base.find_children("*", type, true, false)
	if base.is_class(type):
		liste.push_front(base)
	return liste

func t(type: String, dans: Node = null) -> Node:
	var liste := tous(type, dans)
	return liste[0] if liste else null

# Le premier nœud qui porte ce script.
func par(nom: String) -> Node:
	for noeud in tous("Node"):
		if noeud.get_script() and noeud.get_script().resource_path.get_file() == nom:
			return noeud
	return null

func classe(nom: String) -> Script:
	var motif := RegEx.create_from_string("(?m)^class_name\\s+" + nom + "\\b")
	for chemin in fichiers:
		if chemin.get_extension() == "gd" and motif.search(FileAccess.get_file_as_string(chemin)):
			return load(chemin)
	return null

func scene(nom: String) -> Node:
	return load(ou(nom)).instantiate()

# Un autre nœud avec le même script, et d'autres valeurs de départ.
func autre(valeurs: Dictionary = {}) -> Node:
	var noeud: Node = c.get_script().new()
	for nom: String in valeurs:
		noeud.set(nom, valeurs[nom])
	s.add_child(noeud)
	return noeud

# La valeur d'un nœud telle qu'elle est enregistrée dans la scène.
func origine(noeud: Node, propriete: String) -> Variant:
	var scene_neuve: Node = load(s.scene_file_path).instantiate()
	var double := scene_neuve.get_node_or_null(s.get_path_to(noeud))
	var valeur: Variant = double.get(propriete) if double else null
	scene_neuve.free()
	return valeur

func exporte(noeud: Object, nom: String) -> bool:
	for propriete in noeud.get_property_list():
		if propriete.name == nom:
			return propriete.usage & PROPERTY_USAGE_EDITOR != 0
	return false

func dico(noeud: Object) -> Dictionary:
	for propriete: Dictionary in noeud.get_script().get_script_property_list():
		if noeud.get(propriete.name) is Dictionary:
			return noeud.get(propriete.name)
	return {}

func relie(noeud: Object, nom: String) -> bool:
	return not noeud.get_signal_connection_list(nom).is_empty()

# La Sortie depuis le dernier efface().
func sortie() -> String:
	ecoute.verrou.lock()
	var texte := "".join(ecoute.textes)
	ecoute.verrou.unlock()
	return texte

func lignes() -> PackedStringArray:
	return sortie().split("\n", false)

func efface() -> void:
	ecoute.verrou.lock()
	ecoute.textes.clear()
	ecoute.verrou.unlock()

func dit(mot: Variant) -> bool:
	return sortie().to_lower().contains(str(mot).to_lower())

# Les nombres entiers écrits dans un texte.
func nb(texte: String) -> Array:
	return RegEx.create_from_string("-?\\d+").search_all(texte).map(func(m: RegExMatch) -> int: return m.get_string().to_int())

func texte(dans: Node = null) -> String:
	var tout := ""
	for type: String in ["Label", "RichTextLabel", "Button"]:
		for noeud in tous(type, dans):
			if noeud.is_visible_in_tree():
				tout += noeud.text + "\n"
	return tout

func evenement(action: String) -> InputEvent:
	if not InputMap.has_action(action):
		return null
	var liste := InputMap.action_get_events(action).filter(func(e: InputEvent) -> bool: return e is InputEventKey or e is InputEventMouseButton)
	for e: InputEvent in liste:
		if e is InputEventKey and KEY_SPACE in [e.keycode, e.physical_keycode]:
			return e.duplicate()
	return liste[0].duplicate() if liste else null

func action(nom: String) -> bool:
	return evenement(nom) != null or oui(false, "L'action « %s » a une touche" % nom, "Ajoute-la dans Projet > Paramètres du projet > Contrôles, avec exactement ce nom, puis donne-lui une touche.")

func touche(nom: String, enfoncee: bool) -> void:
	var e := evenement(nom)
	if e == null:
		return
	if e is InputEventKey:
		if e.keycode == 0:
			e.keycode = e.physical_keycode
		if e.physical_keycode == 0:
			e.physical_keycode = e.keycode
	else:
		e.position = position_souris
		e.global_position = position_souris
	e.device = InputEventKey.new().device if e is InputEventKey else InputEventMouseButton.new().device
	e.pressed = enfoncee
	Input.parse_input_event(e)

func act(nom: String, pas: int = 2) -> void:
	touche(nom, true)
	await deux()
	await w(maxi(pas - 2, 0))
	touche(nom, false)
	await deux()

# Tient des touches, et renvoie le déplacement du nœud pendant ce temps.
func pousse(actions: Array, noeud: Node, pas: int = 20) -> Variant:
	for nom: String in actions:
		touche(nom, true)
	await deux()
	var avant: Variant = noeud.global_position
	await w(pas)
	var trajet: Variant = noeud.global_position - avant
	for nom: String in actions:
		touche(nom, false)
	await deux()
	return trajet

var position_souris := Vector2(100, 100)
var mode_souris: Input.MouseMode = Input.MOUSE_MODE_VISIBLE

func changer_mode_souris(mode: Input.MouseMode) -> void:
	mode_souris = mode

# Déplace la souris sans changer sa place, comme quand elle est capturée.
func glisse(trajet: Vector2) -> void:
	var e := InputEventMouseMotion.new()
	e.position = position_souris
	e.global_position = position_souris
	e.relative = trajet
	Input.parse_input_event(e)
	await deux()

# Une cible qui retient les coups reçus.
func cobaye(place: Variant, groupe: String = "blessable") -> Node:
	var script := GDScript.new()
	script.source_code = "extends StaticBody%s\nvar coups := 0\nfunc blesser(_degats = 1, _origine = null):\n\tcoups += 1\nfunc texte_aide():\n\treturn \"essai du site\"\nfunc interagir():\n\tcoups += 1\n" % ("2D" if place is Vector2 else "3D")
	script.reload()
	var corps := bloc(place, null, "", script)
	corps.add_to_group(groupe)
	return corps

# place est donnée en pixels du jeu, même si la fenêtre a une autre taille.
func souris(place: Vector2, bouton: int = 0) -> void:
	place = get_tree().root.get_final_transform() * place
	var e := InputEventMouseMotion.new()
	e.position = place
	e.global_position = place
	e.relative = place - position_souris
	e.button_mask = bouton
	position_souris = place
	Input.parse_input_event(e)
	await deux()

# Place le nœud loin du décor, sur un grand sol plat.
func arene(noeud: Node, decalage: Variant = null) -> void:
	var plat := noeud is Node2D
	if decalage == null:
		decalage = Vector2(50000, 0) if plat else Vector3(3000, 0, 0)
	noeud.global_position += decalage
	if plat:
		bloc(noeud.global_position + Vector2(0, 200), Vector2(40000, 100))
	else:
		bloc(noeud.global_position + Vector3(0, -3, 0), Vector3(400, 1, 400))
	if "velocity" in noeud:
		noeud.velocity *= 0
	for i in 150:
		await w(1)
		if noeud.has_method("is_on_floor") and noeud.is_on_floor():
			break
	await w(3)

# Ajoute un obstacle ou un faux personnage. En 2D ou en 3D selon la position.
func bloc(place: Variant, taille: Variant = null, groupe: String = "", type: Variant = null) -> Node:
	var plat := place is Vector2
	var corps: Node = (type if type else ((CharacterBody2D if plat else CharacterBody3D) if groupe else (StaticBody2D if plat else StaticBody3D))).new()
	if taille == null:
		taille = Vector2(40, 40) if plat else Vector3.ONE
	var forme: Node = CollisionShape2D.new() if plat else CollisionShape3D.new()
	forme.shape = RectangleShape2D.new() if plat else BoxShape3D.new()
	forme.shape.size = taille
	corps.add_child(forme)
	corps.collision_layer = 0x7FFFFFFF
	corps.collision_mask = 0x7FFFFFFF
	corps.top_level = true
	corps.position = place
	if groupe:
		corps.add_to_group(groupe)
	get_tree().current_scene.add_child(corps)
	return corps

# Les valeurs prises par une propriété pendant une durée.
func suivi(noeud: Node, propriete: String, duree: float) -> Array:
	var valeurs := []
	var but := horloge + duree
	while horloge < but and is_instance_valid(noeud):
		valeurs.append(noeud.get_indexed(propriete))
		await get_tree().process_frame
	return valeurs

func proche(a: Variant, b: Variant, marge: float = 0.01) -> bool:
	if a is float or a is int:
		return absf(a - b) <= marge
	return a.distance_to(b) <= marge

func change(liste: Array) -> bool:
	return liste.any(func(valeur: Variant) -> bool: return valeur != liste[0])

# Attend qu'une condition soit vraie, sans dépasser une durée.
func attend(condition: Callable, duree: float = 2.0) -> bool:
	var but := horloge + duree
	while horloge < but:
		if condition.call():
			return true
		await get_tree().process_frame
	return condition.call()

func vide_user() -> void:
	for nom in DirAccess.get_files_at("user://"):
		DirAccess.remove_absolute("user://" + nom)

func images(nombre: int) -> void:
	for i in nombre:
		await get_tree().process_frame

func appui(code_touche: int) -> void:
	for enfoncee: bool in [true, false]:
		var e := InputEventKey.new()
		e.keycode = code_touche as Key
		e.physical_keycode = code_touche as Key
		e.pressed = enfoncee
		Input.parse_input_event(e)
		await deux()

# Saute en tenant la touche un certain temps, et renvoie la hauteur atteinte.
func saute(noeud: Node, pas: int = 30) -> float:
	var bas: float = noeud.global_position.y
	var plus_haut := 0.0
	touche("ui_accept", true)
	for i in 400:
		await w(1)
		if i == pas:
			touche("ui_accept", false)
		plus_haut = maxf(plus_haut, absf(noeud.global_position.y - bas))
		if i > pas + 5 and noeud.is_on_floor():
			break
	await w(3)
	return plus_haut

# La carte de navigation se calcule en arrière-plan : on attend qu'elle relie deux points.
func chemin_pret(carte: RID, depuis: Variant, vers: Variant) -> void:
	for i in 150:
		var chemin: Variant = NavigationServer2D.map_get_path(carte, depuis, vers, true) if depuis is Vector2 else NavigationServer3D.map_get_path(carte, depuis, vers, true)
		if chemin.size() > 1 and chemin[-1].distance_to(vers) < (30.0 if depuis is Vector2 else 1.5):
			return
		OS.delay_msec(5)
		await get_tree().physics_frame

# Le texte d'un script, sans ses commentaires.
func code(nom: String) -> String:
	return RegEx.create_from_string("(?m)#.*$").sub(FileAccess.get_file_as_string(ou(nom)), "", true)

# Les nœuds nés d'une scène ou d'un script donnés.
func nes_de(nom: String) -> Array:
	return tous("Node").filter(func(e: Node) -> bool: return e.scene_file_path.get_file() == nom or (e.get_script() and e.get_script().resource_path.get_file() == nom))

func global(nom: String) -> Node:
	var noeud := get_node_or_null("/root/" + nom)
	if noeud == null:
		oui(false, "Le script global « %s » existe" % nom, "Ajoute-le dans Projet > Paramètres du projet > Globaux, avec exactement ce nom.")
	return noeud
`;

// Les épreuves, rangées par exercice : { noms, note, test }.
const EPREUVES = {};

// Format : « #### id », puis « noms: » et « note: » si besoin, puis le code Godot de l'épreuve.
function ajouterEpreuves(texte) {
  for (const bloc of texte.split(/^#### /m).slice(1)) {
    const [id, ...lignes] = bloc.trimEnd().split("\n");
    const epreuve = { noms: "", note: "", test: "" };
    while (/^(noms|note): /.test(lignes[0])) {
      const [, cle, valeur] = lignes.shift().match(/^(noms|note): (.*)/);
      epreuve[cle] = valeur;
    }
    epreuve.test = lignes.join("\n");
    EPREUVES[id.trim()] = epreuve;
  }
}

// « joueur.gd: vies, perdre_vie(0), signal touche | classe Potion: nom » : des noms rangés par script.
function nomsAttendus(ex) {
  const principal = lireArbre(arbreDe(ex))[0].noeuds.find(noeud => noeud.script)?.script;
  const noms = {};
  for (const groupe of (EPREUVES[ex.id]?.noms || "").split(" | ").filter(Boolean)) {
    const [, qui, liste] = groupe.match(/^(?:([\wÀ-ÿ. ]+): ?)?(.*)$/);
    noms[qui || principal] = liste.split(", ").filter(Boolean).map(nom => {
      if (nom.startsWith("signal ")) return ["signal", nom.slice(7)];
      const fonction = nom.match(/^(\w+)\((\d*)\)$/);
      return fonction ? ["fonction", fonction[1], fonction[2] === "" ? -1 : Number(fonction[2])] : ["variable", nom];
    });
  }
  return noms;
}

// Une boucle while sans fin bloquerait la page : chaque tour passe par Verif, qui peut l'arrêter.
// La souris capturée échappe à un test : le mode demandé est gardé dans Verif, sans toucher à la vraie souris.
const adapterScript = (nom, code) => code.split("\n").map((ligne, i) =>
  ligne.replace(/\bInput\.mouse_mode\b/g, "Verif.mode_souris")
    .replace(/\bInput\.set_mouse_mode\(/g, "Verif.changer_mode_souris(")
    .replace(/\bInput\.get_mouse_mode\(\)/g, "Verif.mode_souris")
    .replace(/^(\s*while\s+)(.+?)(\s*:\s*(?:#.*)?\r?)$/, (tout, debut, condition, suite) => `${debut}Verif.tour("${nom}", ${i + 1}) and (${condition})${suite}`)).join("\n");

// Transforme les fichiers d'un élève en projet de vérification. Les originaux ne changent pas.
function projetVerif(ex, fichiers) {
  const lire = contenu => typeof contenu === "string" ? contenu : new TextDecoder().decode(contenu);
  const copie = { ...fichiers };
  const scenes = lireArbre(arbreDe(ex));
  const depart = projetDe(ex).scene;
  const principale = Object.keys(fichiers).find(nom => nom.split("/").pop() === depart) || depart;
  for (const nom of Object.keys(copie)) {
    if (nom.endsWith(".gd")) copie[nom] = adapterScript(nom, lire(copie[nom]));
  }
  const attendu = {
    scene: depart,
    principal: scenes.flatMap(scene => scene.noeuds).find(noeud => noeud.script)?.script || "",
    scenes: scenes.map(scene => ({
      fichier: scene.fichier,
      racine: scene.noeuds[0].nom,
      noeuds: scene.noeuds.map(noeud => [
        noeud.niveau ? [...noeud.parents.slice(1), noeud.nom].join("/") : ".",
        noeud.type.endsWith(".tscn") ? "" : noeud.type,
        noeud.script || ""
      ])
    })),
    noms: nomsAttendus(ex)
  };
  const test = EPREUVES[ex.id].test.split("\n").map(ligne => `\t${ligne}`).join("\n");
  copie["verif.gd"] = `${SCRIPT_VERIF}\nconst ATTENDU := ${JSON.stringify(attendu)}\n\nfunc epreuve() -> void:\n${test}\n`;

  let reglages = lire(fichiers["project.godot"] || "").replace(/^run\/main_scene=.*$/m, "");
  const ajouter = (section, ligne) => {
    const entete = new RegExp(`^\\[${section}\\]\\r?$`, "m");
    reglages = entete.test(reglages) ? reglages.replace(entete, `[${section}]\n\n${ligne}`) : `${reglages}\n[${section}]\n\n${ligne}\n`;
  };
  ajouter("application", `run/main_scene="res://${principale}"`);
  ajouter("autoload", 'Verif="*res://verif.gd"');
  copie["project.godot"] = reglages;
  return copie;
}
