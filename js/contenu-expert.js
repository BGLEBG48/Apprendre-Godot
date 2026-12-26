// Modules 11 à 14 : la suite du grand jeu commencé dans contenu-avance.js.

MODULES.push(
  {
    id: "monde",
    titre: "Construire un grand monde",
    resume: "Tuiles, salles reliées, caméra et niveaux aléatoires.",
    exercices: [
      {
        id: "tuiles",
        titre: "Dessiner un niveau avec des tuiles",
        duree: 35,
        but: "Peindre un niveau entier à partir d'une petite image découpée en carrés.",
        notion: "Un TileMapLayer place des tuiles sur une grille. Le TileSet décrit chaque tuile, avec son image et sa collision.",
        consignes: [
          "Trouve un jeu de tuiles gratuit, par exemple sur kenney.nl, ou dessine-en un de 16 pixels.",
          "Ajoute un TileMapLayer, crée un TileSet et glisse l'image dedans.",
          "Ajoute une couche physique au TileSet et dessine la collision des tuiles pleines.",
          "Crée un terrain pour que les bords se choisissent tout seuls.",
          "Peins le niveau, puis ajoute un deuxième TileMapLayer sans collision pour le décor."
        ],
        indice: "Si les tuiles sont floues, passe Paramètres du projet > Rendu > Textures > Filtre par défaut sur Nearest.",
        reussite: "Ton héros parcourt un niveau peint en quelques minutes, sans un seul StaticBody2D.",
        doc: ["Utiliser les TileMaps", "tutorials/2d/using_tilemaps"]
      },
      {
        id: "tuiles-code",
        titre: "Creuser et construire en jouant",
        duree: 30,
        but: "Modifier les tuiles pendant la partie, comme dans un jeu de construction.",
        notion: "Chaque case a des coordonnées entières. local_to_map() passe d'une position à une case, et set_cell() change la tuile.",
        actions: ["creuser", "poser"],
        arbre: `Monde : Node2D, monde.gd
  Tuiles : TileMapLayer`,
        consignes: [
          "Au départ, remplis par le code un sol de 40 cases sur 10.",
          "Transforme la position de la souris en case.",
          "Avec « creuser », efface la tuile et ajoute-la à une réserve.",
          "Avec « poser », place une tuile si la case est vide et si la réserve n'est pas vide.",
          "Refuse d'agir à plus de cinq cases du centre de l'écran."
        ],
        indice: "get_cell_source_id() renvoie -1 quand la case est vide. erase_cell() l'efface.",
        solution: `extends Node2D

@export var portee: int = 5

var reserve: int = 0

func _ready() -> void:
	for x in 40:
		for y in range(10, 20):
			$Tuiles.set_cell(Vector2i(x, y), 0, Vector2i.ZERO)

func _process(_delta: float) -> void:
	var case: Vector2i = $Tuiles.local_to_map($Tuiles.get_local_mouse_position())
	var centre: Vector2i = $Tuiles.local_to_map(get_viewport_rect().size / 2)
	if Vector2(case - centre).length() > portee:
		return
	if Input.is_action_just_pressed("creuser"):
		creuser(case)
	elif Input.is_action_just_pressed("poser"):
		poser(case)

func creuser(case: Vector2i) -> void:
	if $Tuiles.get_cell_source_id(case) != -1:
		$Tuiles.erase_cell(case)
		reserve += 1

func poser(case: Vector2i) -> void:
	if reserve > 0 and $Tuiles.get_cell_source_id(case) == -1:
		$Tuiles.set_cell(case, 0, Vector2i.ZERO)
		reserve -= 1`,
        reussite: "Tu creuses un tunnel, puis tu construis un escalier avec les tuiles récupérées.",
        doc: ["TileMapLayer", "classes/class_tilemaplayer"]
      },
      {
        id: "portes",
        titre: "Relier deux salles",
        duree: 30,
        but: "Passer d'une scène à l'autre et arriver devant la bonne porte.",
        notion: "La nouvelle scène ne sait pas d'où vient le joueur. Un script global retient le nom de l'entrée, et la salle place le joueur en se chargeant.",
        globaux: { Voyage: "voyage.gd" },
        arbre: `Salle : Node2D, salle.gd
  Joueur : CharacterBody2D, groupe joueur
    CollisionShape2D : CollisionShape2D
  Porte : Area2D, porte.gd
    CollisionShape2D : CollisionShape2D
  Entrees : Node2D
    Depart : Marker2D
    Est : Marker2D`,
        consignes: [
          "Crée le script global Voyage, qui retient le nom de l'entrée.",
          "Dans chaque salle, ajoute un nœud Entrees avec un Marker2D par porte.",
          "Crée la scène Porte, avec la salle de destination et le nom de l'entrée en @export.",
          "Quand le joueur entre dans la porte, retiens l'entrée et change de scène.",
          "Au chargement, place le joueur sur le Marker2D demandé.",
          "Relie trois salles en boucle et fais le tour dans les deux sens."
        ],
        indice: "Place l'entrée à côté de la porte et pas dedans, sinon le joueur repart aussitôt. @export_file(\"*.tscn\") ouvre un sélecteur de fichier.",
        fichiers: [
          ["voyage.gd", `extends Node

var entree: String = "Depart"

func aller(scene: String, nom_entree: String) -> void:
	entree = nom_entree
	get_tree().change_scene_to_file.call_deferred(scene)`],
          ["porte.gd", `extends Area2D

@export_file("*.tscn") var destination: String
@export var entree: String = "Depart"

func _ready() -> void:
	body_entered.connect(_sur_contact)

func _sur_contact(corps: Node2D) -> void:
	if corps.is_in_group("joueur"):
		Voyage.aller(destination, entree)`],
          ["salle.gd", `extends Node2D

func _ready() -> void:
	var marqueur: Marker2D = $Entrees.get_node(Voyage.entree)
	$Joueur.global_position = marqueur.global_position`]
        ],
        reussite: "Tu arrives toujours devant la porte logique, quel que soit le sens du voyage.",
        doc: ["Changer de scène manuellement", "tutorials/scripting/change_scenes_manually"]
      },
      {
        id: "points-controle",
        titre: "Reprendre au dernier point de contrôle",
        duree: 25,
        but: "Faire réapparaître le joueur au dernier feu de camp activé.",
        notion: "La position de retour doit survivre au rechargement de la scène. Elle a donc sa place dans un script global.",
        globaux: { Controle: "controle.gd" },
        arbre: `Niveau : Node2D, niveau.gd
  Joueur : CharacterBody2D, groupe joueur
    CollisionShape2D : CollisionShape2D
  Feu : Area2D, feu.gd
    Image : Sprite2D
    CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Crée le script global Controle, avec une position et un booléen actif.",
          "Crée la scène Feu : au contact du joueur, elle enregistre sa propre position.",
          "Allume le feu en changeant sa couleur.",
          "Au chargement du niveau, place le joueur au point enregistré, s'il y en a un.",
          "Recharge la scène avec Espace pour tester, et garde le bon feu allumé."
        ],
        indice: "Au chargement, un feu peut savoir s'il est le point actif en comparant sa position avec celle enregistrée.",
        fichiers: [
          ["controle.gd", `extends Node

var actif: bool = false
var point: Vector2

func enregistrer(position: Vector2) -> void:
	actif = true
	point = position`],
          ["feu.gd", `extends Area2D

func _ready() -> void:
	body_entered.connect(_sur_contact)
	allumer(Controle.actif and Controle.point.is_equal_approx(global_position))

func _sur_contact(corps: Node2D) -> void:
	if corps.is_in_group("joueur"):
		Controle.enregistrer(global_position)
		allumer(true)

func allumer(allume: bool) -> void:
	$Image.modulate = Color.ORANGE if allume else Color.DIM_GRAY`],
          ["niveau.gd", `extends Node2D

func _ready() -> void:
	if Controle.actif:
		$Joueur.global_position = Controle.point

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		get_tree().reload_current_scene()`]
        ],
        reussite: "Après un rechargement, tu repars du dernier feu touché, et il est toujours allumé.",
        doc: ["Singletons (chargement automatique)", "tutorials/scripting/singletons_autoload"]
      },
      {
        id: "parallaxe",
        titre: "Donner de la profondeur au décor",
        duree: 20,
        but: "Faire défiler les montagnes plus lentement que le premier plan.",
        notion: "Un nœud Parallax2D bouge à une vitesse différente de la caméra. Plus Scroll Scale est petit, plus le décor paraît loin.",
        consignes: [
          "Prépare trois images : ciel, montagnes et arbres.",
          "Ajoute un Parallax2D par image, avec un Sprite2D à l'intérieur.",
          "Règle Scroll Scale à 0.1, 0.4 et 0.8.",
          "Règle Repeat Size sur la largeur de l'image pour la répéter sans fin.",
          "Ajoute un léger Autoscroll aux nuages, puis traverse ton niveau en courant."
        ],
        indice: "Repeat Size doit correspondre à la largeur affichée. Si ton image est agrandie deux fois, double la valeur.",
        reussite: "Le décor défile sans coupure visible, et chaque plan a sa vitesse.",
        doc: ["Parallaxe 2D", "tutorials/2d/2d_parallax"]
      },
      {
        id: "zones-camera",
        titre: "Cadrer chaque salle",
        duree: 30,
        but: "Limiter la caméra à la zone où se trouve le joueur, avec une transition douce.",
        notion: "Les propriétés limit_ d'une Camera2D l'empêchent de montrer l'extérieur. En les animant, on glisse d'une salle à l'autre.",
        arbre: `Niveau : Node2D
  Joueur : CharacterBody2D, groupe joueur
    CollisionShape2D : CollisionShape2D
    Camera2D : Camera2D
  Zone : Area2D, zone_camera.gd
    CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Crée la scène ZoneCamera : une Area2D avec un rectangle de collision.",
          "Quand le joueur entre, calcule le rectangle de la zone dans le monde.",
          "Applique ses bords aux quatre limites de la caméra.",
          "Anime ces limites en 0,4 seconde avec un Tween en parallèle.",
          "Place une zone par salle, plus grande que l'écran."
        ],
        indice: "La taille du rectangle est dans $CollisionShape2D.shape.size, et son centre dans global_position. set_parallel() lance toutes les animations ensemble.",
        solution: `extends Area2D

func _ready() -> void:
	body_entered.connect(_sur_entree)

func _sur_entree(corps: Node2D) -> void:
	if not corps.is_in_group("joueur"):
		return
	var camera: Camera2D = corps.get_node("Camera2D")
	var bords := rectangle()
	var tween := create_tween().set_parallel()
	tween.tween_property(camera, "limit_left", int(bords.position.x), 0.4)
	tween.tween_property(camera, "limit_top", int(bords.position.y), 0.4)
	tween.tween_property(camera, "limit_right", int(bords.end.x), 0.4)
	tween.tween_property(camera, "limit_bottom", int(bords.end.y), 0.4)

func rectangle() -> Rect2:
	var taille: Vector2 = $CollisionShape2D.shape.size
	return Rect2($CollisionShape2D.global_position - taille / 2, taille)`,
        reussite: "La caméra ne montre jamais l'extérieur d'une salle, et glisse quand tu changes de zone.",
        doc: ["Camera2D", "classes/class_camera2d"]
      },
      {
        id: "secousse",
        titre: "Faire trembler la caméra",
        duree: 20,
        but: "Ajouter une secousse qui diminue avec le temps.",
        notion: "On garde un niveau de choc entre 0 et 1, qui baisse sans arrêt. En élevant ce choc au carré, les petites secousses restent discrètes.",
        arbre: `Camera2D : Camera2D, camera.gd`,
        consignes: [
          "Crée une variable choc et une fonction secouer() qui l'augmente, sans dépasser 1.",
          "Diminue choc à chaque image.",
          "Décale offset au hasard, selon le carré du choc.",
          "Teste avec Espace, puis branche secouer() sur les coups reçus par le héros.",
          "Ajoute un réglage pour couper les secousses : certaines personnes les supportent mal."
        ],
        indice: "N'utilise pas position pour la secousse : offset est fait pour ça, et ne gêne pas le suivi du joueur.",
        solution: `extends Camera2D

@export var amplitude: float = 24.0
@export var duree: float = 0.5
@export var secousses_actives: bool = true

var choc: float = 0.0

func _process(delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		secouer(0.6)
	choc = maxf(choc - delta / duree, 0)
	var force := amplitude * choc * choc
	offset = Vector2(randf_range(-force, force), randf_range(-force, force))

func secouer(puissance: float) -> void:
	if secousses_actives:
		choc = minf(choc + puissance, 1.0)`,
        reussite: "Un petit choc se sent à peine, plusieurs chocs rapprochés secouent fort, et tout redevient stable.",
        doc: ["Camera2D", "classes/class_camera2d"]
      },
      {
        id: "donjon-aleatoire",
        titre: "Générer une grotte au hasard",
        duree: 40,
        but: "Créer un niveau différent à chaque partie, toujours possible à terminer.",
        notion: "Un marcheur creuse des cases en avançant au hasard. Comme il ne saute jamais, toutes les cases creusées sont reliées.",
        arbre: `Grotte : Node2D, grotte.gd
  Tuiles : TileMapLayer`,
        consignes: [
          "Garde les cases creusées dans un dictionnaire, pour éviter les doublons.",
          "Fais avancer un marcheur d'une case au hasard, jusqu'à en avoir creusé 300.",
          "Entoure chaque case creusée de murs dans le TileMapLayer.",
          "Place l'arrivée sur la case la plus éloignée du départ.",
          "Utilise une graine : la même graine doit redonner la même grotte."
        ],
        indice: "RandomNumberGenerator possède une propriété seed. Pour la distance réelle à pied, il faudrait un parcours en largeur : la distance directe suffit pour commencer.",
        solution: `extends Node2D

const DIRECTIONS: Array[Vector2i] = [Vector2i.UP, Vector2i.DOWN, Vector2i.LEFT, Vector2i.RIGHT]

@export var nombre_de_cases: int = 300
@export var graine: int = 42

func _ready() -> void:
	var sol := creuser()
	poser_murs(sol)
	print("Arrivée en ", case_la_plus_loin(sol))

func creuser() -> Dictionary[Vector2i, bool]:
	var hasard := RandomNumberGenerator.new()
	hasard.seed = graine
	var sol: Dictionary[Vector2i, bool] = {}
	var case := Vector2i.ZERO
	while sol.size() < nombre_de_cases:
		sol[case] = true
		case += DIRECTIONS[hasard.randi_range(0, 3)]
	return sol

func poser_murs(sol: Dictionary[Vector2i, bool]) -> void:
	for case in sol:
		for x in range(-1, 2):
			for y in range(-1, 2):
				var voisine := case + Vector2i(x, y)
				if not sol.has(voisine):
					$Tuiles.set_cell(voisine, 0, Vector2i.ZERO)

func case_la_plus_loin(sol: Dictionary[Vector2i, bool]) -> Vector2i:
	var meilleure := Vector2i.ZERO
	for case in sol:
		if case.length_squared() > meilleure.length_squared():
			meilleure = case
	return meilleure`,
        reussite: "Chaque graine donne une grotte différente, fermée par des murs, et l'arrivée est toujours accessible.",
        doc: ["RandomNumberGenerator", "classes/class_randomnumbergenerator"]
      },
      {
        id: "projet-monde",
        projet: true,
        titre: "Un monde relié",
        duree: 300,
        but: "Transformer ton jeu en un monde de plusieurs salles, avec des portes verrouillées et des points de contrôle.",
        notion: "Un script global retient tout ce qui a changé dans le monde : portes ouvertes, clés ramassées et dernier point de contrôle. Ce sera la base de ta sauvegarde.",
        globaux: { Voyage: "voyage.gd" },
        actions: ["courir", "ruee", "attaquer", "tirer"],
        arbre: `Salle : Node2D, salle.gd
  Tuiles : TileMapLayer
  Sol : StaticBody2D
    Image : ColorRect
    CollisionShape2D : CollisionShape2D
  Entrees : Node2D
    Depart : Marker2D
    Est : Marker2D
  Porte : porte.tscn
  Cle : cle.tscn
  Feu : feu.tscn
  Garde : garde.tscn
  Joueur : joueur.tscn
  Interface : interface.tscn

Porte : Area2D, porte.gd
  Image : Sprite2D
  CollisionShape2D : CollisionShape2D

Cle : Area2D, cle.gd
  Image : Sprite2D
  CollisionShape2D : CollisionShape2D

Feu : Area2D, feu.gd
  Image : Sprite2D
  CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Dessine d'abord ton monde sur papier : six salles, une clé, une porte verrouillée et la salle du boss.",
          "Peins chaque salle avec un TileMapLayer et trois plans de parallaxe.",
          "Crée le script global Voyage : entrée demandée, point de contrôle et liste de ce qui est déjà fait.",
          "Crée les scènes Porte, Cle et Feu, qui interrogent toutes Voyage.",
          "Une clé ramassée ne doit pas revenir quand on repasse dans la salle.",
          "Écris un script commun à toutes les salles, qui place le héros et limite la caméra.",
          "Quand le héros est vaincu, ramène-le au dernier feu.",
          "Ajoute la secousse de caméra quand il est blessé.",
          "Cache un pouvoir, comme le double saut, dans une salle : il ouvre un nouveau passage ailleurs.",
          "Ajoute une grotte aléatoire facultative, avec une récompense au bout.",
          "Installe le donjon et son gardien dans la dernière salle."
        ],
        indice: "Pour identifier un objet du monde, combine le chemin de la scène et le nom du nœud. Deux clés placées dans deux salles ne se confondent alors jamais.",
        fichiers: [
          ["voyage.gd", `extends Node

var entree: String = "Depart"
var scene_controle: String = ""
var point_controle: Vector2
var retour_au_feu: bool = false
var faits: Dictionary = {}

func aller(scene: String, nom_entree: String) -> void:
	entree = nom_entree
	get_tree().change_scene_to_file.call_deferred(scene)

func enregistrer(noeud: Node2D) -> void:
	scene_controle = get_tree().current_scene.scene_file_path
	point_controle = noeud.global_position

func revenir_au_feu() -> void:
	if scene_controle == "":
		get_tree().reload_current_scene.call_deferred()
		return
	retour_au_feu = true
	get_tree().change_scene_to_file.call_deferred(scene_controle)

func point_arrivee(entrees: Node2D) -> Vector2:
	if retour_au_feu:
		retour_au_feu = false
		return point_controle
	return entrees.get_node(entree).global_position

func identifiant(noeud: Node) -> String:
	return "%s:%s" % [noeud.owner.scene_file_path, noeud.name]

func est_fait(cle: String) -> bool:
	return faits.has(cle)

func marquer(cle: String) -> void:
	faits[cle] = true`],
          ["salle.gd", `extends Node2D

@export var limites: Rect2i = Rect2i(0, -400, 2400, 1000)

var choc: float = 0.0

@onready var camera: Camera2D = $Joueur/Camera2D

func _ready() -> void:
	$Joueur.global_position = Voyage.point_arrivee($Entrees)
	camera.limit_left = limites.position.x
	camera.limit_top = limites.position.y
	camera.limit_right = limites.end.x
	camera.limit_bottom = limites.end.y
	camera.reset_smoothing()
	Evenements.joueur_vaincu.connect(_sur_defaite)
	var sante: Sante = $Joueur.sante
	Evenements.vie_changee.emit(sante.vie, sante.maximum)
	Evenements.vie_changee.connect(_sur_vie)

func _process(delta: float) -> void:
	choc = maxf(choc - delta * 2, 0)
	var force := 24 * choc * choc
	camera.offset = Vector2(randf_range(-force, force), randf_range(-force, force))

func _sur_defaite() -> void:
	Voyage.revenir_au_feu()

func _sur_vie(vie: int, maximum: int) -> void:
	if vie < maximum:
		choc = 0.7`],
          ["porte.gd", `extends Area2D

@export_file("*.tscn") var destination: String
@export var entree: String = "Depart"
@export var cle_requise: String = ""

func _ready() -> void:
	body_entered.connect(_sur_contact)

func est_ouverte() -> bool:
	return cle_requise == "" or Voyage.est_fait("cle:" + cle_requise)

func _sur_contact(corps: Node2D) -> void:
	if not corps is Joueur:
		return
	if est_ouverte():
		Voyage.aller(destination, entree)
	else:
		Evenements.message.emit("Il te faut la clé : " + cle_requise)`],
          ["cle.gd", `extends Area2D

@export var nom: String = "rouillée"

func _ready() -> void:
	if Voyage.est_fait("cle:" + nom):
		queue_free()
		return
	body_entered.connect(_sur_contact)

func _sur_contact(corps: Node2D) -> void:
	if corps is Joueur:
		Voyage.marquer("cle:" + nom)
		Evenements.message.emit("Clé trouvée : " + nom)
		queue_free()`],
          ["feu.gd", `extends Area2D

func _ready() -> void:
	body_entered.connect(_sur_contact)
	$Image.modulate = Color.DIM_GRAY

func _sur_contact(corps: Node2D) -> void:
	if corps is Joueur:
		Voyage.enregistrer(self)
		corps.sante.soigner(corps.sante.maximum)
		$Image.modulate = Color.ORANGE`]
        ],
        reussite: "Tu explores six salles, la clé ouvre la bonne porte, et une défaite te ramène au dernier feu sans rien perdre d'autre.",
        bonus: "Ajoute une carte du monde qui se remplit au fil des salles visitées.",
        doc: ["TileMapLayer", "classes/class_tilemaplayer"]
      }
    ]
  },
  {
    id: "aventure",
    titre: "Objets, dialogues et quêtes",
    resume: "Inventaire, boutique, personnages et missions.",
    exercices: [
      {
        id: "inventaire",
        titre: "Un inventaire à places limitées",
        duree: 30,
        but: "Empiler les objets identiques et refuser ceux qui ne rentrent plus.",
        notion: "Un bon inventaire ne connaît pas l'interface. Il garde les données, applique les règles et signale chaque changement.",
        arbre: `Scene : Node, scene.gd`,
        consignes: [
          "Crée une classe Inventaire, avec un dictionnaire qui relie un nom à une quantité.",
          "Fixe un nombre de places et une taille de pile.",
          "ajouter() renvoie ce qui n'a pas pu entrer.",
          "retirer() renvoie false s'il manque des objets, sans rien changer.",
          "Émets un signal change à chaque modification réussie.",
          "Écris un petit scénario qui essaie tous les cas limites."
        ],
        indice: "Ici, un type d'objet occupe une place, et sa pile est limitée. mini() donne la quantité qui rentre vraiment.",
        fichiers: [
          ["inventaire.gd", `class_name Inventaire
extends RefCounted

signal change

var places: int = 3
var taille_pile: int = 10
var contenu: Dictionary[String, int] = {}

func ajouter(objet: String, nombre: int) -> int:
	if not contenu.has(objet) and contenu.size() == places:
		return nombre
	var avant := quantite(objet)
	var ajoute := mini(nombre, taille_pile - avant)
	if ajoute > 0:
		contenu[objet] = avant + ajoute
		change.emit()
	return nombre - ajoute

func retirer(objet: String, nombre: int) -> bool:
	if quantite(objet) < nombre:
		return false
	contenu[objet] -= nombre
	if contenu[objet] == 0:
		contenu.erase(objet)
	change.emit()
	return true

func quantite(objet: String) -> int:
	return contenu.get(objet, 0)`],
          ["scene.gd", `extends Node

var sac := Inventaire.new()

func _ready() -> void:
	sac.change.connect(func() -> void: print("Sac : ", sac.contenu))
	print("Reste : ", sac.ajouter("potion", 7))
	print("Reste : ", sac.ajouter("potion", 7))
	print("Retiré : ", sac.retirer("potion", 50))
	sac.ajouter("clé", 1)
	sac.ajouter("bois", 5)
	print("Reste : ", sac.ajouter("pierre", 2))
	print("Retiré : ", sac.retirer("clé", 1))`]
        ],
        reussite: "Le deuxième ajout laisse 4 potions dehors, le retrait de 50 est refusé, et les pierres ne rentrent pas.",
        doc: ["Dictionary", "classes/class_dictionary"]
      },
      {
        id: "grille-inventaire",
        titre: "Afficher l'inventaire en grille",
        duree: 30,
        but: "Créer une fenêtre qui se construit toute seule à partir des données.",
        notion: "GridContainer range ses enfants en colonnes. À chaque changement, on vide la grille et on la reconstruit : c'est simple, et suffisant pour quelques dizaines de cases.",
        arbre: `Fenetre : CanvasLayer, fenetre.gd
  Grille : GridContainer`,
        consignes: [
          "Crée un CanvasLayer avec un GridContainer de quatre colonnes.",
          "Écris une fonction afficher() qui reçoit un dictionnaire d'objets.",
          "Vide la grille, puis crée un bouton par objet avec son nom et sa quantité.",
          "Complète avec des cases vides et désactivées jusqu'à douze.",
          "Émets un signal objet_choisi quand on clique sur un objet.",
          "Ouvre et ferme la fenêtre avec Espace."
        ],
        indice: "queue_free() n'agit qu'à la fin de l'image. Retire d'abord l'enfant avec remove_child() pour que la grille soit vraiment vide.",
        solution: `extends CanvasLayer

signal objet_choisi(nom: String)

const CASES := 12

func _ready() -> void:
	$Grille.columns = 4
	objet_choisi.connect(func(nom: String) -> void: print("Choisi : ", nom))
	afficher({"potion": 3, "clé": 1})

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		visible = not visible

func afficher(contenu: Dictionary) -> void:
	for enfant in $Grille.get_children():
		$Grille.remove_child(enfant)
		enfant.queue_free()
	for nom: String in contenu:
		var bouton := creer_case("%s x%s" % [nom, contenu[nom]])
		bouton.pressed.connect(func() -> void: objet_choisi.emit(nom))
	for i in CASES - contenu.size():
		creer_case("").disabled = true

func creer_case(texte: String) -> Button:
	var bouton := Button.new()
	bouton.text = texte
	bouton.custom_minimum_size = Vector2(96, 64)
	$Grille.add_child(bouton)
	return bouton`,
        reussite: "La grille compte toujours douze cases, et chaque objet répond au clic.",
        doc: ["GridContainer", "classes/class_gridcontainer"]
      },
      {
        id: "effets-objets",
        titre: "Des objets aux effets variés",
        duree: 30,
        but: "Utiliser n'importe quel objet avec une seule ligne de code.",
        notion: "Chaque effet est une Resource avec une méthode appliquer(). Un objet possède une liste d'effets, à composer librement dans l'inspecteur.",
        arbre: `Heros : Node2D, heros.gd`,
        consignes: [
          "Crée une classe Effet qui étend Resource, avec une méthode appliquer() vide.",
          "Crée EffetSoin et EffetVitesse, qui étendent Effet.",
          "L'effet de vitesse doit s'arrêter tout seul après quelques secondes.",
          "Dans le héros, écris utiliser(), qui applique tous les effets d'une liste.",
          "Crée une « soupe magique » qui soigne et accélère, sans écrire de nouvelle classe."
        ],
        indice: "La méthode reçoit le héros en paramètre : appliquer(cible). L'effet modifie donc la cible, et le héros ne connaît aucun effet en particulier.",
        fichiers: [
          ["effet.gd", `class_name Effet
extends Resource

func appliquer(_cible: Node2D) -> void:
	pass`],
          ["effet_soin.gd", `class_name EffetSoin
extends Effet

@export var points: int = 5

func appliquer(cible: Node2D) -> void:
	cible.vie = mini(cible.vie + points, cible.vie_max)`],
          ["effet_vitesse.gd", `class_name EffetVitesse
extends Effet

@export var bonus: float = 100.0
@export var duree: float = 0.3

func appliquer(cible: Node2D) -> void:
	cible.vitesse += bonus
	await cible.get_tree().create_timer(duree).timeout
	if is_instance_valid(cible):
		cible.vitesse -= bonus`],
          ["heros.gd", `extends Node2D

@export var soupe_magique: Array[Effet] = [EffetSoin.new(), EffetVitesse.new()]

var vie_max: int = 10
var vie: int = 3
var vitesse: float = 200.0

func _ready() -> void:
	utiliser(soupe_magique)
	print("Vie : %s, vitesse : %s" % [vie, vitesse])
	await get_tree().create_timer(0.5).timeout
	print("Vitesse après l'effet : ", vitesse)

func utiliser(effets: Array[Effet]) -> void:
	for effet in effets:
		effet.appliquer(self)`]
        ],
        reussite: "La vie passe de 3 à 8, et la vitesse de 200 à 300, avant de revenir à 200.",
        doc: ["Ressources", "tutorials/scripting/resources"]
      },
      {
        id: "boutique-interface",
        titre: "Ouvrir une boutique",
        duree: 30,
        but: "Acheter et vendre des objets, avec des boutons toujours à jour.",
        notion: "L'interface demande, le magasin décide. Une seule fonction rafraichir() redessine tout après chaque action, ce qui évite les affichages faux.",
        arbre: `Boutique : Control, boutique.gd
  Argent : Label
  Liste : VBoxContainer`,
        consignes: [
          "Décris le stock dans un dictionnaire : prix et quantité de chaque article.",
          "Crée une ligne par article, avec un bouton Acheter.",
          "Désactive le bouton si l'article est épuisé ou trop cher.",
          "Après un achat, retire l'argent et une unité, puis rafraîchis.",
          "Ajoute la vente, à la moitié du prix."
        ],
        indice: "Dans une boucle, func() -> void: acheter(nom) garde bien le nom de son tour. Chaque bouton achète donc le bon article.",
        solution: `extends Control

var argent: int = 60
var stock := {
	"potion": {"prix": 15, "quantite": 3},
	"bouclier": {"prix": 40, "quantite": 1},
	"couronne": {"prix": 500, "quantite": 1},
}
var possede := {}

func _ready() -> void:
	rafraichir()

func rafraichir() -> void:
	$Argent.text = "Argent : %s" % argent
	for enfant in $Liste.get_children():
		$Liste.remove_child(enfant)
		enfant.queue_free()
	for nom: String in stock:
		var article: Dictionary = stock[nom]
		var achat := ajouter_bouton("Acheter %s (%s), reste %s" % [nom, article.prix, article.quantite])
		achat.disabled = article.quantite == 0 or article.prix > argent
		achat.pressed.connect(func() -> void: acheter(nom))
	for nom: String in possede:
		var vente := ajouter_bouton("Vendre %s (%s)" % [nom, stock[nom].prix / 2])
		vente.pressed.connect(func() -> void: vendre(nom))

func ajouter_bouton(texte: String) -> Button:
	var bouton := Button.new()
	bouton.text = texte
	$Liste.add_child(bouton)
	return bouton

func acheter(nom: String) -> void:
	argent -= stock[nom].prix
	stock[nom].quantite -= 1
	possede[nom] = possede.get(nom, 0) + 1
	rafraichir()

func vendre(nom: String) -> void:
	argent += stock[nom].prix / 2
	stock[nom].quantite += 1
	possede[nom] -= 1
	if possede[nom] == 0:
		possede.erase(nom)
	rafraichir()`,
        reussite: "Tu ne peux jamais avoir un argent négatif, et la couronne reste impossible à acheter.",
        doc: ["VBoxContainer", "classes/class_vboxcontainer"]
      },
      {
        id: "dialogue",
        titre: "Afficher un dialogue",
        duree: 30,
        but: "Faire parler un personnage, réplique par réplique, avec un texte qui s'écrit peu à peu.",
        notion: "Un dialogue est une liste de répliques. await transforme l'attente du joueur en une simple ligne de code.",
        arbre: `Dialogue : CanvasLayer, dialogue.gd
  Nom : Label
  Texte : RichTextLabel`,
        consignes: [
          "Crée la boîte de dialogue avec un Label pour le nom et un RichTextLabel pour le texte.",
          "Écris lancer(), qui reçoit un tableau de répliques.",
          "Fais apparaître chaque texte en animant visible_ratio de 0 à 1.",
          "Un appui pendant l'écriture affiche tout le texte, un appui après passe à la suite.",
          "Émets un signal termine et cache la boîte à la fin."
        ],
        indice: "Crée un signal suite, émis à chaque appui. La fonction attend alors avec « await suite ».",
        solution: `extends CanvasLayer

signal suite
signal termine

func _ready() -> void:
	hide()
	lancer([
		{"nom": "Mira", "texte": "Bienvenue au village !"},
		{"nom": "Mira", "texte": "Le pont est cassé. Tu peux nous aider ?"},
	])

func _process(_delta: float) -> void:
	if visible and Input.is_action_just_pressed("ui_accept"):
		suite.emit()

func lancer(repliques: Array) -> void:
	show()
	for replique: Dictionary in repliques:
		$Nom.text = replique.nom
		$Texte.text = replique.texte
		$Texte.visible_ratio = 0.0
		var tween := create_tween()
		tween.tween_property($Texte, "visible_ratio", 1.0, replique.texte.length() * 0.03)
		await suite
		if tween.is_running():
			tween.kill()
			$Texte.visible_ratio = 1.0
			await suite
	hide()
	termine.emit()`,
        reussite: "Le texte s'écrit lettre par lettre, et un joueur pressé peut tout passer sans rien casser.",
        doc: ["RichTextLabel", "classes/class_richtextlabel"]
      },
      {
        id: "choix-dialogue",
        titre: "Proposer des choix",
        duree: 35,
        but: "Créer une conversation dont la suite dépend des réponses.",
        notion: "Un dialogue à choix est un graphe : chaque passage a un nom, et chaque réponse mène à un autre passage. Tout le récit tient dans les données.",
        arbre: `Conversation : Control, conversation.gd
  Texte : Label
  Reponses : VBoxContainer`,
        consignes: [
          "Décris au moins quatre passages dans un dictionnaire : un texte et des réponses.",
          "Chaque réponse donne le nom du passage suivant.",
          "Écris montrer(), qui affiche un passage et crée ses boutons.",
          "Termine la conversation quand un passage n'a pas de réponse.",
          "Ajoute une condition : une réponse n'apparaît que si le joueur possède un objet."
        ],
        indice: "Une réponse peut avoir une clé facultative « condition ». reponse.get(\"condition\", \"\") renvoie un texte vide quand elle est absente.",
        solution: `extends Control

var sac: Array[String] = ["lettre"]
var passages := {
	"debut": {
		"texte": "Le garde te barre la route.",
		"reponses": [
			{"texte": "Je viens en ami.", "vers": "refus"},
			{"texte": "J'ai une lettre du roi.", "vers": "accueil", "condition": "lettre"},
			{"texte": "J'ai la couronne.", "vers": "accueil", "condition": "couronne"},
		],
	},
	"refus": {
		"texte": "« Tout le monde dit ça. »",
		"reponses": [{"texte": "Attends...", "vers": "debut"}],
	},
	"accueil": {"texte": "« Entre, et sois le bienvenu ! »", "reponses": []},
}

func _ready() -> void:
	montrer("debut")

func montrer(nom: String) -> void:
	var passage: Dictionary = passages[nom]
	$Texte.text = passage.texte
	for enfant in $Reponses.get_children():
		$Reponses.remove_child(enfant)
		enfant.queue_free()
	for reponse: Dictionary in passage.reponses:
		var condition: String = reponse.get("condition", "")
		if condition != "" and not sac.has(condition):
			continue
		var bouton := Button.new()
		bouton.text = reponse.texte
		bouton.pressed.connect(func() -> void: montrer(reponse.vers))
		$Reponses.add_child(bouton)`,
        reussite: "La réponse sur la lettre n'apparaît que si tu l'as, et la conversation peut revenir en arrière.",
        doc: ["Dictionary", "classes/class_dictionary"]
      },
      {
        id: "quetes",
        titre: "Suivre des quêtes",
        duree: 35,
        but: "Faire avancer des missions automatiquement, selon ce qui se passe dans le jeu.",
        notion: "Le journal reçoit des événements comme « vaincre, gobelin » et met à jour les quêtes concernées. Les ennemis et les objets ignorent tout des quêtes.",
        arbre: `Scene : Node, scene.gd`,
        consignes: [
          "Crée une classe Quete : titre, type d'événement, cible, nombre demandé et progression.",
          "Crée une classe Journal, avec la liste des quêtes en cours.",
          "Écris signaler(), qui reçoit un type et une cible.",
          "Fais avancer les bonnes quêtes et émets un signal quand l'une est terminée.",
          "Vérifie qu'une quête terminée n'avance plus."
        ],
        indice: "Affiche toujours la progression sous la forme « 2 sur 3 » : le joueur doit comprendre ce qu'il reste à faire.",
        fichiers: [
          ["quete.gd", `class_name Quete
extends RefCounted

var titre: String
var type: String
var cible: String
var nombre: int
var progres: int = 0

func _init(un_titre: String, un_type: String, une_cible: String, un_nombre: int) -> void:
	titre = un_titre
	type = un_type
	cible = une_cible
	nombre = un_nombre

func est_terminee() -> bool:
	return progres >= nombre`],
          ["journal.gd", `class_name Journal
extends RefCounted

signal quete_terminee(quete: Quete)

var quetes: Array[Quete] = []

func signaler(type: String, cible: String) -> void:
	for quete in quetes:
		if quete.est_terminee() or quete.type != type or quete.cible != cible:
			continue
		quete.progres += 1
		print("%s : %s sur %s" % [quete.titre, quete.progres, quete.nombre])
		if quete.est_terminee():
			quete_terminee.emit(quete)`],
          ["scene.gd", `extends Node

func _ready() -> void:
	var journal := Journal.new()
	journal.quete_terminee.connect(func(quete: Quete) -> void: print("Terminée : ", quete.titre))
	journal.quetes.append(Quete.new("Nettoyer la forêt", "vaincre", "gobelin", 2))
	journal.quetes.append(Quete.new("Cueillette", "ramasser", "herbe", 1))
	journal.signaler("vaincre", "gobelin")
	journal.signaler("vaincre", "dragon")
	journal.signaler("ramasser", "herbe")
	journal.signaler("vaincre", "gobelin")
	journal.signaler("vaincre", "gobelin")`]
        ],
        reussite: "Le dragon ne fait rien avancer, les deux quêtes se terminent, et le troisième gobelin ne compte plus.",
        doc: ["Les bases de GDScript", "tutorials/scripting/gdscript/gdscript_basics"]
      },
      {
        id: "fabrication",
        titre: "Fabriquer des objets",
        duree: 30,
        but: "Combiner des ressources pour créer un objet, sans jamais en perdre par erreur.",
        notion: "Une recette relie des ingrédients à un résultat. On vérifie d'abord tout, puis on retire tout : jamais les deux en même temps.",
        arbre: `Atelier : Node, atelier.gd`,
        consignes: [
          "Décris trois recettes dans un dictionnaire, dont une qui utilise le résultat d'une autre.",
          "Écris peut_fabriquer(), qui vérifie tous les ingrédients.",
          "Écris fabriquer(), qui ne change rien si la vérification échoue.",
          "Écris une fonction qui liste ce qui manque pour une recette.",
          "Teste une recette impossible et vérifie que le sac n'a pas bougé."
        ],
        indice: "Si tu retires les ingrédients pendant la vérification, un échec au troisième ingrédient fait perdre les deux premiers.",
        solution: `extends Node

var sac := {"bois": 5, "fer": 2}
var recettes := {
	"planche": {"bois": 2},
	"épée": {"planche": 1, "fer": 2},
	"armure": {"fer": 8, "cuir": 3},
}

func _ready() -> void:
	print("Armure : ", fabriquer("armure"), ", il manque ", manquants("armure"))
	print("Planche : ", fabriquer("planche"))
	print("Épée : ", fabriquer("épée"))
	print(sac)

func manquants(objet: String) -> Dictionary:
	var liste := {}
	for ingredient: String in recettes[objet]:
		var manque: int = recettes[objet][ingredient] - sac.get(ingredient, 0)
		if manque > 0:
			liste[ingredient] = manque
	return liste

func peut_fabriquer(objet: String) -> bool:
	return manquants(objet).is_empty()

func fabriquer(objet: String) -> bool:
	if not peut_fabriquer(objet):
		return false
	for ingredient: String in recettes[objet]:
		sac[ingredient] -= recettes[objet][ingredient]
	sac[objet] = sac.get(objet, 0) + 1
	return true`,
        reussite: "L'armure est refusée sans toucher au sac, puis tu fabriques une planche et enfin l'épée.",
        doc: ["Dictionary", "classes/class_dictionary"]
      },
      {
        id: "projet-village",
        projet: true,
        titre: "Le village et ses habitants",
        duree: 360,
        but: "Ajouter à ton monde un village avec des personnages, une boutique, un sac et des quêtes.",
        notion: "Les nouveaux systèmes se branchent sur Evenements. Le journal de quêtes écoute déjà « ennemi_vaincu », que tes ennemis émettent depuis le premier projet de ce jeu.",
        globaux: { Sac: "sac.gd", Quetes: "quetes.gd" },
        actions: ["courir", "ruee", "attaquer", "tirer", "interagir", "inventaire"],
        arbre: `Village : Node2D, salle.gd
  Sol : StaticBody2D
    Image : ColorRect
    CollisionShape2D : CollisionShape2D
  Entrees : Node2D
    Depart : Marker2D
  Mira : personnage.tscn
  Herbe : objet_au_sol.tscn
  Joueur : joueur.tscn
  Interface : interface.tscn
  Dialogue : dialogue.tscn
  FenetreSac : fenetre_sac.tscn

Personnage : Area2D, personnage.gd
  Image : Sprite2D
  CollisionShape2D : CollisionShape2D

ObjetAuSol : Area2D, objet_au_sol.gd
  Image : Sprite2D
  CollisionShape2D : CollisionShape2D

Dialogue : CanvasLayer, dialogue.gd, groupe dialogue
  Nom : Label
  Texte : RichTextLabel
  Reponses : VBoxContainer

FenetreSac : CanvasLayer, fenetre_sac.gd
  Grille : GridContainer`,
        consignes: [
          "Crée le script global Sac, avec les règles de ton inventaire et un signal change.",
          "Crée la classe FicheObjet, puis une scène ObjetAuSol qui ajoute sa fiche au sac et ne réapparaît pas.",
          "Affiche le sac dans une grille, ouverte avec la touche « inventaire ». Cliquer sur une potion soigne le héros.",
          "Crée le script global Quetes, qui écoute les ennemis vaincus et les objets ramassés.",
          "Crée une boîte de dialogue avec texte progressif et réponses, qui met le jeu en pause.",
          "Crée la scène Personnage : la touche « interagir » lance sa conversation quand le héros est proche.",
          "Fais donner une quête par un personnage, avec une phrase différente avant, pendant et après.",
          "Ajoute un marchand qui vend au moins cinq objets, avec les pièces de Partie.",
          "Ajoute un atelier avec trois recettes utiles pour le donjon.",
          "Écris trois quêtes qui font visiter toutes les salles de ton monde."
        ],
        indice: "Pendant la pause, la boîte de dialogue doit continuer à marcher : donne-lui le mode de traitement Always. Écris les conversations dans des fichiers de données dès que tu en as plus de cinq.",
        fichiers: [
          ["fiche_objet.gd", `class_name FicheObjet
extends Resource

@export var nom: String = "herbe"
@export var prix: int = 5
@export var soin: int = 1
@export var image: Texture2D
@export_multiline var description: String = ""`],
          ["sac.gd", `extends Node

signal change
signal objet_ajoute(nom: String)

const PLACES := 12

# Relie le nom de chaque objet à sa quantité et à sa fiche.
var contenu: Dictionary = {}
var fiches: Dictionary = {}

func ajouter(fiche: FicheObjet, nombre: int = 1) -> bool:
	if not contenu.has(fiche.nom) and contenu.size() == PLACES:
		return false
	fiches[fiche.nom] = fiche
	contenu[fiche.nom] = contenu.get(fiche.nom, 0) + nombre
	change.emit()
	objet_ajoute.emit(fiche.nom)
	return true

func retirer(nom: String, nombre: int = 1) -> bool:
	if contenu.get(nom, 0) < nombre:
		return false
	contenu[nom] -= nombre
	if contenu[nom] == 0:
		contenu.erase(nom)
	change.emit()
	return true

func utiliser(nom: String, joueur: Joueur) -> void:
	var fiche: FicheObjet = fiches[nom]
	if fiche.soin > 0 and joueur.sante.vie < joueur.sante.maximum and retirer(nom):
		joueur.sante.soigner(fiche.soin)

func acheter(fiche: FicheObjet) -> bool:
	if not contenu.has(fiche.nom) and contenu.size() == PLACES:
		return false
	return Partie.depenser(fiche.prix) and ajouter(fiche)`],
          ["quetes.gd", `extends Node

signal change

var quetes: Dictionary = {}

func _ready() -> void:
	Evenements.ennemi_vaincu.connect(func(nom: String) -> void: signaler("vaincre", nom))
	Sac.objet_ajoute.connect(func(nom: String) -> void: signaler("ramasser", nom))

func commencer(id: String, quete: Dictionary) -> void:
	if quetes.has(id):
		return
	quetes[id] = quete.merged({"progres": 0, "rendue": false})
	Evenements.message.emit("Nouvelle quête : " + quete.titre)
	change.emit()

func etat(id: String) -> String:
	if not quetes.has(id):
		return "nouvelle"
	if quetes[id].rendue:
		return "finie"
	return "prete" if quetes[id].progres >= quetes[id].nombre else "en_cours"

func rendre(id: String) -> void:
	if etat(id) == "prete":
		quetes[id].rendue = true
		Partie.gagner_pieces(quetes[id].recompense)
		change.emit()

func signaler(type: String, cible: String) -> void:
	for id: String in quetes:
		var quete: Dictionary = quetes[id]
		if etat(id) == "en_cours" and quete.type == type and quete.cible == cible:
			quete.progres += 1
			Evenements.message.emit("%s : %s sur %s" % [quete.titre, quete.progres, quete.nombre])
			change.emit()`],
          ["objet_au_sol.gd", `extends Area2D

@export var fiche: FicheObjet

func _ready() -> void:
	if fiche == null:
		fiche = FicheObjet.new()
	if Voyage.est_fait(Voyage.identifiant(self)):
		queue_free()
		return
	if fiche.image:
		$Image.texture = fiche.image
	body_entered.connect(_sur_contact)

func _sur_contact(corps: Node2D) -> void:
	if corps is Joueur and Sac.ajouter(fiche):
		Voyage.marquer(Voyage.identifiant(self))
		queue_free()`],
          ["dialogue.gd", `extends CanvasLayer

signal suite
signal reponse_choisie(index: int)

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	hide()

func _process(_delta: float) -> void:
	if visible and Input.is_action_just_pressed("ui_accept"):
		suite.emit()

# Affiche les répliques, puis les réponses. Renvoie le numéro choisi, ou -1.
func parler(nom: String, repliques: Array, reponses: Array = []) -> int:
	get_tree().paused = true
	show()
	$Nom.text = nom
	for texte: String in repliques:
		await ecrire(texte)
	var choix := -1
	if not reponses.is_empty():
		choix = await demander(reponses)
	hide()
	get_tree().paused = false
	return choix

func ecrire(texte: String) -> void:
	$Texte.text = texte
	$Texte.visible_ratio = 0.0
	var tween := create_tween()
	tween.tween_property($Texte, "visible_ratio", 1.0, texte.length() * 0.03)
	await suite
	if tween.is_running():
		tween.kill()
		$Texte.visible_ratio = 1.0
		await suite

func demander(reponses: Array) -> int:
	for i in reponses.size():
		var bouton := Button.new()
		bouton.text = reponses[i]
		bouton.pressed.connect(func() -> void: reponse_choisie.emit(i))
		$Reponses.add_child(bouton)
	$Reponses.get_child(0).grab_focus()
	var choix: int = await reponse_choisie
	for bouton in $Reponses.get_children():
		bouton.queue_free()
	return choix`],
          ["personnage.gd", `extends Area2D

const QUETE := "herbes"

@export var nom: String = "Mira"

var en_conversation: bool = false

func _process(_delta: float) -> void:
	if en_conversation or not Input.is_action_just_pressed("interagir"):
		return
	for corps in get_overlapping_bodies():
		if corps is Joueur:
			converser()

func converser() -> void:
	en_conversation = true
	var boite := get_tree().get_first_node_in_group("dialogue")
	match Quetes.etat(QUETE):
		"nouvelle":
			var choix: int = await boite.parler(nom, ["Je manque d'herbes.", "Tu m'en rapportes une ?"], ["Oui", "Plus tard"])
			if choix == 0:
				Quetes.commencer(QUETE, {
					"titre": "Des herbes pour Mira", "type": "ramasser",
					"cible": "herbe", "nombre": 1, "recompense": 20,
				})
		"en_cours":
			await boite.parler(nom, ["Les herbes poussent près de l'eau."])
		"prete":
			await boite.parler(nom, ["Merci ! Voilà pour toi."])
			Quetes.rendre(QUETE)
		"finie":
			await boite.parler(nom, ["Bonne route !"])
	en_conversation = false`],
          ["fenetre_sac.gd", `extends CanvasLayer

func _ready() -> void:
	hide()
	Sac.change.connect(rafraichir)
	rafraichir()

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("inventaire"):
		visible = not visible

func rafraichir() -> void:
	for enfant in $Grille.get_children():
		$Grille.remove_child(enfant)
		enfant.queue_free()
	for nom: String in Sac.contenu:
		var bouton := Button.new()
		bouton.text = "%s x%s" % [nom, Sac.contenu[nom]]
		bouton.tooltip_text = Sac.fiches[nom].description
		bouton.pressed.connect(func() -> void: Sac.utiliser(nom, get_tree().get_first_node_in_group("joueur")))
		$Grille.add_child(bouton)`]
        ],
        reussite: "Tu acceptes une quête, tu la termines dans une autre salle, et le village réagit à ce que tu as fait.",
        bonus: "Donne à un personnage un secret, révélé seulement si toutes les autres quêtes sont finies.",
        doc: ["RichTextLabel", "classes/class_richtextlabel"]
      }
    ]
  },
  {
    id: "finitions",
    titre: "Soigner et sauvegarder",
    resume: "Pause, réglages, sauvegarde, effets et langues.",
    exercices: [
      {
        id: "menu-pause",
        titre: "Mettre le jeu en pause",
        duree: 20,
        but: "Ouvrir un menu avec Échap, sans que le jeu continue derrière.",
        notion: "process_mode décide si un nœud tourne pendant la pause. Le menu reste actif, tandis que le reste de la scène s'arrête.",
        arbre: `Scene : Node2D
  MenuPause : CanvasLayer, menu_pause.gd
    Reprendre : Button
    Quitter : Button`,
        consignes: [
          "Crée une scène MenuPause avec deux boutons, cachée au départ.",
          "Règle son process_mode sur Always.",
          "Ouvre et ferme le menu avec ui_cancel, la touche Échap.",
          "Garde la visibilité et la pause ensemble, dans une seule fonction.",
          "Donne le focus au premier bouton, pour jouer au clavier ou à la manette."
        ],
        indice: "Si tu quittes vers le menu principal, enlève la pause avant de changer de scène, sinon la nouvelle scène démarre figée.",
        solution: `extends CanvasLayer

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	$Reprendre.pressed.connect(basculer.bind(false))
	$Quitter.pressed.connect(func() -> void: get_tree().quit())
	basculer(false)

func _unhandled_input(evenement: InputEvent) -> void:
	if evenement.is_action_pressed("ui_cancel"):
		basculer(not visible)

func basculer(ouvert: bool) -> void:
	visible = ouvert
	get_tree().paused = ouvert
	if ouvert:
		$Reprendre.grab_focus()`,
        reussite: "Tout se fige à l'ouverture, et le menu s'utilise entièrement au clavier.",
        doc: ["Mettre un jeu en pause", "tutorials/scripting/pausing_games"]
      },
      {
        id: "volume",
        titre: "Régler le volume",
        duree: 30,
        but: "Créer des curseurs séparés pour la musique et les effets, retenus d'une partie à l'autre.",
        notion: "Chaque son passe par un bus audio. L'oreille ne perçoit pas les décibels de façon régulière, donc linear_to_db() convertit la valeur du curseur.",
        arbre: `Options : Control, options.gd
  Musique : HSlider
  Effets : HSlider`,
        consignes: [
          "Dans l'onglet Audio, crée deux bus : Musique et Effets.",
          "Ajoute un AudioStreamPlayer par bus et choisis le bus dans l'inspecteur.",
          "Crée deux curseurs, de 0 à 1 avec un pas de 0.05.",
          "Applique la valeur avec AudioServer, et coupe le bus à zéro.",
          "Enregistre les réglages dans un ConfigFile et recharge-les au lancement."
        ],
        indice: "AudioServer.get_bus_index(\"Musique\") donne le numéro du bus, ou -1 si le nom est mal écrit.",
        solution: `extends Control

const FICHIER := "user://options.cfg"

var config := ConfigFile.new()

func _ready() -> void:
	config.load(FICHIER)
	for curseur: HSlider in [$Musique, $Effets]:
		curseur.max_value = 1.0
		curseur.step = 0.05
		curseur.value = config.get_value("volume", curseur.name, 0.8)
		appliquer(curseur.value, curseur.name)
		curseur.value_changed.connect(_sur_changement.bind(curseur.name))

func _sur_changement(valeur: float, bus: String) -> void:
	appliquer(valeur, bus)
	config.set_value("volume", bus, valeur)
	config.save(FICHIER)

func appliquer(valeur: float, bus: String) -> void:
	var numero := AudioServer.get_bus_index(bus)
	if numero == -1:
		push_warning("Bus audio introuvable : " + bus)
		return
	AudioServer.set_bus_volume_db(numero, linear_to_db(valeur))
	AudioServer.set_bus_mute(numero, valeur == 0)`,
        reussite: "Les deux curseurs agissent séparément, et tes réglages sont toujours là après un redémarrage.",
        doc: ["Bus audio", "tutorials/audio/audio_buses"]
      },
      {
        id: "fondu",
        titre: "Changer de scène en fondu",
        duree: 25,
        but: "Assombrir l'écran, changer de scène, puis l'éclaircir.",
        notion: "Le fondu doit survivre au changement de scène : c'est donc un script global. Il peut créer ses propres nœuds par le code.",
        globaux: { Fondu: "fondu.gd" },
        arbre: `Scene : Node2D, scene.gd`,
        consignes: [
          "Crée le script global Fondu, qui étend CanvasLayer, avec une valeur layer élevée.",
          "Dans _ready(), crée un ColorRect noir et transparent qui couvre l'écran.",
          "Écris changer_de_scene() : noircir, attendre, changer, éclaircir.",
          "Ignore les demandes reçues pendant une transition.",
          "Bloque les clics pendant le fondu, et seulement à ce moment-là."
        ],
        indice: "set_anchors_preset(Control.PRESET_FULL_RECT) étire un Control sur tout l'écran. mouse_filter décide s'il arrête les clics.",
        fichiers: [
          ["fondu.gd", `extends CanvasLayer

var voile := ColorRect.new()
var en_cours: bool = false

func _ready() -> void:
	layer = 100
	process_mode = Node.PROCESS_MODE_ALWAYS
	voile.color = Color.BLACK
	voile.modulate.a = 0.0
	voile.mouse_filter = Control.MOUSE_FILTER_IGNORE
	voile.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(voile)

func changer_de_scene(chemin: String) -> void:
	if en_cours:
		return
	en_cours = true
	voile.mouse_filter = Control.MOUSE_FILTER_STOP
	await animer(1.0)
	get_tree().change_scene_to_file(chemin)
	await animer(0.0)
	voile.mouse_filter = Control.MOUSE_FILTER_IGNORE
	en_cours = false

func animer(opacite: float) -> void:
	var tween := create_tween()
	tween.tween_property(voile, "modulate:a", opacite, 0.3)
	await tween.finished`],
          ["scene.gd", `extends Node2D

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		Fondu.changer_de_scene("res://scene.tscn")`]
        ],
        reussite: "La transition est fluide, et appuyer dix fois de suite ne lance qu'un seul changement.",
        doc: ["CanvasLayer", "classes/class_canvaslayer"]
      },
      {
        id: "sauvegarde-json",
        titre: "Sauvegarder toute une partie",
        duree: 40,
        but: "Enregistrer et relire un état complexe, même si le fichier est ancien ou abîmé.",
        notion: "On rassemble l'état dans un dictionnaire, puis on l'écrit en JSON. Un numéro de version permet de lire les anciennes sauvegardes quand ton jeu évolue.",
        arbre: `Scene : Node, scene.gd`,
        consignes: [
          "Écris une fonction qui range l'état du jeu dans un dictionnaire, avec un numéro de version.",
          "Enregistre-le en JSON avec FileAccess.",
          "À la lecture, vérifie que le fichier existe et qu'il est valide.",
          "Complète les valeurs absentes avec des valeurs par défaut.",
          "Abîme le fichier à la main : le jeu doit repartir proprement, sans planter."
        ],
        indice: "JSON ne connaît que les nombres à virgule, les textes, les listes et les dictionnaires. Un Vector2 se sauvegarde donc en deux nombres, et un entier se reconvertit avec int().",
        solution: `extends Node

const FICHIER := "user://partie.json"
const VERSION := 2

func _ready() -> void:
	sauvegarder({"pieces": 42, "position": Vector2(120, 80), "cles": ["rouillée"]})
	print("Lecture : ", charger())
	ecrire('{"version": 1, "pieces": 7}')
	print("Ancienne version : ", charger())
	ecrire("ceci n'est pas du JSON")
	print("Fichier abîmé : ", charger())

func etat_par_defaut() -> Dictionary:
	return {"pieces": 0, "position": Vector2.ZERO, "cles": []}

func sauvegarder(etat: Dictionary) -> void:
	ecrire(JSON.stringify({
		"version": VERSION,
		"pieces": etat.pieces,
		"position": [etat.position.x, etat.position.y],
		"cles": etat.cles,
	}))

func ecrire(texte: String) -> void:
	var fichier := FileAccess.open(FICHIER, FileAccess.WRITE)
	if fichier == null:
		push_warning("Sauvegarde impossible")
		return
	fichier.store_string(texte)

func charger() -> Dictionary:
	var etat := etat_par_defaut()
	if not FileAccess.file_exists(FICHIER):
		return etat
	var json := JSON.new()
	if json.parse(FileAccess.get_file_as_string(FICHIER)) != OK or not json.data is Dictionary:
		push_warning("Sauvegarde illisible, nouvelle partie")
		return etat
	var lu: Dictionary = json.data
	etat.pieces = int(lu.get("pieces", 0))
	etat.cles = lu.get("cles", [])
	var coordonnees: Array = lu.get("position", [0, 0])
	etat.position = Vector2(coordonnees[0], coordonnees[1])
	return etat`,
        reussite: "Les trois lectures fonctionnent : partie complète, ancienne version, puis valeurs par défaut pour le fichier abîmé.",
        doc: ["Sauvegarder des parties", "tutorials/io/saving_games"]
      },
      {
        id: "particules",
        titre: "Ajouter des particules",
        duree: 25,
        but: "Créer une explosion réutilisable qui se nettoie toute seule.",
        notion: "Un émetteur lance beaucoup de petites images à partir de quelques réglages. En mode One Shot, il ne tire qu'une seule fois.",
        arbre: `Scene : Node2D, scene.gd

Explosion : CPUParticles2D, explosion.gd`,
        consignes: [
          "Crée une scène Explosion avec un CPUParticles2D.",
          "Règle One Shot, Explosiveness à 1, une vitesse initiale et une gravité.",
          "Fais diminuer la taille des particules avec une courbe.",
          "Lance l'émission dans _ready() et supprime la scène à la fin.",
          "Fais apparaître une explosion à chaque appui, sous la souris.",
          "Crée deux variantes : une poussière d'atterrissage et une gerbe de pièces."
        ],
        indice: "Le signal finished est émis quand toutes les particules ont disparu.",
        fichiers: [
          ["explosion.gd", `extends CPUParticles2D

func _ready() -> void:
	one_shot = true
	explosiveness = 1.0
	amount = 24
	lifetime = 0.6
	spread = 180.0
	initial_velocity_min = 120.0
	initial_velocity_max = 260.0
	scale_amount_min = 3.0
	scale_amount_max = 6.0
	color = Color.ORANGE
	finished.connect(queue_free)
	emitting = true`],
          ["scene.gd", `extends Node2D

const EXPLOSION := preload("res://explosion.tscn")

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		var explosion := EXPLOSION.instantiate()
		explosion.position = get_global_mouse_position()
		add_child(explosion)`]
        ],
        reussite: "Tu peux enchaîner cinquante explosions, et l'arbre distant est vide à la fin.",
        doc: ["CPUParticles2D", "classes/class_cpuparticles2d"]
      },
      {
        id: "shader",
        titre: "Écrire ton premier shader",
        duree: 40,
        but: "Faire clignoter un personnage en blanc quand il est touché.",
        notion: "Un shader est un petit programme qui calcule la couleur de chaque pixel. uniform crée un réglage que GDScript peut changer.",
        arbre: `Cible : Sprite2D, cible.gd`,
        consignes: [
          "Crée un fichier eclat.gdshader de type canvas_item.",
          "Dans fragment(), mélange la couleur de l'image avec du blanc.",
          "Contrôle ce mélange avec un uniform nommé force, entre 0 et 1.",
          "Crée un ShaderMaterial dans le script et applique-le au Sprite2D.",
          "À chaque appui, anime force de 1 à 0 avec un Tween.",
          "Rends l'effet indépendant pour chaque personnage."
        ],
        indice: "Ne change que la partie rgb de COLOR, sinon les pixels transparents deviennent blancs aussi. Un matériau partagé fait clignoter tout le monde : crée-en un par personnage.",
        fichiers: [
          ["eclat.gdshader", `shader_type canvas_item;

uniform float force : hint_range(0.0, 1.0) = 0.0;

void fragment() {
	COLOR.rgb = mix(COLOR.rgb, vec3(1.0), force);
}`],
          ["cible.gd", `extends Sprite2D

func _ready() -> void:
	var materiau := ShaderMaterial.new()
	materiau.shader = preload("res://eclat.gdshader")
	material = materiau

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		clignoter()

func clignoter() -> void:
	material.set_shader_parameter("force", 1.0)
	var tween := create_tween()
	tween.tween_property(material, "shader_parameter/force", 0.0, 0.25)`]
        ],
        reussite: "Le personnage devient blanc puis retrouve ses couleurs, et ses contours restent transparents.",
        doc: ["Ton premier shader 2D", "tutorials/shaders/your_first_shader/your_first_2d_shader"]
      },
      {
        id: "touches",
        titre: "Laisser choisir les touches",
        duree: 35,
        but: "Permettre au joueur de changer une touche et retenir son choix.",
        notion: "InputMap contient toutes les actions et peut être modifié pendant le jeu. Des touches réglables rendent ton jeu jouable par bien plus de monde.",
        actions: ["attaquer"],
        arbre: `Touche : Button, touche.gd`,
        consignes: [
          "Crée un bouton qui affiche la touche actuelle d'une action.",
          "Au clic, affiche « Appuie sur une touche » et attends.",
          "À l'appui suivant, remplace l'ancienne touche dans InputMap.",
          "Annule si le joueur appuie sur Échap.",
          "Enregistre le choix dans un ConfigFile et applique-le au lancement."
        ],
        indice: "accept_event() empêche la touche choisie d'activer aussi le bouton. Un InputEvent peut être enregistré tel quel dans un ConfigFile.",
        solution: `extends Button

const FICHIER := "user://touches.cfg"

@export var action: String = "attaquer"

var en_attente: bool = false
var config := ConfigFile.new()

func _ready() -> void:
	config.load(FICHIER)
	var choix: InputEvent = config.get_value("touches", action, null)
	if choix:
		remplacer(choix)
	pressed.connect(_commencer)
	afficher()

func _commencer() -> void:
	en_attente = true
	text = "Appuie sur une touche"

func _input(evenement: InputEvent) -> void:
	if not en_attente or not evenement is InputEventKey or not evenement.pressed:
		return
	accept_event()
	en_attente = false
	if evenement.keycode != KEY_ESCAPE:
		remplacer(evenement)
		config.load(FICHIER)
		config.set_value("touches", action, evenement)
		config.save(FICHIER)
	afficher()

func remplacer(evenement: InputEvent) -> void:
	InputMap.action_erase_events(action)
	InputMap.action_add_event(action, evenement)

func afficher() -> void:
	var evenements := InputMap.action_get_events(action)
	text = action + " : " + (evenements[0].as_text() if evenements else "aucune")`,
        reussite: "La nouvelle touche marche tout de suite, et encore après un redémarrage.",
        doc: ["InputMap", "classes/class_inputmap"]
      },
      {
        id: "traduction",
        titre: "Traduire ton jeu",
        duree: 25,
        but: "Afficher le jeu en français ou en anglais, et changer de langue sans redémarrer.",
        notion: "Le code utilise des clés au lieu de phrases. tr() cherche la bonne phrase selon la langue, et les Label traduisent leur texte tout seuls.",
        arbre: `Scene : Node, scene.gd
  Titre : Label
  Langue : Button`,
        consignes: [
          "Choisis des clés claires, comme MENU_JOUER ou PIECES_RESTANTES.",
          "Pour t'entraîner, crée les traductions par le code avec la classe Translation.",
          "Mets une clé dans le texte d'un Label et observe.",
          "Ajoute un bouton qui passe d'une langue à l'autre.",
          "Refais la même chose avec un fichier CSV importé, plus pratique pour un vrai jeu."
        ],
        indice: "Pour une phrase avec un nombre, traduis d'abord et remplis ensuite : tr(\"PIECES_RESTANTES\") % 3.",
        solution: `extends Node

var textes := {
	"fr": {"BIENVENUE": "Bienvenue !", "PIECES_RESTANTES": "Encore %s pièces"},
	"en": {"BIENVENUE": "Welcome!", "PIECES_RESTANTES": "%s coins left"},
}

func _ready() -> void:
	for langue: String in textes:
		var traduction := Translation.new()
		traduction.locale = langue
		for cle: String in textes[langue]:
			traduction.add_message(cle, textes[langue][cle])
		TranslationServer.add_translation(traduction)
	$Titre.text = "BIENVENUE"
	$Langue.pressed.connect(_changer_de_langue)
	TranslationServer.set_locale("fr")
	annoncer()

func _changer_de_langue() -> void:
	var francais := TranslationServer.get_locale().begins_with("fr")
	TranslationServer.set_locale("en" if francais else "fr")
	annoncer()

func annoncer() -> void:
	print(tr("BIENVENUE"), " ", tr("PIECES_RESTANTES") % 3)`,
        reussite: "Un clic change tous les textes d'un coup, y compris la phrase avec un nombre.",
        doc: ["Internationaliser les jeux", "tutorials/i18n/internationalizing_games"]
      },
      {
        id: "projet-finitions",
        projet: true,
        titre: "Un jeu qui a l'air fini",
        duree: 360,
        but: "Donner à ton grand jeu un écran titre, une pause, des options, une sauvegarde et de beaux effets.",
        notion: "Chaque système sait déjà décrire son état : Partie, Sac, Quetes et Voyage. La sauvegarde se contente de les rassembler.",
        globaux: { Fondu: "fondu.gd", Sauvegarde: "sauvegarde.gd" },
        actions: ["courir", "ruee", "attaquer", "tirer", "interagir", "inventaire"],
        arbre: `MenuTitre : Control, menu_titre.gd
  Continuer : Button
  Nouvelle : Button
  Quitter : Button

MenuPause : CanvasLayer, menu_pause.gd
  Reprendre : Button
  Titre : Button`,
        consignes: [
          "Crée l'écran titre : Continuer, Nouvelle partie, Options et Quitter. Continuer est désactivé sans sauvegarde.",
          "Ajoute un fondu à tous les changements de scène, y compris dans Voyage.",
          "Crée le script global Sauvegarde, qui rassemble l'état des quatre scripts globaux.",
          "Sauvegarde automatiquement à chaque feu de camp, et recharge au bon feu.",
          "Ajoute le menu de pause dans toutes les salles.",
          "Crée la page d'options : volumes, touches, langue, et secousses de caméra à désactiver.",
          "Ajoute une musique par région, et un son pour chaque action du héros.",
          "Ajoute les particules et l'éclat blanc sur les coups.",
          "Remplace tous les textes du jeu par des clés de traduction.",
          "Essaie de casser ta sauvegarde : fichier vide, fichier abîmé, ou jeu fermé en plein combat."
        ],
        indice: "Une fiche d'objet se sauvegarde par son chemin, avec resource_path, et se recharge avec load(). Enregistre toujours des noms et des nombres, jamais des nœuds.",
        fichiers: [
          ["sauvegarde.gd", `extends Node

const VERSION := 1

var chemin: String = "user://partie.json"

func existe() -> bool:
	return FileAccess.file_exists(chemin)

func enregistrer() -> void:
	var fiches := {}
	for nom: String in Sac.contenu:
		fiches[nom] = Sac.fiches[nom].resource_path
	var fichier := FileAccess.open(chemin, FileAccess.WRITE)
	if fichier == null:
		push_warning("Sauvegarde impossible")
		return
	fichier.store_string(JSON.stringify({
		"version": VERSION,
		"pieces": Partie.pieces,
		"sac": Sac.contenu,
		"fiches": fiches,
		"quetes": Quetes.quetes,
		"faits": Voyage.faits,
		"scene": Voyage.scene_controle,
		"point": [Voyage.point_controle.x, Voyage.point_controle.y],
	}))
	Evenements.message.emit("Partie sauvegardée")

func charger() -> bool:
	var json := JSON.new()
	if not existe() or json.parse(FileAccess.get_file_as_string(chemin)) != OK:
		return false
	if not json.data is Dictionary or not json.data.has("scene"):
		return false
	var lu: Dictionary = json.data
	Partie.pieces = int(lu.get("pieces", 0))
	Quetes.quetes = lu.get("quetes", {})
	Voyage.faits = lu.get("faits", {})
	Voyage.scene_controle = lu.scene
	Voyage.point_controle = Vector2(lu.point[0], lu.point[1])
	Sac.contenu = {}
	for nom: String in lu.get("sac", {}):
		var chemin_fiche: String = lu.fiches.get(nom, "")
		if ResourceLoader.exists(chemin_fiche):
			Sac.fiches[nom] = load(chemin_fiche)
			Sac.contenu[nom] = int(lu.sac[nom])
	return true

func effacer() -> void:
	if existe():
		DirAccess.remove_absolute(chemin)
	Partie.pieces = 0
	Quetes.quetes = {}
	Sac.contenu = {}
	Voyage.faits = {}
	Voyage.scene_controle = ""
	Voyage.entree = "Depart"`],
          ["fondu.gd", `extends CanvasLayer

var voile := ColorRect.new()
var en_cours: bool = false

func _ready() -> void:
	layer = 100
	process_mode = Node.PROCESS_MODE_ALWAYS
	voile.color = Color.BLACK
	voile.modulate.a = 0.0
	voile.mouse_filter = Control.MOUSE_FILTER_IGNORE
	voile.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(voile)

func changer_de_scene(chemin: String) -> void:
	if en_cours:
		return
	en_cours = true
	voile.mouse_filter = Control.MOUSE_FILTER_STOP
	await animer(1.0)
	get_tree().paused = false
	get_tree().change_scene_to_file(chemin)
	await animer(0.0)
	voile.mouse_filter = Control.MOUSE_FILTER_IGNORE
	en_cours = false

func animer(opacite: float) -> void:
	var tween := create_tween()
	tween.tween_property(voile, "modulate:a", opacite, 0.3)
	await tween.finished`],
          ["voyage.gd", `extends Node

var entree: String = "Depart"
var scene_controle: String = ""
var point_controle: Vector2
var retour_au_feu: bool = false
var faits: Dictionary = {}

func aller(scene: String, nom_entree: String) -> void:
	entree = nom_entree
	Fondu.changer_de_scene(scene)

func enregistrer(noeud: Node2D) -> void:
	scene_controle = get_tree().current_scene.scene_file_path
	point_controle = noeud.global_position
	Sauvegarde.enregistrer()

func revenir_au_feu() -> void:
	if scene_controle == "":
		Fondu.changer_de_scene(get_tree().current_scene.scene_file_path)
		return
	retour_au_feu = true
	Fondu.changer_de_scene(scene_controle)

func point_arrivee(entrees: Node2D) -> Vector2:
	if retour_au_feu:
		retour_au_feu = false
		return point_controle
	return entrees.get_node(entree).global_position

func identifiant(noeud: Node) -> String:
	return "%s:%s" % [noeud.owner.scene_file_path, noeud.name]

func est_fait(cle: String) -> bool:
	return faits.has(cle)

func marquer(cle: String) -> void:
	faits[cle] = true`],
          ["menu_titre.gd", `extends Control

const PREMIERE_SALLE := "res://village.tscn"

func _ready() -> void:
	$Continuer.disabled = not Sauvegarde.existe()
	$Continuer.pressed.connect(_continuer)
	$Nouvelle.pressed.connect(_nouvelle_partie)
	$Quitter.pressed.connect(func() -> void: get_tree().quit())

func _continuer() -> void:
	if Sauvegarde.charger():
		Voyage.revenir_au_feu()
	else:
		$Continuer.text = "Sauvegarde illisible"
		$Continuer.disabled = true

func _nouvelle_partie() -> void:
	Sauvegarde.effacer()
	Voyage.aller(PREMIERE_SALLE, "Depart")`],
          ["menu_pause.gd", `extends CanvasLayer

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	$Reprendre.pressed.connect(basculer.bind(false))
	$Titre.pressed.connect(func() -> void: Fondu.changer_de_scene("res://menu_titre.tscn"))
	hide()

func _unhandled_input(evenement: InputEvent) -> void:
	# Un dialogue met déjà le jeu en pause : dans ce cas, le menu reste fermé.
	if evenement.is_action_pressed("ui_cancel") and (visible or not get_tree().paused):
		basculer(not visible)

func basculer(ouvert: bool) -> void:
	visible = ouvert
	get_tree().paused = ouvert
	if ouvert:
		$Reprendre.grab_focus()`]
        ],
        reussite: "Quelqu'un qui découvre le jeu peut le lancer, le régler, jouer, quitter et reprendre sans ton aide.",
        bonus: "Propose trois emplacements de sauvegarde, avec le temps de jeu et le nom de la région.",
        doc: ["Sauvegarder des parties", "tutorials/io/saving_games"]
      }
    ]
  },
  {
    id: "publication",
    titre: "Terminer et publier un gros jeu",
    resume: "Performances, tests, équilibrage et sortie.",
    exercices: [
      {
        id: "profileur",
        titre: "Trouver ce qui ralentit le jeu",
        duree: 30,
        but: "Mesurer un ralentissement, le corriger, puis prouver que c'est mieux.",
        notion: "À 60 images par seconde, tout doit tenir en 16,6 millisecondes. Le profileur montre où part le temps : on mesure avant de corriger.",
        depart: `extends Node2D

var points: Array[Vector2] = []

func _ready() -> void:
	for i in 1500:
		points.append(Vector2(randf_range(0, 5000), randf_range(0, 5000)))

func _process(_delta: float) -> void:
	var paires := 0
	for a in points:
		for b in points:
			if a != b and a.distance_to(b) < 50:
				paires += 1
	print(paires / 2)`,
        consignes: [
          "Lance le code de départ et observe la fluidité.",
          "Ouvre Débogueur > Profileur, clique sur Démarrer et repère la fonction la plus lente.",
          "Note le temps passé dans _process().",
          "Range les points dans une grille de cases de 50 pixels, et ne compare que les cases voisines.",
          "Mesure à nouveau : le nombre de paires doit être le même."
        ],
        indice: "Comparer 1500 points entre eux demande plus de deux millions de tests. Avec la grille, chaque point ne regarde que quelques voisins.",
        solution: `extends Node2D

const TAILLE := 50.0

var points: Array[Vector2] = []

func _ready() -> void:
	for i in 1500:
		points.append(Vector2(randf_range(0, 5000), randf_range(0, 5000)))

func _process(_delta: float) -> void:
	print(compter_paires())

func compter_paires() -> int:
	var grille := {}
	for i in points.size():
		var case := Vector2i(points[i] / TAILLE)
		if not grille.has(case):
			grille[case] = []
		grille[case].append(i)
	var paires := 0
	for i in points.size():
		var case := Vector2i(points[i] / TAILLE)
		for x in range(-1, 2):
			for y in range(-1, 2):
				for j: int in grille.get(case + Vector2i(x, y), []):
					if j > i and points[i].distance_to(points[j]) < TAILLE:
						paires += 1
	return paires`,
        reussite: "Le temps de calcul est divisé par au moins dix, et le résultat n'a pas changé.",
        doc: ["Le profileur", "tutorials/scripting/debug/the_profiler"]
      },
      {
        id: "reserve",
        titre: "Réutiliser les projectiles",
        duree: 30,
        but: "Tirer des centaines de projectiles sans en créer de nouveaux à chaque fois.",
        notion: "Créer et supprimer beaucoup de nœuds peut causer des à-coups. Une réserve garde les nœuds inutilisés, puis les remet en service.",
        arbre: `Scene : Node2D, scene.gd
  Reserve : Node2D, reserve.gd

Balle : Node2D, balle.gd
  Sprite2D : Sprite2D`,
        consignes: [
          "Crée une scène Balle qui émet le signal finie quand sa durée est écoulée.",
          "Crée une Reserve avec un tableau de balles libres.",
          "prendre() réutilise une balle libre, ou en crée une s'il n'en reste pas.",
          "Quand une balle a fini, cache-la, arrête son traitement et range-la.",
          "Affiche le nombre de balles créées : il doit cesser d'augmenter.",
          "Mesure avec le profileur si le gain vaut la peine dans ton jeu."
        ],
        indice: "Une balle réutilisée garde ses anciennes valeurs. Remets tout à zéro dans lancer(), sinon tu auras des bugs très étranges.",
        fichiers: [
          ["balle.gd", `extends Node2D

signal finie

var vitesse: Vector2
var duree: float

func lancer(depart: Vector2, une_vitesse: Vector2) -> void:
	position = depart
	vitesse = une_vitesse
	duree = 0.3
	show()
	set_process(true)

func _process(delta: float) -> void:
	position += vitesse * delta
	duree -= delta
	if duree <= 0:
		hide()
		set_process(false)
		finie.emit()`],
          ["reserve.gd", `extends Node2D

const BALLE := preload("res://balle.tscn")

var libres: Array[Node2D] = []
var creees: int = 0

func prendre() -> Node2D:
	if not libres.is_empty():
		return libres.pop_back()
	var balle := BALLE.instantiate()
	balle.finie.connect(func() -> void: libres.append(balle))
	add_child(balle)
	creees += 1
	return balle`],
          ["scene.gd", `extends Node2D

func _physics_process(_delta: float) -> void:
	var balle: Node2D = $Reserve.prendre()
	balle.lancer(Vector2(100, 100), Vector2.RIGHT.rotated(randf() * TAU) * 400)
	if Engine.get_physics_frames() % 60 == 0:
		print("Balles créées : ", $Reserve.creees)`]
        ],
        reussite: "Après la première seconde, le nombre de balles créées ne bouge presque plus.",
        doc: ["Optimisation générale", "tutorials/performance/general_optimization"]
      },
      {
        id: "hors-ecran",
        titre: "Endormir ce qu'on ne voit pas",
        duree: 25,
        but: "Arrêter les ennemis hors de l'écran, pour peupler un monde immense.",
        notion: "VisibleOnScreenNotifier2D prévient quand un rectangle entre à l'écran ou en sort. Un ennemi endormi ne coûte presque rien.",
        arbre: `Ennemi : Node2D, ennemi.gd
  Sprite2D : Sprite2D
  Visible : VisibleOnScreenNotifier2D`,
        consignes: [
          "Ajoute un VisibleOnScreenNotifier2D et agrandis son rectangle autour de l'ennemi.",
          "Endors l'ennemi au départ avec set_physics_process(false).",
          "Réveille-le quand il entre à l'écran, endors-le quand il en sort.",
          "Ajoute un compteur d'ennemis actifs dans un coin de l'écran.",
          "Place 200 ennemis dans un long niveau et mesure la différence."
        ],
        indice: "Agrandis le rectangle au-delà de l'image, pour que l'ennemi soit déjà en mouvement quand on le découvre.",
        solution: `extends Node2D

var temps: float = 0.0

func _ready() -> void:
	set_physics_process(false)
	$Visible.screen_entered.connect(reveiller.bind(true))
	$Visible.screen_exited.connect(reveiller.bind(false))

func _physics_process(delta: float) -> void:
	temps += delta
	position.y += sin(temps * 3)

func reveiller(actif: bool) -> void:
	set_physics_process(actif)
	if actif:
		add_to_group("actifs")
	elif is_in_group("actifs"):
		remove_from_group("actifs")`,
        reussite: "Le compteur ne dépasse jamais le nombre d'ennemis visibles, et le joueur ne remarque rien.",
        doc: ["VisibleOnScreenNotifier2D", "classes/class_visibleonscreennotifier2d"]
      },
      {
        id: "chargement",
        titre: "Afficher un écran de chargement",
        duree: 35,
        but: "Charger un gros niveau en arrière-plan, avec une vraie barre de progression.",
        notion: "ResourceLoader peut charger dans un autre fil d'exécution. Le jeu continue de tourner, et tu demandes l'avancement à chaque image.",
        arbre: `Chargement : Control, chargement.gd
  Barre : ProgressBar

Niveau : Node2D`,
        consignes: [
          "Crée une scène de chargement avec un ProgressBar.",
          "Lance le chargement avec load_threaded_request().",
          "À chaque image, lis l'état et l'avancement.",
          "Quand tout est prêt, récupère la scène et affiche-la.",
          "En cas d'échec, montre un message au lieu de rester bloqué."
        ],
        indice: "load_threaded_get_status() remplit le tableau que tu lui donnes : l'avancement, entre 0 et 1, est dans sa première case.",
        solution: `extends Control

@export_file("*.tscn") var niveau: String = "res://niveau.tscn"

func _ready() -> void:
	$Barre.max_value = 1.0
	$Barre.step = 0.01
	ResourceLoader.load_threaded_request(niveau)

func _process(_delta: float) -> void:
	var avancement := []
	match ResourceLoader.load_threaded_get_status(niveau, avancement):
		ResourceLoader.THREAD_LOAD_IN_PROGRESS:
			$Barre.value = avancement[0]
		ResourceLoader.THREAD_LOAD_LOADED:
			set_process(false)
			get_tree().change_scene_to_packed(ResourceLoader.load_threaded_get(niveau))
		_:
			set_process(false)
			push_error("Chargement impossible : " + niveau)`,
        reussite: "La barre avance sans figer le jeu, et un mauvais chemin affiche une erreur claire.",
        doc: ["Chargement en arrière-plan", "tutorials/io/background_loading"]
      },
      {
        id: "tests-auto",
        titre: "Tester ton jeu automatiquement",
        duree: 35,
        but: "Vérifier les règles du jeu en une seconde, après chaque modification.",
        notion: "Un test prépare une situation, agit, puis compare le résultat. Sur un gros jeu, les tests te préviennent quand une nouveauté casse une ancienne règle.",
        arbre: `Tests : Node, tests.gd`,
        consignes: [
          "Crée une scène Tests, séparée du jeu.",
          "Écris verifier(), qui compare une valeur obtenue et une valeur attendue.",
          "Écris des méthodes dont le nom commence par test_.",
          "Trouve-les et lance-les toutes avec get_method_list().",
          "Affiche le bilan, puis quitte avec un code d'erreur s'il y a un échec.",
          "Ajoute un test pour chaque bug que tu corriges."
        ],
        indice: "Teste surtout les règles sans image : inventaire, dégâts, prix et quêtes. C'est là que les erreurs se cachent, et c'est facile à vérifier.",
        solution: `extends Node

var reussis: int = 0
var rates: int = 0

func _ready() -> void:
	for methode in get_method_list():
		if methode.name.begins_with("test_"):
			call(methode.name)
	print("%s réussis, %s ratés" % [reussis, rates])
	if DisplayServer.get_name() == "headless":
		get_tree().quit(1 if rates > 0 else 0)

func verifier(nom: String, obtenu: Variant, attendu: Variant) -> void:
	if obtenu == attendu:
		reussis += 1
	else:
		rates += 1
		push_error("%s : obtenu %s, attendu %s" % [nom, obtenu, attendu])

func degats_apres_armure(degats: int, armure: int) -> int:
	return maxi(degats - armure, 1)

func test_armure_reduit_les_degats() -> void:
	verifier("armure", degats_apres_armure(10, 4), 6)

func test_un_coup_fait_toujours_mal() -> void:
	verifier("minimum", degats_apres_armure(3, 50), 1)`,
        reussite: "Le bilan annonce deux tests réussis. Change une règle exprès : le bon test échoue.",
        doc: ["Tutoriel de la ligne de commande", "tutorials/editor/command_line_tutorial"]
      },
      {
        id: "outils-debug",
        titre: "Créer une console de triche",
        duree: 35,
        but: "Tester la fin du jeu sans rejouer deux heures.",
        notion: "Une console interne lance des commandes pendant la partie. OS.is_debug_build() garantit qu'elle n'existe pas dans la version publiée.",
        arbre: `Console : CanvasLayer, console.gd
  Saisie : LineEdit`,
        consignes: [
          "Crée une scène avec un LineEdit, ouverte avec la touche F1.",
          "Relie chaque nom de commande à une fonction dans un dictionnaire.",
          "Découpe la saisie : le premier mot est la commande, le reste sont ses paramètres.",
          "Ajoute des commandes utiles : pieces, vitesse, soigner et aller.",
          "Réponds clairement quand une commande n'existe pas.",
          "Supprime la console au lancement si le jeu n'est pas en version de débogage."
        ],
        indice: "Une valeur de dictionnaire peut être une fonction. On l'appelle avec .call(), ou .callv() pour lui donner un tableau de paramètres.",
        solution: `extends CanvasLayer

var commandes := {
	"vitesse": func(valeur: String) -> void: Engine.time_scale = clampf(float(valeur), 0.1, 10),
	"recharger": func() -> void: get_tree().reload_current_scene(),
	"aide": func() -> void: print(", ".join(commandes.keys())),
}

func _ready() -> void:
	if not OS.is_debug_build():
		queue_free()
		return
	process_mode = Node.PROCESS_MODE_ALWAYS
	hide()
	$Saisie.text_submitted.connect(executer)

func _input(evenement: InputEvent) -> void:
	if evenement is InputEventKey and evenement.pressed and evenement.keycode == KEY_F1:
		visible = not visible
		if visible:
			$Saisie.grab_focus()

func executer(texte: String) -> void:
	$Saisie.clear()
	var mots := texte.strip_edges().split(" ", false)
	if mots.is_empty():
		return
	var commande: Callable = commandes.get(mots[0], Callable())
	var parametres := Array(mots.slice(1))
	if not commande.is_valid():
		print("Commande inconnue : ", mots[0])
	elif commande.get_argument_count() != parametres.size():
		print("Cette commande attend %s paramètre(s)" % commande.get_argument_count())
	else:
		commande.callv(parametres)`,
        reussite: "« vitesse 3 » accélère le jeu, une faute de frappe ne plante rien, et la version publiée n'a pas de console.",
        doc: ["OS", "classes/class_os"]
      },
      {
        id: "equilibrage",
        titre: "Équilibrer sans jouer cent fois",
        duree: 35,
        but: "Simuler des milliers de combats pour régler la difficulté.",
        notion: "Une simulation joue les règles sans rien afficher. Elle ne dit pas si le jeu est amusant, mais elle repère vite un combat impossible ou trop facile.",
        arbre: `Simulation : Node, simulation.gd`,
        consignes: [
          "Décris un héros et trois ennemis : vie, dégâts minimum, dégâts maximum et chance de toucher.",
          "Écris une fonction qui simule un combat et renvoie la vie restante du héros.",
          "Lance 2000 combats par ennemi.",
          "Affiche le pourcentage de victoires et la vie moyenne restante.",
          "Règle les ennemis pour obtenir environ 95 %, 80 % et 60 % de victoires."
        ],
        indice: "randf() < 0.8 est vrai huit fois sur dix. Change une seule valeur à la fois, sinon tu ne sauras pas ce qui a eu un effet.",
        solution: `extends Node

const ESSAIS := 2000

var heros := {"vie": 40, "min": 4, "max": 8, "precision": 0.85}
var ennemis := {
	"gobelin": {"vie": 37, "min": 3, "max": 7, "precision": 0.75},
	"orc": {"vie": 49, "min": 3, "max": 7, "precision": 0.7},
	"troll": {"vie": 55, "min": 3, "max": 7, "precision": 0.7},
}

func _ready() -> void:
	for nom: String in ennemis:
		var victoires := 0
		var vie_totale := 0
		for i in ESSAIS:
			var reste := simuler(ennemis[nom])
			vie_totale += reste
			if reste > 0:
				victoires += 1
		print("%s : %s %% de victoires, vie moyenne %s" % [
			nom, roundi(100.0 * victoires / ESSAIS), vie_totale / ESSAIS,
		])

func simuler(ennemi: Dictionary) -> int:
	var vie_heros: int = heros.vie
	var vie_ennemi: int = ennemi.vie
	while true:
		vie_ennemi -= attaque(heros)
		if vie_ennemi <= 0:
			return vie_heros
		vie_heros -= attaque(ennemi)
		if vie_heros <= 0:
			return 0
	return 0

func attaque(combattant: Dictionary) -> int:
	if randf() > combattant.precision:
		return 0
	return randi_range(combattant.min, combattant.max)`,
        reussite: "Les trois ennemis sont clairement de plus en plus durs, et aucun n'est impossible.",
        doc: ["Nombres aléatoires", "tutorials/math/random_number_generation"]
      },
      {
        id: "export",
        titre: "Publier sur le web et sur ordinateur",
        duree: 45,
        but: "Créer une version de ton jeu que n'importe qui peut lancer.",
        notion: "Un préréglage d'export décrit une plateforme. Une version publiée se comporte parfois autrement que dans l'éditeur : il faut donc toujours la tester.",
        consignes: [
          "Choisis un nom, une icône et un numéro de version dans les paramètres du projet.",
          "Dans Éditeur > Gérer les modèles d'exportation, télécharge les modèles de ta version.",
          "Dans Projet > Exporter, crée un préréglage Web et un autre pour ton système.",
          "Exporte sans l'option de débogage et teste sur un autre appareil.",
          "Crée une page privée sur itch.io, envoie la version Web dans un fichier zip et active « played in the browser ».",
          "Fais essayer le lien à deux personnes avant de le rendre public."
        ],
        indice: "Pour itch.io, le fichier principal de la version Web doit s'appeler index.html. Vérifie aussi les majuscules dans tes chemins : Windows les ignore, mais pas les autres systèmes.",
        reussite: "Quelqu'un joue à ton jeu dans son navigateur, sans avoir installé Godot.",
        doc: ["Exporter pour le Web", "tutorials/export/exporting_for_web"]
      },
      {
        id: "projet-grand-jeu",
        projet: true,
        titre: "Ton grand jeu, du début à la fin",
        duree: 600,
        but: "Terminer et publier un jeu d'aventure de 45 minutes, avec trois régions, trois boss et une vraie fin.",
        notion: "La technique est prête : il s'agit maintenant de finir. Un petit jeu soigné et terminé vaut mieux qu'un monde immense abandonné.",
        globaux: { Statistiques: "statistiques.gd" },
        actions: ["courir", "ruee", "attaquer", "tirer", "interagir", "inventaire"],
        arbre: `Tests : Node, tests.gd

Fin : Control, fin.gd
  Bilan : Label
  Titre : Button`,
        consignes: [
          "Écris une page de présentation : l'histoire, les trois régions, les pouvoirs et la fin. Tout ce qui n'y est pas attendra une suite.",
          "Construis d'abord une région complète et soignée, puis fais-la essayer avant de commencer les autres.",
          "Donne à chaque région un pouvoir, deux nouveaux ennemis, un boss, une musique et des quêtes.",
          "Relie la progression : chaque pouvoir ouvre la région suivante.",
          "Écris des tests pour le sac, les quêtes et la sauvegarde, et lance-les avant chaque version.",
          "Ajoute les statistiques à la sauvegarde, avec etat() et restaurer(), puis crée l'écran de fin.",
          "Mesure les performances dans la salle la plus chargée, puis endors ce qui est hors écran et réutilise les projectiles si nécessaire.",
          "Ajoute la console de triche pour tester la fin, et vérifie qu'elle disparaît de la version publiée.",
          "Fais jouer cinq personnes en silence. Corrige d'abord ce qui a bloqué au moins deux d'entre elles.",
          "Équilibre les boss avec tes simulations et les retours des joueurs.",
          "Fais une liste de tout ce qui reste, retire la moitié, et termine l'autre moitié.",
          "Exporte, publie sur itch.io, puis écris ce que tu as appris."
        ],
        indice: "Fixe une date de sortie et coupe dans le contenu si tu prends du retard. Garde une version jouable à tout moment : n'ajoute rien quand elle est cassée.",
        fichiers: [
          ["statistiques.gd", `extends Node

var temps: float = 0.0
var ennemis_vaincus: int = 0
var defaites: int = 0

func _ready() -> void:
	Evenements.ennemi_vaincu.connect(func(_nom: String) -> void: ennemis_vaincus += 1)
	Evenements.joueur_vaincu.connect(func() -> void: defaites += 1)

func _process(delta: float) -> void:
	temps += delta

func temps_lisible() -> String:
	var secondes := int(temps)
	return "%d h %02d min %02d s" % [secondes / 3600, secondes / 60 % 60, secondes % 60]

func etat() -> Dictionary:
	return {"temps": temps, "ennemis": ennemis_vaincus, "defaites": defaites}

func restaurer(etat_lu: Dictionary) -> void:
	temps = etat_lu.get("temps", 0.0)
	ennemis_vaincus = int(etat_lu.get("ennemis", 0))
	defaites = int(etat_lu.get("defaites", 0))`],
          ["fin.gd", `extends Control

func _ready() -> void:
	$Bilan.text = "Temps : %s\\nEnnemis vaincus : %s\\nDéfaites : %s\\nPièces : %s" % [
		Statistiques.temps_lisible(), Statistiques.ennemis_vaincus,
		Statistiques.defaites, Partie.pieces,
	]
	$Titre.pressed.connect(func() -> void: Fondu.changer_de_scene("res://menu_titre.tscn"))`],
          ["tests.gd", `extends Node

var reussis: int = 0
var rates: int = 0

func _ready() -> void:
	# Un autre fichier, pour ne jamais toucher à la vraie partie.
	Sauvegarde.chemin = "user://test.json"
	for methode in get_method_list():
		if methode.name.begins_with("test_"):
			Sauvegarde.effacer()
			call(methode.name)
	Sauvegarde.effacer()
	print("%s réussis, %s ratés" % [reussis, rates])

func verifier(nom: String, obtenu: Variant, attendu: Variant) -> void:
	if obtenu == attendu:
		reussis += 1
	else:
		rates += 1
		push_error("%s : obtenu %s, attendu %s" % [nom, obtenu, attendu])

func creer_objet(nom: String, prix: int) -> FicheObjet:
	var fiche := FicheObjet.new()
	fiche.nom = nom
	fiche.prix = prix
	return fiche

func test_achat_refuse_sans_argent() -> void:
	verifier("achat", Sac.acheter(creer_objet("épée", 50)), false)
	verifier("sac vide", Sac.contenu.is_empty(), true)

func test_achat_retire_les_pieces() -> void:
	Partie.pieces = 60
	verifier("achat", Sac.acheter(creer_objet("épée", 50)), true)
	verifier("pièces", Partie.pieces, 10)

func test_quete_avance_et_paie() -> void:
	Quetes.commencer("test", {
		"titre": "Test", "type": "vaincre", "cible": "Rat", "nombre": 2, "recompense": 30,
	})
	Evenements.ennemi_vaincu.emit("Rat")
	verifier("en cours", Quetes.etat("test"), "en_cours")
	Evenements.ennemi_vaincu.emit("Rat")
	Quetes.rendre("test")
	verifier("finie", Quetes.etat("test"), "finie")
	verifier("récompense", Partie.pieces, 30)

func test_sauvegarde_complete() -> void:
	Partie.pieces = 12
	Voyage.marquer("cle:rouillée")
	Sauvegarde.enregistrer()
	Partie.pieces = 0
	Voyage.faits = {}
	verifier("lecture", Sauvegarde.charger(), true)
	verifier("pièces", Partie.pieces, 12)
	verifier("clé", Voyage.est_fait("cle:rouillée"), true)`]
        ],
        reussite: "Des inconnus terminent ton jeu, et il est en ligne avec ton nom dessus.",
        bonus: "Repose-toi, puis note trois idées pour le prochain. Tu sais maintenant créer un gros jeu.",
        doc: ["Exporter un projet", "tutorials/export/exporting_projects"]
      }
    ]
  }
);
