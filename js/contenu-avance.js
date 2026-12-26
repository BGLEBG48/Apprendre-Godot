// Modules 7 à 10. Même format que contenu.js.
// Les projets de ces modules construisent un seul grand jeu, qui grandit à chaque fois :
// un fichier absent de la solution d'un projet est repris tel quel du projet précédent.

MODULES.push(
  {
    id: "architecture",
    titre: "Organiser un gros projet",
    resume: "Classes, composants, scripts globaux et ressources.",
    exercices: [
      {
        id: "enumerations",
        titre: "Nommer les états d'un jeu",
        duree: 15,
        but: "Remplacer des nombres mystérieux par des noms, et réagir à chacun.",
        notion: "enum crée une liste de noms fixes. match compare une valeur à plusieurs cas, plus lisiblement qu'une longue suite de elif.",
        consignes: [
          "Crée un enum Saison avec les quatre saisons.",
          "Garde la saison actuelle dans une variable.",
          "Écris une fonction qui passe à la saison suivante, et revient au printemps après l'hiver.",
          "Avec match, renvoie une phrase différente pour chaque saison.",
          "Fais défiler cinq saisons dans la console."
        ],
        indice: "L'opérateur % donne le reste d'une division : (3 + 1) % 4 vaut 0. Saison.size() donne le nombre de noms.",
        solution: `extends Node2D

enum Saison { PRINTEMPS, ETE, AUTOMNE, HIVER }

var saison: Saison = Saison.PRINTEMPS

func _ready() -> void:
	for i in 5:
		print(description())
		passer_a_la_suivante()

func passer_a_la_suivante() -> void:
	saison = ((saison + 1) % Saison.size()) as Saison

func description() -> String:
	match saison:
		Saison.PRINTEMPS:
			return "Les fleurs poussent."
		Saison.ETE:
			return "Il fait chaud."
		Saison.AUTOMNE:
			return "Les feuilles tombent."
		_:
			return "Il neige."`,
        reussite: "Les quatre phrases s'affichent dans l'ordre, puis celle du printemps revient.",
        doc: ["Les bases de GDScript", "tutorials/scripting/gdscript/gdscript_basics"]
      },
      {
        id: "classes",
        titre: "Créer ta propre classe",
        duree: 20,
        but: "Fabriquer plusieurs potions différentes à partir d'un même modèle.",
        notion: "class_name donne un nom à un script, utilisable partout dans le projet. _init() reçoit les valeurs données à new().",
        consignes: [
          "Crée un script potion.gd avec class_name Potion, sans l'attacher à un nœud.",
          "Donne-lui un nom et une puissance, remplis par _init().",
          "Ajoute une méthode decrire() qui renvoie une phrase.",
          "Dans une scène, crée trois potions avec Potion.new() et range-les dans un tableau typé.",
          "Affiche la description de chacune, puis la puissance totale."
        ],
        indice: "RefCounted est une bonne base pour un objet qui n'a pas besoin d'être dans la scène : Godot le supprime quand plus rien ne l'utilise.",
        arbre: "Scene : Node2D, scene.gd",
        fichiers: [
          ["potion.gd", `class_name Potion
extends RefCounted

var nom: String
var puissance: int

func _init(un_nom: String, une_puissance: int) -> void:
	nom = un_nom
	puissance = une_puissance

func decrire() -> String:
	return "%s (puissance %s)" % [nom, puissance]`],
          ["scene.gd", `extends Node2D

func _ready() -> void:
	var potions: Array[Potion] = [
		Potion.new("Petite potion", 5),
		Potion.new("Grande potion", 20),
		Potion.new("Élixir", 50),
	]
	var total := 0
	for potion in potions:
		print(potion.decrire())
		total += potion.puissance
	print("Puissance totale : ", total)`]
        ],
        reussite: "Trois descriptions différentes s'affichent, puis un total de 75.",
        doc: ["RefCounted", "classes/class_refcounted"]
      },
      {
        id: "heritage",
        titre: "Décliner un monstre",
        duree: 20,
        but: "Créer deux monstres qui partagent leur code, chacun avec sa particularité.",
        notion: "Une classe peut en étendre une autre et ne redéfinir que ce qui change. super appelle la version du parent.",
        consignes: [
          "Crée une classe Monstre avec une vie, une méthode crier() et une méthode blesser().",
          "Crée une classe Dragon qui étend Monstre et change son cri.",
          "Dans Dragon, redéfinis blesser() pour diviser les dégâts par deux, puis appelle super.",
          "Range un Monstre et un Dragon dans le même tableau.",
          "Fais-les crier et blesse-les de 10, sans jamais tester leur type."
        ],
        indice: "super(valeur) appelle la méthode du même nom chez le parent. Donne une vie de 30 au dragon dans son _init().",
        arbre: "Scene : Node2D, scene.gd",
        fichiers: [
          ["monstre.gd", `class_name Monstre
extends RefCounted

var vie: int = 20

func crier() -> String:
	return "Grrr"

func blesser(degats: int) -> void:
	vie = maxi(vie - degats, 0)`],
          ["dragon.gd", `class_name Dragon
extends Monstre

func _init() -> void:
	vie = 30

func crier() -> String:
	return "ROAAAR"

func blesser(degats: int) -> void:
	super(degats / 2)`],
          ["scene.gd", `extends Node2D

func _ready() -> void:
	var monstres: Array[Monstre] = [Monstre.new(), Dragon.new()]
	for monstre in monstres:
		monstre.blesser(10)
		print(monstre.crier(), " vie : ", monstre.vie)`]
        ],
        reussite: "Le monstre finit à 10 points de vie, et le dragon à 25.",
        doc: ["Les bases de GDScript", "tutorials/scripting/gdscript/gdscript_basics"]
      },
      {
        id: "composants",
        titre: "Un composant de santé réutilisable",
        duree: 25,
        but: "Donner de la vie à n'importe quel nœud, sans recopier de code.",
        notion: "Un composant est un nœud enfant qui fait une seule chose. Le joueur, un ennemi ou un tonneau peuvent tous utiliser le même.",
        arbre: `Mannequin : Node2D, mannequin.gd
  Sprite2D : Sprite2D
  Sante : Node, sante.gd`,
        consignes: [
          "Crée une classe Sante qui étend Node, avec un maximum réglable.",
          "Ajoute les méthodes blesser() et soigner(), qui gardent la vie entre 0 et le maximum.",
          "Déclare deux signaux : changee et epuisee.",
          "Assure-toi que epuisee n'est émis qu'une fois, même si les coups continuent.",
          "Attache le composant à un mannequin et réagis à ses signaux."
        ],
        indice: "Au début de blesser(), quitte la fonction si la vie vaut déjà zéro.",
        fichiers: [
          ["sante.gd", `class_name Sante
extends Node

signal changee(vie: int, maximum: int)
signal epuisee

@export var maximum: int = 5

var vie: int

func _ready() -> void:
	vie = maximum

func blesser(degats: int) -> void:
	if vie == 0:
		return
	vie = clampi(vie - degats, 0, maximum)
	changee.emit(vie, maximum)
	if vie == 0:
		epuisee.emit()

func soigner(points: int) -> void:
	vie = clampi(vie + points, 0, maximum)
	changee.emit(vie, maximum)`],
          ["mannequin.gd", `extends Node2D

func _ready() -> void:
	$Sante.changee.connect(_sur_changement)
	$Sante.epuisee.connect(_sur_defaite)
	$Sante.blesser(3)
	$Sante.soigner(1)
	$Sante.blesser(10)
	$Sante.blesser(10)

func _sur_changement(vie: int, maximum: int) -> void:
	print("Vie : %s sur %s" % [vie, maximum])

func _sur_defaite() -> void:
	print("Le mannequin est cassé.")`]
        ],
        reussite: "La vie passe à 2, 3, puis 0, et la phrase de fin n'apparaît qu'une seule fois.",
        doc: ["Organisation des scènes", "tutorials/best_practices/scene_organization"]
      },
      {
        id: "autoload",
        titre: "Garder des données entre les scènes",
        duree: 20,
        but: "Conserver le nombre de pièces quand on change de niveau.",
        notion: "Un script global, ou autoload, est chargé au lancement et reste là quand la scène change. On l'appelle par son nom depuis n'importe où.",
        globaux: { Partie: "partie.gd" },
        arbre: `Niveau : Node2D, niveau.gd
  Piece : Button
  Suivant : Button`,
        consignes: [
          "Crée partie.gd, qui étend Node et contient le nombre de pièces.",
          "Ajoute-le dans Projet > Paramètres du projet > Globaux, sous le nom Partie.",
          "Donne-lui les méthodes gagner_pieces() et depenser().",
          "depenser() renvoie false et ne change rien s'il manque des pièces.",
          "Crée un niveau avec un bouton qui ajoute une pièce et un autre qui recharge la scène, et vérifie que le total reste."
        ],
        indice: "Un script global ne doit contenir que ce qui concerne toute la partie. La vitesse du joueur, par exemple, reste dans le joueur.",
        fichiers: [
          ["partie.gd", `extends Node

var pieces: int = 0

func gagner_pieces(nombre: int) -> void:
	pieces += nombre

func depenser(prix: int) -> bool:
	if prix > pieces:
		return false
	pieces -= prix
	return true`],
          ["niveau.gd", `extends Node2D

func _ready() -> void:
	print("Pièces en arrivant : ", Partie.pieces)
	$Piece.pressed.connect(Partie.gagner_pieces.bind(1))
	$Suivant.pressed.connect(_changer_de_niveau)

func _changer_de_niveau() -> void:
	get_tree().reload_current_scene()`]
        ],
        reussite: "Le total affiché après le changement de niveau est celui que tu avais avant.",
        doc: ["Singletons (chargement automatique)", "tutorials/scripting/singletons_autoload"]
      },
      {
        id: "bus-signaux",
        titre: "Relier des scènes qui ne se connaissent pas",
        duree: 20,
        but: "Faire réagir l'interface à un ennemi vaincu, sans lien direct entre les deux.",
        notion: "Un script global qui ne contient que des signaux sert de messagerie. Chacun peut y écrire ou l'écouter.",
        globaux: { Evenements: "evenements.gd" },
        arbre: `Scene : Node2D
  Ennemi : Node2D, ennemi.gd
  Compteur : Label, compteur.gd`,
        consignes: [
          "Crée le script global Evenements avec un signal ennemi_vaincu qui transmet un nom.",
          "Dans l'ennemi, émets ce signal quand on appuie sur Espace, puis supprime l'ennemi.",
          "Dans le compteur, connecte le signal et augmente le total.",
          "Affiche le nom du dernier ennemi vaincu.",
          "Supprime le compteur de la scène et vérifie que l'ennemi marche encore."
        ],
        indice: "Quand un nœud est supprimé, ses connexions disparaissent avec lui. Tu n'as rien à nettoyer.",
        fichiers: [
          ["evenements.gd", `extends Node

signal ennemi_vaincu(nom: String)`],
          ["ennemi.gd", `extends Node2D

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		Evenements.ennemi_vaincu.emit("Gobelin")
		queue_free()`],
          ["compteur.gd", `extends Label

var total: int = 0

func _ready() -> void:
	Evenements.ennemi_vaincu.connect(_sur_victoire)

func _sur_victoire(nom: String) -> void:
	total += 1
	text = "%s vaincu. Total : %s" % [nom, total]`]
        ],
        reussite: "Le compteur se met à jour, et chaque scène fonctionne aussi sans l'autre.",
        doc: ["Singletons (chargement automatique)", "tutorials/scripting/singletons_autoload"]
      },
      {
        id: "ressources",
        titre: "Décrire des objets sans code",
        duree: 25,
        but: "Créer une dizaine d'objets de jeu depuis l'inspecteur.",
        notion: "Une Resource est une fiche de données enregistrée dans un fichier .tres. Pour ajouter un objet au jeu, tu crées une fiche au lieu d'écrire du code.",
        arbre: `Coffre : Node2D, coffre.gd`,
        consignes: [
          "Crée une classe FicheObjet qui étend Resource, avec un nom, un prix, une image et une description.",
          "Dans le Système de fichiers, crée trois ressources de ce type et remplis-les.",
          "Crée un coffre avec un tableau @export de FicheObjet.",
          "Glisse tes fiches dans le tableau.",
          "Affiche le contenu du coffre et sa valeur totale."
        ],
        indice: "@export_multiline affiche une grande zone de texte dans l'inspecteur. Toutes les scènes qui utilisent la même fiche partagent les mêmes données.",
        fichiers: [
          ["fiche_objet.gd", `class_name FicheObjet
extends Resource

@export var nom: String = "Objet"
@export var prix: int = 1
@export var image: Texture2D
@export_multiline var description: String = ""`],
          ["coffre.gd", `extends Node2D

@export var contenu: Array[FicheObjet] = []

func _ready() -> void:
	for objet in contenu:
		print("%s, %s pièces" % [objet.nom, objet.prix])
	print("Valeur totale : ", valeur_totale())

func valeur_totale() -> int:
	var total := 0
	for objet in contenu:
		total += objet.prix
	return total`]
        ],
        reussite: "Changer un prix dans une fiche change la valeur du coffre, sans modifier un seul script.",
        doc: ["Ressources", "tutorials/scripting/resources"]
      },
      {
        id: "debogage",
        titre: "Trouver un bug avec le débogueur",
        duree: 20,
        but: "Corriger un script en observant ses variables pendant qu'il tourne.",
        notion: "Un point d'arrêt met le jeu en pause sur une ligne. Le débogueur montre alors toutes les variables, et tu avances pas à pas.",
        depart: `extends Node2D

var notes: Array[int] = [12, 15, 9, 18]

func _ready() -> void:
	print("Moyenne : ", moyenne(notes))
	print("Meilleure : ", meilleure(notes))

func moyenne(valeurs: Array[int]) -> float:
	var total := 0
	for i in range(1, valeurs.size()):
		total += valeurs[i]
	return total / valeurs.size()

func meilleure(valeurs: Array[int]) -> int:
	var record := 20
	for valeur in valeurs:
		if valeur > record:
			record = valeur
	return record`,
        consignes: [
          "Recopie le code de départ. Il devrait afficher 13,5 et 18.",
          "Clique à gauche du numéro de la ligne « total += » pour poser un point d'arrêt.",
          "Lance le jeu et avance pas à pas en regardant i et total.",
          "Trouve les deux erreurs de moyenne() et l'erreur de meilleure().",
          "Ajoute un assert() qui refuse un tableau vide."
        ],
        indice: "Un tableau commence à l'indice 0. Et diviser un entier par un entier donne un entier.",
        solution: `extends Node2D

var notes: Array[int] = [12, 15, 9, 18]

func _ready() -> void:
	print("Moyenne : ", moyenne(notes))
	print("Meilleure : ", meilleure(notes))

func moyenne(valeurs: Array[int]) -> float:
	assert(not valeurs.is_empty(), "Il faut au moins une note")
	var total := 0.0
	for valeur in valeurs:
		total += valeur
	return total / valeurs.size()

func meilleure(valeurs: Array[int]) -> int:
	assert(not valeurs.is_empty(), "Il faut au moins une note")
	var record := valeurs[0]
	for valeur in valeurs:
		if valeur > record:
			record = valeur
	return record`,
        reussite: "Le script affiche 13.5 et 18, et tu sais expliquer chacune des trois erreurs.",
        doc: ["Panneau Débogueur", "tutorials/scripting/debug/debugger_panel"]
      },
      {
        id: "projet-fondations",
        projet: true,
        titre: "Les fondations de ton grand jeu",
        duree: 180,
        but: "Construire la base solide d'un jeu d'aventure, que tu feras grandir jusqu'au dernier module.",
        notion: "À partir d'ici, tous les projets forment un seul jeu. Chaque fichier a un rôle précis, et les scènes se parlent par signaux.",
        globaux: { Evenements: "evenements.gd", Partie: "partie.gd" },
        actions: ["courir"],
        arbre: `Niveau : Node2D, niveau.gd
  Sol : StaticBody2D
    Image : ColorRect
    CollisionShape2D : CollisionShape2D
  Joueur : joueur.tscn
  Ennemi : ennemi.tscn
  ChauveSouris : chauve_souris.tscn
  Interface : interface.tscn

Joueur : CharacterBody2D, joueur.gd, groupe joueur
  Sprite2D : Sprite2D
  CollisionShape2D : CollisionShape2D
  Camera2D : Camera2D
  Sante : Node, sante.gd

Ennemi : CharacterBody2D, ennemi.gd
  Sprite2D : Sprite2D
  CollisionShape2D : CollisionShape2D
  Sante : Node, sante.gd

ChauveSouris : CharacterBody2D, chauve_souris.gd
  Sprite2D : Sprite2D
  CollisionShape2D : CollisionShape2D
  Sante : Node, sante.gd

Interface : CanvasLayer, interface.gd
  Vie : Label
  Pieces : Label
  Message : Label`,
        consignes: [
          "Crée un nouveau projet et range-le en dossiers : joueur, ennemis, interface, niveaux, donnees et globaux.",
          "Écris les deux scripts globaux : Evenements pour les signaux, Partie pour les pièces.",
          "Ajoute ton composant Sante, avec une méthode preparer() pour fixer le maximum.",
          "Crée une classe FicheEnnemi qui étend Resource : nom, vie, vitesse et butin.",
          "Crée la classe Ennemi, qui lit sa fiche, patrouille et donne son butin en mourant.",
          "Crée ChauveSouris, qui étend Ennemi et ne redéfinit que son déplacement.",
          "Reprends ton joueur : sauter sur un ennemi le blesse, le toucher de côté coûte un point de vie, même sans bouger.",
          "Construis l'interface, qui n'écoute que Evenements.",
          "Quand le joueur est vaincu, recommence le niveau.",
          "Crée trois fiches d'ennemis dans l'inspecteur et place-les dans un vrai niveau, avec plateformes et pièces."
        ],
        indice: "Dans tes scripts de projet, garde les chemins cohérents avec tes dossiers. La solution place tout à la racine pour rester lisible.",
        fichiers: [
          ["evenements.gd", `extends Node

signal vie_changee(vie: int, maximum: int)
signal pieces_changees(total: int)
signal ennemi_vaincu(nom: String)
signal joueur_vaincu
signal message(texte: String)`],
          ["partie.gd", `extends Node

var pieces: int = 0

func gagner_pieces(nombre: int) -> void:
	pieces += nombre
	Evenements.pieces_changees.emit(pieces)

func depenser(prix: int) -> bool:
	if prix > pieces:
		return false
	pieces -= prix
	Evenements.pieces_changees.emit(pieces)
	return true`],
          ["sante.gd", `class_name Sante
extends Node

signal changee(vie: int, maximum: int)
signal epuisee

@export var maximum: int = 5

var vie: int

func _ready() -> void:
	vie = maximum

func preparer(nouveau_maximum: int) -> void:
	maximum = nouveau_maximum
	vie = maximum
	changee.emit(vie, maximum)

func blesser(degats: int) -> void:
	if vie == 0:
		return
	vie = clampi(vie - degats, 0, maximum)
	changee.emit(vie, maximum)
	if vie == 0:
		epuisee.emit()

func soigner(points: int) -> void:
	vie = clampi(vie + points, 0, maximum)
	changee.emit(vie, maximum)`],
          ["fiche_ennemi.gd", `class_name FicheEnnemi
extends Resource

@export var nom: String = "Gobelin"
@export var vie: int = 2
@export var vitesse: float = 80.0
@export var butin: int = 3`],
          ["ennemi.gd", `class_name Ennemi
extends CharacterBody2D

@export var fiche: FicheEnnemi

var direction: float = 1.0
var etourdi: float = 0.0

@onready var sante: Sante = $Sante

func _ready() -> void:
	if fiche == null:
		fiche = FicheEnnemi.new()
	add_to_group("ennemis")
	sante.preparer(fiche.vie)
	sante.epuisee.connect(mourir)

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	if etourdi > 0:
		etourdi -= delta
	else:
		agir(delta)
	move_and_slide()
	blesser_au_contact()

# Un héros immobile ne détecte pas l'ennemi qui avance vers lui : l'ennemi le prévient.
func blesser_au_contact() -> void:
	for i in get_slide_collision_count():
		var choc := get_slide_collision(i)
		var autre := choc.get_collider()
		if absf(choc.get_normal().x) > 0.5 and autre.has_method("subir_contact"):
			autre.subir_contact(global_position)

# Les autres ennemis redéfinissent seulement cette méthode.
func agir(_delta: float) -> void:
	if is_on_wall():
		direction = signf(get_wall_normal().x)
	velocity.x = direction * fiche.vitesse

func repousser(force: Vector2) -> void:
	velocity = force
	etourdi = 0.2

func mourir() -> void:
	Partie.gagner_pieces(fiche.butin)
	Evenements.ennemi_vaincu.emit(fiche.nom)
	queue_free()`],
          ["chauve_souris.gd", `extends Ennemi

@export var distance: float = 200.0

var temps: float = 0.0
var depart: float

func _ready() -> void:
	super()
	depart = position.x

func agir(delta: float) -> void:
	temps += delta
	if absf(position.x - depart) > distance:
		direction = signf(depart - position.x)
	velocity = Vector2(direction * fiche.vitesse, sin(temps * 4) * 60)`],
          ["joueur.gd", `extends CharacterBody2D

@export var vitesse: float = 250.0
@export var vitesse_course: float = 400.0
@export var force_saut: float = -500.0
@export var limite_chute: float = 1200.0

var protection: float = 0.0

@onready var sante: Sante = $Sante

func _ready() -> void:
	sante.changee.connect(func(vie: int, maximum: int) -> void: Evenements.vie_changee.emit(vie, maximum))
	sante.epuisee.connect(func() -> void: Evenements.joueur_vaincu.emit())

func _physics_process(delta: float) -> void:
	protection = maxf(protection - delta, 0)
	if not is_on_floor():
		velocity += get_gravity() * delta
	if Input.is_action_just_pressed("ui_accept") and is_on_floor():
		velocity.y = force_saut
	var allure := vitesse_course if Input.is_action_pressed("courir") else vitesse
	velocity.x = Input.get_axis("ui_left", "ui_right") * allure
	if velocity.x != 0:
		$Sprite2D.flip_h = velocity.x < 0
	move_and_slide()
	verifier_contacts()
	if position.y > limite_chute:
		sante.blesser(sante.maximum)

func verifier_contacts() -> void:
	for i in get_slide_collision_count():
		var choc := get_slide_collision(i)
		var autre := choc.get_collider()
		if not autre is Ennemi:
			continue
		if choc.get_normal().y < -0.5:
			autre.sante.blesser(1)
			velocity.y = force_saut * 0.6
		else:
			subir_contact(autre.global_position)

func subir_contact(_origine: Vector2) -> void:
	if protection == 0:
		protection = 1.0
		sante.blesser(1)`],
          ["interface.gd", `extends CanvasLayer

func _ready() -> void:
	$Pieces.text = "Pièces : %s" % Partie.pieces
	$Message.hide()
	Evenements.vie_changee.connect(_sur_vie)
	Evenements.pieces_changees.connect(_sur_pieces)
	Evenements.ennemi_vaincu.connect(func(nom: String) -> void: afficher("%s vaincu !" % nom))
	Evenements.message.connect(afficher)

func _sur_vie(vie: int, maximum: int) -> void:
	$Vie.text = "Vie : %s / %s" % [vie, maximum]

func _sur_pieces(total: int) -> void:
	$Pieces.text = "Pièces : %s" % total

func afficher(texte: String) -> void:
	$Message.text = texte
	$Message.show()`],
          ["niveau.gd", `extends Node2D

func _ready() -> void:
	var sante: Sante = $Joueur.sante
	Evenements.vie_changee.emit(sante.vie, sante.maximum)
	Evenements.joueur_vaincu.connect(_recommencer)

func _recommencer() -> void:
	get_tree().reload_current_scene.call_deferred()`]
        ],
        reussite: "Le niveau se joue du début à la fin, et ajouter un nouvel ennemi ne demande qu'une fiche et parfois une courte classe.",
        bonus: "Mets ton projet sous Git et fais un commit à chaque étape. Sur un gros jeu, pouvoir revenir en arrière change tout.",
        doc: ["Bonnes pratiques", "tutorials/best_practices/index"]
      }
    ]
  },
  {
    id: "controle",
    titre: "Un héros agréable à contrôler",
    resume: "Inertie, sauts précis, ruée et animations.",
    exercices: [
      {
        id: "acceleration",
        titre: "Donner du poids au mouvement",
        duree: 20,
        but: "Faire accélérer et freiner le personnage au lieu de changer sa vitesse d'un coup.",
        notion: "move_toward(actuel, cible, pas) rapproche une valeur de sa cible sans la dépasser. Avec delta, le pas devient une accélération.",
        arbre: `Joueur : CharacterBody2D, joueur.gd
  CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Crée trois réglages : vitesse, acceleration et freinage.",
          "Calcule la vitesse visée à partir des flèches.",
          "Rapproche velocity.x de cette vitesse avec move_toward().",
          "Utilise le freinage quand aucune touche n'est pressée.",
          "Essaie des valeurs pour imiter la glace, puis un personnage très nerveux."
        ],
        indice: "Avec une vitesse de 300 et une accélération de 1500, il faut 0,2 seconde pour atteindre la pleine vitesse.",
        solution: `extends CharacterBody2D

@export var vitesse: float = 300.0
@export var acceleration: float = 1500.0
@export var freinage: float = 2200.0

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	var cible := Input.get_axis("ui_left", "ui_right") * vitesse
	var pas := freinage if cible == 0 else acceleration
	velocity.x = move_toward(velocity.x, cible, pas * delta)
	move_and_slide()`,
        reussite: "Tu sens la différence entre glace et sol normal en changeant seulement deux valeurs.",
        doc: ["CharacterBody2D", "classes/class_characterbody2d"]
      },
      {
        id: "saut-variable",
        titre: "Sauter plus ou moins haut",
        duree: 20,
        but: "Faire un petit saut avec un appui court, et un grand avec un appui long.",
        notion: "Si la touche est relâchée pendant la montée, on réduit la vitesse vers le haut. Une gravité plus forte en descente rend aussi le saut plus vif.",
        arbre: `Joueur : CharacterBody2D, joueur.gd
  CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Pars d'un personnage qui saute déjà.",
          "Détecte le relâchement avec is_action_just_released().",
          "Si le personnage monte encore, multiplie velocity.y par 0.4.",
          "Applique une gravité 1,6 fois plus forte quand il descend.",
          "Construis un passage bas de plafond, franchissable seulement avec un petit saut."
        ],
        indice: "Le personnage monte quand velocity.y est négative.",
        solution: `extends CharacterBody2D

@export var force_saut: float = -550.0
@export var coupe: float = 0.4
@export var gravite_descente: float = 1.6

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		var facteur := gravite_descente if velocity.y > 0 else 1.0
		velocity += get_gravity() * facteur * delta
	if Input.is_action_just_pressed("ui_accept") and is_on_floor():
		velocity.y = force_saut
	if Input.is_action_just_released("ui_accept") and velocity.y < 0:
		velocity.y *= coupe
	velocity.x = Input.get_axis("ui_left", "ui_right") * 300
	move_and_slide()`,
        reussite: "Un appui bref monte nettement moins haut qu'un appui maintenu.",
        doc: ["Input", "classes/class_input"]
      },
      {
        id: "coyote",
        titre: "Pardonner un saut en retard",
        duree: 20,
        but: "Autoriser le saut un court instant après avoir quitté une plateforme.",
        notion: "Les joueurs appuient souvent un peu trop tard. Ce délai de grâce, appelé « coyote time », rend le jeu plus juste sans que personne ne le remarque.",
        arbre: `Joueur : CharacterBody2D, joueur.gd
  CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Crée une variable delai_sol.",
          "Au sol, remets-la à 0.12 seconde.",
          "En l'air, fais-la descendre avec delta.",
          "Autorise le saut tant que delai_sol est positif.",
          "Remets-la à zéro juste après un saut."
        ],
        indice: "Sans la remise à zéro, le personnage peut sauter deux fois de suite pendant le délai.",
        solution: `extends CharacterBody2D

const DELAI_MAX := 0.12

@export var force_saut: float = -500.0

var delai_sol: float = 0.0

func _physics_process(delta: float) -> void:
	if is_on_floor():
		delai_sol = DELAI_MAX
	else:
		delai_sol -= delta
		velocity += get_gravity() * delta
	if Input.is_action_just_pressed("ui_accept") and delai_sol > 0:
		velocity.y = force_saut
		delai_sol = 0
	velocity.x = Input.get_axis("ui_left", "ui_right") * 300
	move_and_slide()`,
        reussite: "Tu peux sauter juste après le bord, mais jamais deux fois.",
        doc: ["CharacterBody2D", "classes/class_characterbody2d"]
      },
      {
        id: "saut-memoire",
        titre: "Retenir un saut trop tôt",
        duree: 20,
        but: "Faire sauter le personnage à l'atterrissage si la touche a été pressée juste avant.",
        notion: "C'est l'inverse du délai de grâce : on garde l'intention du joueur en mémoire pendant un court instant.",
        arbre: `Joueur : CharacterBody2D, joueur.gd
  CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Crée une variable saut_demande.",
          "À l'appui, mets-la à 0.12 seconde, même en l'air.",
          "Fais-la descendre à chaque pas.",
          "Si elle est positive et que le personnage est au sol, saute et remets-la à zéro.",
          "Enchaîne les sauts et compare avec et sans cette mémoire."
        ],
        indice: "Sépare bien deux questions : « le joueur veut-il sauter ? » et « le personnage peut-il sauter ? ».",
        solution: `extends CharacterBody2D

const MEMOIRE := 0.12

@export var force_saut: float = -500.0

var saut_demande: float = 0.0

func _physics_process(delta: float) -> void:
	saut_demande -= delta
	if Input.is_action_just_pressed("ui_accept"):
		saut_demande = MEMOIRE
	if not is_on_floor():
		velocity += get_gravity() * delta
	elif saut_demande > 0:
		velocity.y = force_saut
		saut_demande = 0
	velocity.x = Input.get_axis("ui_left", "ui_right") * 300
	move_and_slide()`,
        reussite: "Appuyer juste avant de toucher le sol déclenche bien le saut.",
        doc: ["Input", "classes/class_input"]
      },
      {
        id: "double-saut",
        titre: "Ajouter un double saut",
        duree: 15,
        but: "Permettre un nombre de sauts en l'air réglable.",
        notion: "On compte les sauts restants et on les rend à l'atterrissage. Réglé dans l'inspecteur, ce nombre peut devenir un pouvoir à débloquer.",
        arbre: `Joueur : CharacterBody2D, joueur.gd
  CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Crée un réglage sauts_en_air qui vaut 1.",
          "Au sol, remets le compteur sauts_restants à cette valeur.",
          "Au sol, le saut ne coûte rien.",
          "En l'air, il retire un saut restant, s'il y en a.",
          "Rends le deuxième saut un peu moins fort que le premier."
        ],
        indice: "Ne fais pas additionner les forces : remplace velocity.y, sinon le deuxième saut dépend du moment de l'appui.",
        solution: `extends CharacterBody2D

@export var force_saut: float = -500.0
@export var sauts_en_air: int = 1

var sauts_restants: int = 0

func _physics_process(delta: float) -> void:
	if is_on_floor():
		sauts_restants = sauts_en_air
	else:
		velocity += get_gravity() * delta
	if Input.is_action_just_pressed("ui_accept"):
		if is_on_floor():
			velocity.y = force_saut
		elif sauts_restants > 0:
			sauts_restants -= 1
			velocity.y = force_saut * 0.85
	velocity.x = Input.get_axis("ui_left", "ui_right") * 300
	move_and_slide()`,
        reussite: "Le personnage saute deux fois, pas trois, et passer le réglage à 0 retire ce pouvoir.",
        doc: ["CharacterBody2D", "classes/class_characterbody2d"]
      },
      {
        id: "saut-mural",
        titre: "Glisser et sauter sur les murs",
        duree: 30,
        but: "Ralentir contre un mur, puis rebondir dans l'autre sens.",
        notion: "is_on_wall_only() est vrai contre un mur, en l'air. get_wall_normal() donne la direction qui s'éloigne du mur.",
        arbre: `Joueur : CharacterBody2D, joueur.gd
  CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Contre un mur et en descente, limite la vitesse de chute à 80.",
          "Si le joueur saute contre un mur, pousse-le vers le haut et vers l'extérieur.",
          "Pendant 0,15 seconde après ce saut, ignore les flèches.",
          "Sinon, déplace le personnage normalement.",
          "Construis un puits vertical qu'on remonte uniquement de mur en mur."
        ],
        indice: "Sans le court blocage des flèches, le joueur qui pousse vers le mur annule aussitôt le rebond.",
        solution: `extends CharacterBody2D

@export var vitesse: float = 300.0
@export var force_saut: float = -500.0
@export var glissade: float = 80.0

var blocage: float = 0.0

func _physics_process(delta: float) -> void:
	blocage -= delta
	if not is_on_floor():
		velocity += get_gravity() * delta
	if is_on_wall_only():
		velocity.y = minf(velocity.y, glissade)
	if Input.is_action_just_pressed("ui_accept"):
		if is_on_floor():
			velocity.y = force_saut
		elif is_on_wall_only():
			velocity = Vector2(get_wall_normal().x * vitesse, force_saut)
			blocage = 0.15
	if blocage <= 0:
		velocity.x = Input.get_axis("ui_left", "ui_right") * vitesse
	move_and_slide()`,
        reussite: "Tu peux remonter le puits, et te laisser glisser lentement contre un mur.",
        doc: ["CharacterBody2D", "classes/class_characterbody2d"]
      },
      {
        id: "ruee",
        titre: "Foncer d'un coup",
        duree: 25,
        but: "Créer une ruée rapide, courte, et impossible à répéter sans attendre.",
        notion: "Une capacité a souvent deux durées : celle de l'action et celle de la recharge. Pendant la ruée, le mouvement normal est suspendu.",
        actions: ["ruee"],
        arbre: `Joueur : CharacterBody2D, joueur.gd
  CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Crée l'action « ruee » dans les contrôles du projet.",
          "Retiens le dernier sens regardé par le personnage.",
          "À l'appui, si la recharge est finie, lance une ruée de 0,18 seconde.",
          "Pendant la ruée, garde une vitesse constante et coupe la gravité.",
          "Attends 0,8 seconde avant d'autoriser la suivante."
        ],
        indice: "Compte la recharge à partir du début de la ruée : elle doit donc être plus longue que la ruée elle-même.",
        solution: `extends CharacterBody2D

@export var vitesse: float = 300.0
@export var vitesse_ruee: float = 900.0

var regard: float = 1.0
var ruee: float = 0.0
var recharge: float = 0.0

func _physics_process(delta: float) -> void:
	ruee -= delta
	recharge -= delta
	var axe := Input.get_axis("ui_left", "ui_right")
	if axe != 0:
		regard = signf(axe)
	if Input.is_action_just_pressed("ruee") and recharge <= 0:
		ruee = 0.18
		recharge = 0.8
	if ruee > 0:
		velocity = Vector2(regard * vitesse_ruee, 0)
	else:
		velocity.x = axe * vitesse
		if not is_on_floor():
			velocity += get_gravity() * delta
	move_and_slide()`,
        reussite: "La ruée traverse un trou en ligne droite, et marteler la touche n'accélère rien.",
        doc: ["Input", "classes/class_input"]
      },
      {
        id: "animations",
        titre: "Animer le personnage",
        duree: 30,
        but: "Afficher la bonne animation selon ce que fait le personnage.",
        notion: "AnimatedSprite2D contient plusieurs animations nommées. Une seule fonction décide laquelle jouer, à partir de l'état du personnage.",
        arbre: `Joueur : CharacterBody2D, joueur.gd
  Animation : AnimatedSprite2D
  CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Remplace le Sprite2D par un AnimatedSprite2D et crée une ressource SpriteFrames.",
          "Ajoute les animations repos, course, saut et chute, avec tes images ou celles d'un pack gratuit.",
          "Écris une fonction choisir_animation() qui renvoie un nom.",
          "Vérifie d'abord si le personnage est en l'air, puis s'il avance.",
          "Joue l'animation choisie à la fin de _physics_process()."
        ],
        indice: "Appeler play() avec l'animation déjà en cours ne la relance pas depuis le début. Tu peux donc l'appeler à chaque pas.",
        solution: `extends CharacterBody2D

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	elif Input.is_action_just_pressed("ui_accept"):
		velocity.y = -500
	velocity.x = Input.get_axis("ui_left", "ui_right") * 300
	move_and_slide()
	if velocity.x != 0:
		$Animation.flip_h = velocity.x < 0
	$Animation.play(choisir_animation())

func choisir_animation() -> String:
	if not is_on_floor():
		return "saut" if velocity.y < 0 else "chute"
	if velocity.x != 0:
		return "course"
	return "repos"`,
        reussite: "Les quatre animations s'enchaînent au bon moment, sans clignoter.",
        doc: ["AnimatedSprite2D", "classes/class_animatedsprite2d"]
      },
      {
        id: "projet-heros",
        projet: true,
        titre: "Un héros digne d'un vrai jeu",
        duree: 180,
        but: "Réunir tous ces mouvements dans le héros de ton grand jeu, puis bâtir un niveau pour les mettre à l'épreuve.",
        notion: "Avec autant de règles, l'ordre compte. Le script est découpé en petites fonctions : les délais, le saut, la course, la ruée, puis l'image.",
        actions: ["courir", "ruee"],
        arbre: `Joueur : CharacterBody2D, joueur.gd, groupe joueur
  Animation : AnimatedSprite2D
  CollisionShape2D : CollisionShape2D
  Camera2D : Camera2D
  Sante : Node, sante.gd`,
        consignes: [
          "Repars des fondations de ton grand jeu et remplace l'image du joueur par un AnimatedSprite2D.",
          "Réécris joueur.gd en petites fonctions, une par capacité.",
          "Ajoute l'accélération, le délai de grâce, la mémoire du saut et le saut variable.",
          "Ajoute le double saut, le saut mural et la ruée.",
          "Rends chaque pouvoir activable par une variable : tu les feras débloquer plus tard.",
          "Garde les contacts avec les ennemis et le composant Sante.",
          "Ajoute repousser(), qui servira au module sur le combat.",
          "Construis un niveau en quatre parties : une par pouvoir, puis une qui les mélange.",
          "Fais essayer ce niveau à quelqu'un, puis ajuste les réglages sans toucher au code."
        ],
        indice: "Ajoute une capacité à la fois et teste avant de passer à la suivante. Si deux capacités se gênent, regarde laquelle écrit velocity en dernier.",
        fichiers: [
          ["joueur.gd", `class_name Joueur
extends CharacterBody2D

const GRACE := 0.12

@export var vitesse: float = 250.0
@export var vitesse_course: float = 400.0
@export var acceleration: float = 2000.0
@export var force_saut: float = -500.0
@export var vitesse_ruee: float = 900.0
@export var limite_chute: float = 1200.0
@export_group("Pouvoirs")
@export var sauts_en_air: int = 1
@export var peut_grimper: bool = true
@export var peut_ruer: bool = true

var regard: float = 1.0
var delai_sol: float = 0.0
var saut_demande: float = 0.0
var sauts_restants: int = 0
var blocage: float = 0.0
var ruee: float = 0.0
var recharge: float = 0.0
var protection: float = 0.0

@onready var sante: Sante = $Sante

func _ready() -> void:
	sante.changee.connect(func(vie: int, maximum: int) -> void: Evenements.vie_changee.emit(vie, maximum))
	sante.epuisee.connect(func() -> void: Evenements.joueur_vaincu.emit())

func _physics_process(delta: float) -> void:
	compter_delais(delta)
	if ruee > 0:
		velocity = Vector2(regard * vitesse_ruee, 0)
	else:
		tomber(delta)
		sauter()
		courir(delta)
		lancer_ruee()
	move_and_slide()
	verifier_contacts()
	animer()
	if position.y > limite_chute:
		sante.blesser(sante.maximum)

func compter_delais(delta: float) -> void:
	saut_demande -= delta
	blocage -= delta
	ruee -= delta
	recharge -= delta
	protection = maxf(protection - delta, 0)
	if is_on_floor():
		delai_sol = GRACE
		sauts_restants = sauts_en_air
	else:
		delai_sol -= delta

func tomber(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * (1.5 if velocity.y > 0 else 1.0) * delta
	if peut_grimper and is_on_wall_only():
		velocity.y = minf(velocity.y, 80)

func sauter() -> void:
	if Input.is_action_just_pressed("ui_accept"):
		saut_demande = GRACE
	if Input.is_action_just_released("ui_accept") and velocity.y < 0:
		velocity.y *= 0.4
	if saut_demande <= 0:
		return
	if delai_sol > 0:
		velocity.y = force_saut
		delai_sol = 0
	elif peut_grimper and is_on_wall_only():
		velocity = Vector2(get_wall_normal().x * vitesse_course, force_saut)
		blocage = 0.15
	elif sauts_restants > 0:
		sauts_restants -= 1
		velocity.y = force_saut * 0.85
	else:
		return
	saut_demande = 0

func courir(delta: float) -> void:
	if blocage > 0:
		return
	var axe := Input.get_axis("ui_left", "ui_right")
	if axe != 0:
		regard = signf(axe)
	var allure := vitesse_course if Input.is_action_pressed("courir") else vitesse
	velocity.x = move_toward(velocity.x, axe * allure, acceleration * delta)

func lancer_ruee() -> void:
	if peut_ruer and recharge <= 0 and Input.is_action_just_pressed("ruee"):
		ruee = 0.18
		recharge = 0.8

func repousser(force: Vector2) -> void:
	velocity = force
	blocage = 0.2
	ruee = 0

func verifier_contacts() -> void:
	for i in get_slide_collision_count():
		var choc := get_slide_collision(i)
		var autre := choc.get_collider()
		if not autre is Ennemi:
			continue
		if choc.get_normal().y < -0.5:
			autre.sante.blesser(1)
			velocity.y = force_saut * 0.6
		else:
			subir_contact(autre.global_position)

func subir_contact(origine: Vector2) -> void:
	if protection == 0:
		protection = 1.0
		sante.blesser(1)
		repousser(Vector2(signf(global_position.x - origine.x) * 300, -200))

func animer() -> void:
	$Animation.flip_h = regard < 0
	if not is_on_floor():
		$Animation.play("saut" if velocity.y < 0 else "chute")
	elif absf(velocity.x) > 10:
		$Animation.play("course")
	else:
		$Animation.play("repos")`]
        ],
        reussite: "Le niveau se termine avec tous les pouvoirs, et couper un pouvoir dans l'inspecteur bloque bien la partie qui le demande.",
        bonus: "Affiche une traînée pendant la ruée, avec des copies transparentes du héros effacées par un Tween.",
        doc: ["CharacterBody2D", "classes/class_characterbody2d"]
      }
    ]
  },
  {
    id: "combat",
    titre: "Créer un système de combat",
    resume: "Zones d'attaque, projectiles, recul et impacts.",
    exercices: [
      {
        id: "couches",
        titre: "Choisir qui touche qui",
        duree: 20,
        but: "Empêcher les ennemis de se bloquer entre eux, sans rien changer au code.",
        notion: "Collision Layer dit où se trouve un objet, et Collision Mask ce qu'il regarde. Des couches bien nommées évitent beaucoup de conditions dans le code.",
        consignes: [
          "Dans Paramètres du projet > Noms des couches > Physique 2D, nomme quatre couches : monde, joueur, ennemis, attaques.",
          "Place le sol sur « monde », et chaque personnage sur sa couche.",
          "Règle les masques : le joueur voit le monde et les ennemis, un ennemi voit le monde et le joueur.",
          "Fais se croiser deux ennemis : ils doivent se traverser.",
          "Active Déboguer > Formes de collision visibles et vérifie chaque cas."
        ],
        indice: "Si un personnage traverse le sol, son masque ne contient pas la couche « monde ».",
        reussite: "Les ennemis se traversent, mais le joueur et le sol les arrêtent toujours.",
        doc: ["Introduction à la physique", "tutorials/physics/physics_introduction"]
      },
      {
        id: "zones-attaque",
        titre: "Séparer attaque et défense",
        duree: 30,
        but: "Créer deux zones réutilisables : une qui frappe et une qui reçoit.",
        notion: "Le corps sert à se déplacer, et des Area2D gèrent les coups. Une épée, un piège ou une balle utilisent alors la même zone d'attaque.",
        arbre: `Scene : Node2D
  Piege : Area2D, zone_attaque.gd
    CollisionShape2D : CollisionShape2D
  Mannequin : Node2D
    Sante : Node, sante.gd
    ZoneSensible : Area2D, zone_sensible.gd
      CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Reprends le composant Sante du module sur l'architecture.",
          "Crée la classe ZoneSensible, avec une méthode recevoir() qui blesse la Sante de son parent.",
          "Crée la classe ZoneAttaque, avec des dégâts réglables.",
          "Quand une ZoneAttaque rencontre une ZoneSensible, elle appelle recevoir().",
          "Ajoute un camp à chaque zone, pour ne pas blesser ses alliés."
        ],
        indice: "Le signal area_entered se déclenche entre deux Area2D. Teste le type avec « if zone is ZoneSensible ».",
        fichiers: [
          ["zone_sensible.gd", `class_name ZoneSensible
extends Area2D

@export var camp: String = "ennemi"

func recevoir(attaque: ZoneAttaque) -> bool:
	if attaque.camp == camp:
		return false
	var sante: Sante = get_parent().get_node("Sante")
	sante.blesser(attaque.degats)
	print("Touché ! Vie : ", sante.vie)
	return true`],
          ["zone_attaque.gd", `class_name ZoneAttaque
extends Area2D

@export var camp: String = "joueur"
@export var degats: int = 1

func _ready() -> void:
	area_entered.connect(_sur_zone)

func _sur_zone(zone: Area2D) -> void:
	if zone is ZoneSensible:
		zone.recevoir(self)`],
          ["sante.gd", `class_name Sante
extends Node

signal changee(vie: int, maximum: int)
signal epuisee

@export var maximum: int = 5

var vie: int

func _ready() -> void:
	vie = maximum

func blesser(degats: int) -> void:
	if vie == 0:
		return
	vie = clampi(vie - degats, 0, maximum)
	changee.emit(vie, maximum)
	if vie == 0:
		epuisee.emit()`]
        ],
        reussite: "Le piège blesse le mannequin, mais plus du tout quand les deux ont le même camp.",
        doc: ["Area2D", "classes/class_area2d"]
      },
      {
        id: "projectile",
        titre: "Tirer vers la souris",
        duree: 25,
        but: "Lancer des projectiles qui avancent et se suppriment tout seuls.",
        notion: "Chaque projectile est une scène indépendante. Il est ajouté au niveau et non au tireur, sinon il suivrait ses mouvements.",
        actions: ["tirer"],
        arbre: `Scene : Node2D
  Tireur : Node2D, tireur.gd

Projectile : Area2D, projectile.gd
  Sprite2D : Sprite2D
  CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Crée la scène Projectile, qui avance dans sa direction à chaque pas.",
          "Supprime-la après deux secondes.",
          "Dans le tireur, charge la scène avec preload().",
          "À l'appui, crée un projectile à la position du tireur.",
          "Oriente-le vers la souris avec direction_to(), puis ajoute-le à la scène courante."
        ],
        indice: "get_tree().create_timer(2.0).timeout.connect(queue_free) supprime le projectile sans ajouter de nœud Timer.",
        fichiers: [
          ["projectile.gd", `extends Area2D

@export var vitesse: float = 700.0

var direction: Vector2 = Vector2.RIGHT

func _ready() -> void:
	rotation = direction.angle()
	get_tree().create_timer(2.0).timeout.connect(queue_free)

func _physics_process(delta: float) -> void:
	position += direction * vitesse * delta`],
          ["tireur.gd", `extends Node2D

const PROJECTILE := preload("res://projectile.tscn")

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("tirer"):
		tirer(global_position.direction_to(get_global_mouse_position()))

func tirer(direction: Vector2) -> void:
	var projectile := PROJECTILE.instantiate()
	projectile.direction = direction
	projectile.global_position = global_position
	get_tree().current_scene.add_child(projectile)`]
        ],
        reussite: "Les tirs partent vers la souris, et l'arbre distant de l'éditeur montre qu'ils disparaissent bien.",
        doc: ["Vector2", "classes/class_vector2"]
      },
      {
        id: "cadence",
        titre: "Limiter la cadence de tir",
        duree: 25,
        but: "Créer deux armes très différentes avec le même script.",
        notion: "Les réglages d'une arme tiennent dans une Resource : cadence, nombre de tirs et dispersion. Le script, lui, ne change pas.",
        actions: ["tirer"],
        arbre: `Tireur : Node2D, tireur.gd`,
        consignes: [
          "Crée une classe FicheArme : nom, délai entre deux tirs, nombre de projectiles et dispersion en degrés.",
          "Dans le tireur, attends la fin du délai avant de tirer à nouveau.",
          "Autorise le tir continu tant que la touche est tenue.",
          "Répartis les projectiles dans l'angle de dispersion.",
          "Crée deux fiches : une mitraillette et un fusil à cinq tirs."
        ],
        indice: "lerpf(-a, a, i / float(n - 1)) répartit n valeurs entre -a et a. Attention au cas où il n'y a qu'un projectile.",
        fichiers: [
          ["fiche_arme.gd", `class_name FicheArme
extends Resource

@export var nom: String = "Fusil"
@export var delai: float = 0.6
@export var nombre: int = 5
@export var dispersion: float = 20.0`],
          ["tireur.gd", `extends Node2D

@export var arme: FicheArme

var attente: float = 0.0

func _ready() -> void:
	if arme == null:
		arme = FicheArme.new()

func _process(delta: float) -> void:
	attente -= delta
	if Input.is_action_pressed("tirer") and attente <= 0:
		attente = arme.delai
		var visee := global_position.direction_to(get_global_mouse_position())
		for angle in angles():
			tirer(visee.rotated(deg_to_rad(angle)))

func angles() -> Array[float]:
	if arme.nombre == 1:
		return [0.0]
	var liste: Array[float] = []
	for i in arme.nombre:
		liste.append(lerpf(-arme.dispersion, arme.dispersion, i / float(arme.nombre - 1)))
	return liste

func tirer(direction: Vector2) -> void:
	print(arme.nom, " tire vers ", direction)`]
        ],
        reussite: "Changer de fiche change complètement l'arme, et la cadence ne dépend pas de la vitesse de tes clics.",
        doc: ["Ressources", "tutorials/scripting/resources"]
      },
      {
        id: "recul",
        titre: "Repousser la cible",
        duree: 20,
        but: "Faire reculer un ennemi touché, puis lui rendre le contrôle.",
        notion: "Le recul est une vitesse à part, qui s'ajoute au mouvement et diminue vite. L'ennemi continue ainsi d'agir normalement.",
        arbre: `Ennemi : CharacterBody2D, ennemi.gd
  Sprite2D : Sprite2D
  CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Crée une variable recul de type Vector2.",
          "Écris repousser(), qui reçoit la position de l'attaquant et une force.",
          "Calcule la direction qui s'éloigne de l'attaquant.",
          "À chaque pas, ajoute recul à velocity et ramène-le vers zéro.",
          "Teste en appuyant sur Espace, avec un attaquant placé à gauche puis à droite."
        ],
        indice: "Un Vector2 a aussi une méthode move_toward(), qui le rapproche d'un autre vecteur.",
        solution: `extends CharacterBody2D

@export var vitesse: float = 60.0
@export var amorti: float = 1200.0

var recul: Vector2 = Vector2.ZERO

func _physics_process(delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		repousser(global_position + Vector2.RIGHT * 50, 400)
	velocity = Vector2(vitesse, 0) + recul
	recul = recul.move_toward(Vector2.ZERO, amorti * delta)
	move_and_slide()

func repousser(origine: Vector2, force: float) -> void:
	recul = origine.direction_to(global_position) * force`,
        reussite: "L'ennemi part dans le sens opposé à l'attaquant, puis reprend sa marche.",
        doc: ["Vector2", "classes/class_vector2"]
      },
      {
        id: "invincibilite",
        titre: "Protéger après un coup",
        duree: 20,
        but: "Rendre le héros intouchable et clignotant pendant une seconde après un coup.",
        notion: "Sans protection, un ennemi collé au héros le vide de sa vie en un instant. await attend la fin d'une action avant de continuer la fonction.",
        arbre: `Heros : Node2D, heros.gd
  Sprite2D : Sprite2D`,
        consignes: [
          "Crée une variable intouchable.",
          "Dans blesser(), quitte la fonction si elle est vraie.",
          "Sinon, retire la vie et active la protection.",
          "Fais clignoter l'image avec un Tween en boucle.",
          "Attends la fin du Tween avec await, puis désactive la protection."
        ],
        indice: "tween.set_loops(5) répète toute la séquence cinq fois. await tween.finished attend la fin.",
        solution: `extends Node2D

var vie: int = 5
var intouchable: bool = false

func _process(_delta: float) -> void:
	if Input.is_action_pressed("ui_accept"):
		blesser(1)

func blesser(degats: int) -> void:
	if intouchable:
		return
	vie = maxi(vie - degats, 0)
	print("Vie : ", vie)
	intouchable = true
	var tween := create_tween().set_loops(5)
	tween.tween_property($Sprite2D, "modulate:a", 0.2, 0.1)
	tween.tween_property($Sprite2D, "modulate:a", 1.0, 0.1)
	await tween.finished
	intouchable = false`,
        reussite: "En gardant Espace enfoncé, tu perds environ une vie par seconde et pas davantage.",
        doc: ["Tween", "classes/class_tween"]
      },
      {
        id: "barre-vie",
        titre: "Afficher une barre de vie",
        duree: 20,
        but: "Créer une barre qui suit la vie en douceur et change de couleur.",
        notion: "ProgressBar affiche une valeur entre un minimum et un maximum. La barre écoute le composant Sante et ne contient aucune règle de jeu.",
        arbre: `Ennemi : Node2D, ennemi.gd
  Sante : Node, sante.gd
  BarreVie : ProgressBar, barre_vie.gd`,
        consignes: [
          "Crée une scène BarreVie avec un ProgressBar, et cache le pourcentage dans l'inspecteur.",
          "Écris suivre(), qui reçoit une Sante et se connecte à son signal changee.",
          "Règle max_value et value au départ.",
          "À chaque changement, anime value avec un Tween.",
          "Passe la barre en rouge sous 30 % de vie."
        ],
        indice: "Si un Tween est déjà en cours, arrête-le avec kill() avant d'en créer un autre. Sinon, les deux se disputent la barre.",
        fichiers: [
          ["barre_vie.gd", `extends ProgressBar

var tween: Tween

func suivre(sante: Sante) -> void:
	max_value = sante.maximum
	value = sante.vie
	sante.changee.connect(_sur_changement)

func _sur_changement(vie: int, maximum: int) -> void:
	max_value = maximum
	modulate = Color.INDIAN_RED if vie < maximum * 0.3 else Color.WHITE
	if tween:
		tween.kill()
	tween = create_tween()
	tween.tween_property(self, "value", vie, 0.2)`],
          ["ennemi.gd", `extends Node2D

func _ready() -> void:
	$BarreVie.suivre($Sante)

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		$Sante.blesser(4)`],
          ["sante.gd", `class_name Sante
extends Node

signal changee(vie: int, maximum: int)
signal epuisee

@export var maximum: int = 10

var vie: int

func _ready() -> void:
	vie = maximum

func blesser(degats: int) -> void:
	if vie == 0:
		return
	vie = clampi(vie - degats, 0, maximum)
	changee.emit(vie, maximum)
	if vie == 0:
		epuisee.emit()`]
        ],
        reussite: "La barre descend en douceur, même si tu frappes très vite, puis devient rouge.",
        doc: ["ProgressBar", "classes/class_progressbar"]
      },
      {
        id: "impact",
        titre: "Donner de la force aux coups",
        duree: 20,
        but: "Figer le jeu un très court instant quand un coup porte.",
        notion: "Engine.time_scale règle la vitesse du temps. Un arrêt de quelques centièmes de seconde suffit pour qu'un coup paraisse puissant.",
        arbre: `Scene : Node2D, scene.gd
  Cible : Sprite2D`,
        consignes: [
          "Écris une fonction impact() qui reçoit une durée.",
          "Passe time_scale à 0.05, attends, puis remets 1.",
          "Utilise un minuteur qui ignore time_scale, sinon l'attente serait vingt fois plus longue.",
          "Agrandis brièvement la cible, puis rends-lui sa taille.",
          "Compare un coup de 0,05 seconde et un coup de 0,15 seconde."
        ],
        indice: "Le quatrième paramètre de create_timer() est ignore_time_scale : create_timer(duree, true, false, true).",
        solution: `extends Node2D

func _process(_delta: float) -> void:
	$Cible.rotation += 0.05 * Engine.time_scale
	if Input.is_action_just_pressed("ui_accept"):
		impact(0.08)

func impact(duree: float) -> void:
	Engine.time_scale = 0.05
	$Cible.scale = Vector2(1.4, 1.4)
	await get_tree().create_timer(duree, true, false, true).timeout
	Engine.time_scale = 1.0
	var tween := create_tween()
	tween.tween_property($Cible, "scale", Vector2.ONE, 0.15)`,
        reussite: "Le coup marque un arrêt net, et le jeu reprend toujours à sa vitesse normale.",
        doc: ["Engine", "classes/class_engine"]
      },
      {
        id: "projet-arene",
        projet: true,
        titre: "L'arène aux vagues d'ennemis",
        duree: 240,
        but: "Donner une épée et des projectiles à ton héros, puis survivre à des vagues de plus en plus dures.",
        notion: "Le combat s'ajoute avec de nouveaux composants. Le script du joueur ne change pas du tout, et c'est tout l'intérêt de ton architecture.",
        actions: ["courir", "ruee", "attaquer", "tirer"],
        arbre: `Arene : Node2D, arene.gd
  Sol : StaticBody2D
    Image : ColorRect
    CollisionShape2D : CollisionShape2D
  Joueur : joueur.tscn
  Interface : interface.tscn

Joueur : CharacterBody2D, joueur.gd, groupe joueur
  Animation : AnimatedSprite2D
  CollisionShape2D : CollisionShape2D
  Camera2D : Camera2D
  Sante : Node, sante.gd
  ZoneSensible : Area2D, zone_sensible.gd
    CollisionShape2D : CollisionShape2D
  Attaque : Node2D, attaque.gd
    Lame : Area2D, zone_attaque.gd
      CollisionShape2D : CollisionShape2D

Ennemi : CharacterBody2D, ennemi.gd
  Sprite2D : Sprite2D
  CollisionShape2D : CollisionShape2D
  Sante : Node, sante.gd
  ZoneSensible : Area2D, zone_sensible.gd
    CollisionShape2D : CollisionShape2D
  BarreVie : ProgressBar, barre_vie.gd

ChauveSouris : CharacterBody2D, chauve_souris.gd
  Sprite2D : Sprite2D
  CollisionShape2D : CollisionShape2D
  Sante : Node, sante.gd
  ZoneSensible : Area2D, zone_sensible.gd
    CollisionShape2D : CollisionShape2D
  BarreVie : ProgressBar, barre_vie.gd

Projectile : Area2D, projectile.gd
  Sprite2D : Sprite2D
  CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Range le joueur, les ennemis, le monde et les attaques sur leurs propres couches de collision.",
          "Ajoute ZoneAttaque et ZoneSensible, avec les camps, le recul et un délai de protection.",
          "Crée Projectile, qui étend ZoneAttaque.",
          "Ajoute au héros un nœud Attaque : la touche « attaquer » active la lame un court instant, « tirer » lance un projectile.",
          "Place la lame du côté où regarde le héros, et limite la cadence des deux attaques.",
          "Ajoute une barre de vie et une ZoneSensible à chaque ennemi.",
          "Ajoute l'arrêt sur image quand un coup porte.",
          "Décris les vagues dans un tableau : quels ennemis et combien.",
          "Lance la vague suivante quand le groupe « ennemis » est vide, et annonce-la à l'écran.",
          "Équilibre au moins cinq vagues, et règle le camp de la ZoneSensible du héros sur « joueur »."
        ],
        indice: "La lame garde monitoring à false au repos. Quand tu l'actives, area_entered se déclenche aussi pour les zones déjà présentes.",
        fichiers: [
          ["zone_attaque.gd", `class_name ZoneAttaque
extends Area2D

signal touche

@export var camp: String = "joueur"
@export var degats: int = 1
@export var recul: float = 250.0

func _ready() -> void:
	area_entered.connect(_sur_zone)

func _sur_zone(zone: Area2D) -> void:
	if zone is ZoneSensible and zone.recevoir(self):
		touche.emit()`],
          ["zone_sensible.gd", `class_name ZoneSensible
extends Area2D

@export var camp: String = "ennemi"
@export var protection: float = 0.2

var delai: float = 0.0

func _physics_process(delta: float) -> void:
	delai -= delta

func recevoir(attaque: ZoneAttaque) -> bool:
	if delai > 0 or attaque.camp == camp:
		return false
	delai = protection
	var corps := get_parent()
	corps.get_node("Sante").blesser(attaque.degats)
	if corps.has_method("repousser"):
		var sens := signf(global_position.x - attaque.global_position.x)
		corps.repousser(Vector2(sens * attaque.recul, -120))
	return true`],
          ["projectile.gd", `class_name Projectile
extends ZoneAttaque

@export var vitesse: float = 700.0

var direction: Vector2 = Vector2.RIGHT

func _ready() -> void:
	super()
	rotation = direction.angle()
	touche.connect(queue_free)
	body_entered.connect(_sur_corps)
	get_tree().create_timer(2.0).timeout.connect(queue_free)

func _physics_process(delta: float) -> void:
	position += direction * vitesse * delta

func _sur_corps(corps: Node2D) -> void:
	if corps is StaticBody2D:
		queue_free()`],
          ["attaque.gd", `extends Node2D

const PROJECTILE := preload("res://projectile.tscn")

@export var delai_lame: float = 0.35
@export var delai_tir: float = 0.5

var attente: float = 0.0

@onready var joueur: Joueur = get_parent()

func _ready() -> void:
	$Lame.monitoring = false
	$Lame.touche.connect(_sur_impact)

func _physics_process(delta: float) -> void:
	attente -= delta
	scale.x = joueur.regard
	if attente > 0:
		return
	if Input.is_action_just_pressed("attaquer"):
		attente = delai_lame
		frapper()
	elif Input.is_action_just_pressed("tirer"):
		attente = delai_tir
		tirer()

func frapper() -> void:
	$Lame.monitoring = true
	await get_tree().create_timer(0.15).timeout
	$Lame.monitoring = false

func tirer() -> void:
	var projectile: Projectile = PROJECTILE.instantiate()
	projectile.direction = Vector2(joueur.regard, 0)
	projectile.position = global_position
	get_tree().current_scene.add_child(projectile)

func _sur_impact() -> void:
	Engine.time_scale = 0.05
	await get_tree().create_timer(0.05, true, false, true).timeout
	Engine.time_scale = 1.0`],
          ["barre_vie.gd", `extends ProgressBar

var tween: Tween

func _ready() -> void:
	var sante: Sante = get_parent().get_node("Sante")
	sante.changee.connect(_sur_changement)
	_sur_changement(sante.vie, sante.maximum)

func _sur_changement(vie: int, maximum: int) -> void:
	max_value = maximum
	visible = vie < maximum
	if tween:
		tween.kill()
	tween = create_tween()
	tween.tween_property(self, "value", vie, 0.2)`],
          ["arene.gd", `extends Node2D

const MODELES := {
	"gobelin": preload("res://ennemi.tscn"),
	"chauve-souris": preload("res://chauve_souris.tscn"),
}

@export var largeur: float = 900.0

var vagues: Array[Dictionary] = [
	{"gobelin": 2},
	{"gobelin": 2, "chauve-souris": 1},
	{"gobelin": 3, "chauve-souris": 3},
]
var numero: int = 0
var en_pause: bool = false

func _ready() -> void:
	var sante: Sante = $Joueur.sante
	Evenements.vie_changee.emit(sante.vie, sante.maximum)
	Evenements.joueur_vaincu.connect(func() -> void: get_tree().reload_current_scene.call_deferred())
	lancer_vague()

func _process(_delta: float) -> void:
	if en_pause or not get_tree().get_nodes_in_group("ennemis").is_empty():
		return
	numero += 1
	en_pause = true
	if numero == vagues.size():
		Evenements.message.emit("Arène terminée !")
		return
	Evenements.message.emit("Vague %s" % (numero + 1))
	await get_tree().create_timer(1.5).timeout
	lancer_vague()
	en_pause = false

func lancer_vague() -> void:
	for nom in vagues[numero]:
		for i in vagues[numero][nom]:
			var ennemi: Ennemi = MODELES[nom].instantiate()
			ennemi.position = Vector2(randf_range(200, largeur), 300)
			add_child(ennemi)`]
        ],
        reussite: "Les cinq vagues s'enchaînent, les deux attaques sont utiles, et tu perds quand tu joues mal, pas par malchance.",
        bonus: "Entre deux vagues, propose trois améliorations au choix, comme plus de dégâts ou plus de vie.",
        doc: ["Area2D", "classes/class_area2d"]
      }
    ]
  },
  {
    id: "intelligence",
    titre: "Programmer des ennemis intelligents",
    resume: "Vision, états, chemins et combats de boss.",
    exercices: [
      {
        id: "bord-du-vide",
        titre: "Ne pas tomber dans le vide",
        duree: 20,
        but: "Faire patrouiller un ennemi sur n'importe quelle plateforme.",
        notion: "Un RayCast2D lance un rayon et dit s'il touche quelque chose. Placé devant les pieds, il voit le bord avant l'ennemi.",
        arbre: `Ennemi : CharacterBody2D, ennemi.gd
  Sprite2D : Sprite2D
  CollisionShape2D : CollisionShape2D
  Vide : RayCast2D`,
        consignes: [
          "Ajoute un RayCast2D dirigé vers le bas, un peu plus long que la moitié du corps.",
          "Décale-le devant l'ennemi, selon sa direction.",
          "Si l'ennemi est au sol et que le rayon ne touche rien, fais demi-tour.",
          "Fais aussi demi-tour contre un mur.",
          "Pose l'ennemi sur trois plateformes de largeurs différentes."
        ],
        indice: "Après avoir déplacé le rayon, appelle force_raycast_update(). Sinon, il garde le résultat du pas précédent.",
        solution: `extends CharacterBody2D

@export var vitesse: float = 80.0
@export var avance: float = 16.0

var direction: float = 1.0

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	elif is_on_wall() or not sol_devant():
		direction = -direction
	velocity.x = direction * vitesse
	move_and_slide()

func sol_devant() -> bool:
	$Vide.position.x = direction * avance
	$Vide.force_raycast_update()
	return $Vide.is_colliding()`,
        reussite: "L'ennemi parcourt toute la plateforme et ne tombe jamais.",
        doc: ["RayCast2D", "classes/class_raycast2d"]
      },
      {
        id: "poursuite",
        titre: "Poursuivre le joueur",
        duree: 20,
        but: "Faire approcher un ennemi volant quand le joueur entre dans son territoire.",
        notion: "Une grande Area2D sert de zone d'alerte. L'ennemi retient sa cible en entrant et l'oublie en sortant.",
        arbre: `Ennemi : CharacterBody2D, ennemi.gd
  Sprite2D : Sprite2D
  CollisionShape2D : CollisionShape2D
  Alerte : Area2D
    CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Ajoute une Area2D nommée Alerte, avec un grand cercle.",
          "Garde la cible dans une variable, vide au départ.",
          "Remplis-la quand le joueur entre, vide-la quand il sort.",
          "Avec une cible, dirige l'ennemi vers elle et arrête-le à 40 pixels.",
          "Sans cible, ramène-le doucement à sa position de départ."
        ],
        indice: "Teste « if cible » avant de l'utiliser : la variable vaut null quand personne n'est là.",
        solution: `extends CharacterBody2D

@export var vitesse: float = 140.0

var cible: Node2D
var depart: Vector2

func _ready() -> void:
	depart = global_position
	$Alerte.body_entered.connect(_sur_entree)
	$Alerte.body_exited.connect(_sur_sortie)

func _physics_process(_delta: float) -> void:
	var but := cible.global_position if cible else depart
	var arret := 40.0 if cible else 4.0
	if global_position.distance_to(but) > arret:
		velocity = global_position.direction_to(but) * vitesse
	else:
		velocity = Vector2.ZERO
	move_and_slide()

func _sur_entree(corps: Node2D) -> void:
	if corps.is_in_group("joueur"):
		cible = corps

func _sur_sortie(corps: Node2D) -> void:
	if corps == cible:
		cible = null`,
        reussite: "L'ennemi te suit dans sa zone, puis rentre chez lui quand tu t'échappes.",
        doc: ["Area2D", "classes/class_area2d"]
      },
      {
        id: "ligne-de-vue",
        titre: "Se cacher derrière un mur",
        duree: 25,
        but: "Faire réagir un garde seulement s'il voit vraiment le joueur.",
        notion: "Voir demande trois conditions : assez près, dans le bon angle, et rien entre les deux. Le produit scalaire dot() mesure si deux directions se ressemblent.",
        arbre: `Garde : Node2D, garde.gd
  Sprite2D : Sprite2D
  Vue : RayCast2D`,
        consignes: [
          "Écris une fonction voit() qui reçoit une cible et renvoie un booléen.",
          "Refuse si la cible est trop loin.",
          "Refuse si elle est hors du champ de vision, avec dot().",
          "Dirige le rayon vers elle et vérifie que le premier objet touché est bien la cible.",
          "Change la couleur du garde quand il te voit, et cache-toi derrière un mur pour tester."
        ],
        indice: "Pour deux directions de longueur 1, dot() vaut 1 dans le même sens, 0 à angle droit et -1 à l'opposé. Un champ de 90 degrés correspond à environ 0,7.",
        solution: `extends Node2D

@export var portee: float = 350.0
@export var ouverture: float = 0.7

var regard: Vector2 = Vector2.RIGHT

func _physics_process(_delta: float) -> void:
	var joueur: Node2D = get_tree().get_first_node_in_group("joueur")
	$Sprite2D.modulate = Color.RED if joueur and voit(joueur) else Color.WHITE

func voit(cible: Node2D) -> bool:
	var ecart := cible.global_position - global_position
	if ecart.length() > portee:
		return false
	if regard.dot(ecart.normalized()) < ouverture:
		return false
	$Vue.target_position = to_local(cible.global_position)
	$Vue.force_raycast_update()
	return $Vue.get_collider() == cible`,
        reussite: "Le garde t'ignore dans son dos, au loin et derrière un mur.",
        doc: ["RayCast2D", "classes/class_raycast2d"]
      },
      {
        id: "machine-etats",
        titre: "Organiser un comportement en états",
        duree: 35,
        but: "Créer un garde qui patrouille, poursuit, puis cherche le joueur perdu.",
        notion: "Une machine à états n'exécute qu'un comportement à la fois. Chaque état dit quoi faire et quand passer à un autre.",
        arbre: `Garde : Node2D, garde.gd`,
        consignes: [
          "Crée un enum avec PATROUILLE, POURSUITE et RECHERCHE.",
          "Écris une fonction par état, appelée depuis un match.",
          "Fais passer tous les changements par une seule fonction changer_etat().",
          "En poursuite, reviens en recherche si le joueur s'éloigne trop.",
          "Après deux secondes de recherche sans succès, reprends la patrouille."
        ],
        indice: "Affiche chaque changement d'état dans la console. C'est le meilleur moyen de comprendre un ennemi qui se comporte bizarrement.",
        solution: `extends Node2D

enum Etat { PATROUILLE, POURSUITE, RECHERCHE }

@export var vue: float = 200.0

var etat: Etat = Etat.PATROUILLE
var temps: float = 0.0
var depart: Vector2

func _ready() -> void:
	depart = position

func _physics_process(delta: float) -> void:
	temps += delta
	match etat:
		Etat.PATROUILLE:
			patrouiller()
		Etat.POURSUITE:
			poursuivre(delta)
		Etat.RECHERCHE:
			chercher()

func changer_etat(nouveau: Etat) -> void:
	print(Etat.keys()[etat], " -> ", Etat.keys()[nouveau])
	etat = nouveau
	temps = 0.0

func patrouiller() -> void:
	position.x = depart.x + sin(temps) * 80
	if distance_joueur() < vue:
		changer_etat(Etat.POURSUITE)

func poursuivre(delta: float) -> void:
	var joueur: Node2D = get_tree().get_first_node_in_group("joueur")
	if joueur:
		position = position.move_toward(joueur.global_position, 120 * delta)
	if distance_joueur() > vue * 1.5:
		changer_etat(Etat.RECHERCHE)

func chercher() -> void:
	rotation = sin(temps * 5) * 0.4
	if distance_joueur() < vue:
		rotation = 0
		changer_etat(Etat.POURSUITE)
	elif temps > 2:
		rotation = 0
		depart = position
		changer_etat(Etat.PATROUILLE)

func distance_joueur() -> float:
	var joueur: Node2D = get_tree().get_first_node_in_group("joueur")
	return position.distance_to(joueur.global_position) if joueur else INF`,
        reussite: "La console montre des changements d'état logiques, et le garde ne clignote jamais entre deux états.",
        doc: ["Les bases de GDScript", "tutorials/scripting/gdscript/gdscript_basics"]
      },
      {
        id: "navigation",
        titre: "Contourner les obstacles",
        duree: 30,
        but: "Faire trouver son chemin à un ennemi dans un labyrinthe vu de dessus.",
        notion: "Une NavigationRegion2D décrit où l'on peut marcher. Un NavigationAgent2D y calcule le chemin, et donne le prochain point à atteindre.",
        arbre: `Ennemi : CharacterBody2D, ennemi.gd
  Sprite2D : Sprite2D
  CollisionShape2D : CollisionShape2D
  NavigationAgent2D : NavigationAgent2D`,
        consignes: [
          "Dans ton niveau, ajoute une NavigationRegion2D et dessine la zone de marche autour des murs.",
          "Ajoute un NavigationAgent2D à l'ennemi.",
          "Toutes les 0,3 seconde, donne-lui la position du joueur comme cible.",
          "Avance vers get_next_path_position().",
          "Active Déboguer > Navigation visible pour voir le chemin."
        ],
        indice: "Au tout premier pas, la carte de navigation n'est pas encore prête. La première cible est donc donnée après un court délai.",
        solution: `extends CharacterBody2D

@export var vitesse: float = 130.0

var attente: float = 0.3

func _physics_process(delta: float) -> void:
	attente -= delta
	if attente <= 0:
		attente = 0.3
		var joueur: Node2D = get_tree().get_first_node_in_group("joueur")
		if joueur:
			$NavigationAgent2D.target_position = joueur.global_position
	if $NavigationAgent2D.is_navigation_finished():
		return
	var point: Vector2 = $NavigationAgent2D.get_next_path_position()
	velocity = global_position.direction_to(point) * vitesse
	move_and_slide()`,
        reussite: "L'ennemi fait le tour des murs et change de route quand tu bouges.",
        doc: ["Navigation 2D", "tutorials/navigation/navigation_introduction_2d"]
      },
      {
        id: "tir-anticipe",
        titre: "Viser là où le joueur sera",
        duree: 25,
        but: "Créer une tourelle qui touche une cible en mouvement.",
        notion: "Un projectile met du temps à arriver. En multipliant la vitesse de la cible par ce temps, on devine sa future position.",
        arbre: `Tourelle : Node2D, tourelle.gd
  Timer : Timer`,
        consignes: [
          "Calcule le temps de vol : distance divisée par la vitesse du projectile.",
          "Ajoute à la position de la cible sa vitesse multipliée par ce temps.",
          "Écris cette logique dans une fonction qui renvoie le point à viser.",
          "Tire à chaque signal du Timer avec ta scène Projectile.",
          "Ajoute un réglage precision entre 0 et 1, pour rendre la tourelle plus ou moins forte."
        ],
        indice: "Une tourelle parfaite est frustrante. lerp() entre la position actuelle et la position prévue donne un bon réglage de difficulté.",
        solution: `extends Node2D

@export var vitesse_projectile: float = 400.0
@export_range(0, 1) var precision: float = 0.8

func _ready() -> void:
	$Timer.timeout.connect(_sur_tir)

func _sur_tir() -> void:
	var joueur: CharacterBody2D = get_tree().get_first_node_in_group("joueur")
	if joueur:
		var point := point_a_viser(joueur.global_position, joueur.velocity)
		print("Tir vers ", global_position.direction_to(point))

func point_a_viser(position_cible: Vector2, vitesse_cible: Vector2) -> Vector2:
	var temps_de_vol := global_position.distance_to(position_cible) / vitesse_projectile
	var prevue := position_cible + vitesse_cible * temps_de_vol
	return position_cible.lerp(prevue, precision)`,
        reussite: "À précision 1, la tourelle touche un joueur qui court tout droit. À 0, elle tire toujours derrière lui.",
        doc: ["Vector2", "classes/class_vector2"]
      },
      {
        id: "essaim",
        titre: "Créer un essaim",
        duree: 30,
        but: "Faire voler un groupe d'ennemis ensemble, sans qu'ils se superposent.",
        notion: "Un comportement de groupe naît de règles simples. Ici, chacun va vers la cible et s'écarte de ses voisins trop proches.",
        arbre: `Essaim : Node2D, essaim.gd

Abeille : Node2D, abeille.gd
  Sprite2D : Sprite2D`,
        consignes: [
          "Crée une scène Abeille, membre du groupe « essaim ».",
          "Calcule une force vers la souris.",
          "Calcule une force d'écartement, plus forte quand un voisin est très proche.",
          "Additionne les deux forces et limite la vitesse avec limit_length().",
          "Fais apparaître trente abeilles et règle le poids de chaque force."
        ],
        indice: "Pour s'écarter d'un voisin, additionne (ma position - la sienne) divisé par la distance au carré. Ignore-toi toi-même dans la boucle.",
        fichiers: [
          ["abeille.gd", `extends Node2D

@export var vitesse_max: float = 260.0
@export var espace: float = 40.0

var vitesse: Vector2 = Vector2.ZERO
var cible: Vector2

func _ready() -> void:
	add_to_group("essaim")

func _process(delta: float) -> void:
	var force := position.direction_to(cible) * 400 + ecartement() * 6000
	vitesse = (vitesse + force * delta).limit_length(vitesse_max)
	position += vitesse * delta

func ecartement() -> Vector2:
	var total := Vector2.ZERO
	for voisine: Node2D in get_tree().get_nodes_in_group("essaim"):
		var ecart := position - voisine.position
		if voisine != self and ecart.length() < espace:
			total += ecart / maxf(ecart.length_squared(), 1.0)
	return total`],
          ["essaim.gd", `extends Node2D

const ABEILLE := preload("res://abeille.tscn")

@export var nombre: int = 30

func _ready() -> void:
	for i in nombre:
		var abeille := ABEILLE.instantiate()
		abeille.position = Vector2(randf_range(0, 400), randf_range(0, 400))
		add_child(abeille)

func _process(_delta: float) -> void:
	for abeille in get_children():
		abeille.cible = get_global_mouse_position()`]
        ],
        reussite: "L'essaim suit la souris comme un nuage vivant, et les abeilles gardent leurs distances.",
        doc: ["Vector2", "classes/class_vector2"]
      },
      {
        id: "boss",
        titre: "Un boss en plusieurs phases",
        duree: 40,
        but: "Créer un boss qui change de comportement quand il perd de la vie.",
        notion: "await permet d'écrire un enchaînement d'attaques comme une liste d'étapes. La phase dépend de la vie restante, et rend le combat plus intense.",
        arbre: `Boss : Node2D, boss.gd
  Sprite2D : Sprite2D`,
        consignes: [
          "Donne 30 points de vie au boss, et calcule sa phase à partir de sa vie.",
          "Écris trois attaques : charge, pluie de projectiles et repos. Un message suffit pour commencer.",
          "Décris l'enchaînement de chaque phase dans un dictionnaire de tableaux.",
          "Crée une boucle qui joue ces attaques l'une après l'autre avec await.",
          "Avant chaque attaque, fais changer le boss de couleur pour prévenir le joueur.",
          "Arrête la boucle quand il est vaincu."
        ],
        indice: "call(nom) appelle une méthode à partir de son nom, et await call(nom) attend qu'elle se termine.",
        solution: `extends Node2D

@export var vie_max: int = 30

var vie: int
var phases := {
	1: ["charger", "se_reposer"],
	2: ["charger", "faire_pleuvoir", "se_reposer"],
	3: ["faire_pleuvoir", "charger", "charger"],
}

func _ready() -> void:
	vie = vie_max
	combattre()

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		vie = maxi(vie - 5, 0)

func phase() -> int:
	if vie > vie_max * 0.66:
		return 1
	return 2 if vie > vie_max * 0.33 else 3

func combattre() -> void:
	while vie > 0:
		for attaque: String in phases[phase()]:
			if vie == 0:
				break
			await prevenir()
			await call(attaque)
	print("Le boss est vaincu !")

func prevenir() -> void:
	$Sprite2D.modulate = Color.ORANGE
	await get_tree().create_timer(0.4).timeout
	$Sprite2D.modulate = Color.WHITE

func charger() -> void:
	print("Phase %s : charge" % phase())
	var tween := create_tween()
	tween.tween_property(self, "position:x", 300.0, 0.3).as_relative()
	tween.tween_property(self, "position:x", -300.0, 0.6).as_relative()
	await tween.finished

func faire_pleuvoir() -> void:
	for i in 3:
		print("Phase %s : projectile %s" % [phase(), i + 1])
		await get_tree().create_timer(0.2).timeout

func se_reposer() -> void:
	print("Phase %s : repos, c'est le moment d'attaquer" % phase())
	await get_tree().create_timer(1.0).timeout`,
        reussite: "Le combat accélère à chaque phase, et chaque attaque est annoncée assez tôt pour être évitée.",
        doc: ["Tween", "classes/class_tween"]
      },
      {
        id: "projet-donjon",
        projet: true,
        titre: "Le donjon et son gardien",
        duree: 300,
        but: "Ajouter trois ennemis intelligents et un boss à ton grand jeu, dans un donjon à traverser.",
        notion: "Tous héritent de la classe Ennemi : vie, butin, recul et barre de vie sont déjà là. Tu n'écris que leur intelligence.",
        actions: ["courir", "ruee", "attaquer", "tirer"],
        arbre: `Donjon : Node2D, donjon.gd
  Sol : StaticBody2D
    Image : ColorRect
    CollisionShape2D : CollisionShape2D
  Joueur : joueur.tscn
  Garde : garde.tscn
  Archer : archer.tscn
  Boss : boss.tscn
  Interface : interface.tscn

Garde : CharacterBody2D, garde.gd
  Sprite2D : Sprite2D
  CollisionShape2D : CollisionShape2D
  Sante : Node, sante.gd
  ZoneSensible : Area2D, zone_sensible.gd
    CollisionShape2D : CollisionShape2D
  BarreVie : ProgressBar, barre_vie.gd
  Vide : RayCast2D
  Vue : RayCast2D

Archer : CharacterBody2D, archer.gd
  Sprite2D : Sprite2D
  CollisionShape2D : CollisionShape2D
  Sante : Node, sante.gd
  ZoneSensible : Area2D, zone_sensible.gd
    CollisionShape2D : CollisionShape2D
  BarreVie : ProgressBar, barre_vie.gd

Boss : CharacterBody2D, boss.gd
  Sprite2D : Sprite2D
  CollisionShape2D : CollisionShape2D
  Sante : Node, sante.gd
  ZoneSensible : Area2D, zone_sensible.gd
    CollisionShape2D : CollisionShape2D
  BarreVie : ProgressBar, barre_vie.gd`,
        consignes: [
          "Crée le Garde : il patrouille sans tomber, poursuit le héros quand il le voit, puis abandonne après un moment.",
          "Crée l'Archer : immobile, il vise la position future du héros.",
          "Fais tirer l'archer avec ta scène Projectile, dans le camp « ennemi ».",
          "Crée le Boss, avec ses phases, ses attaques annoncées et beaucoup de vie.",
          "Fais commencer le combat de boss seulement quand le héros approche.",
          "Construis le donjon : une salle par type d'ennemi, une salle qui les mélange, puis la salle du boss.",
          "Annonce la victoire quand le boss est vaincu.",
          "Écris une fiche par ennemi et équilibre-les : chacun doit demander une réponse différente.",
          "Ajoute un essaim ou un ennemi volant de ton invention, en réutilisant la classe Ennemi."
        ],
        indice: "Le boss est supprimé pendant que ses attaques attendent encore. Vérifie is_inside_tree() après chaque await.",
        fichiers: [
          ["garde.gd", `extends Ennemi

enum Etat { PATROUILLE, POURSUITE, RECHERCHE }

@export var portee: float = 350.0

var etat: Etat = Etat.PATROUILLE
var temps: float = 0.0

func agir(delta: float) -> void:
	temps += delta
	var joueur: Joueur = get_tree().get_first_node_in_group("joueur")
	match etat:
		Etat.PATROUILLE:
			marcher(fiche.vitesse)
			if joueur and voit(joueur):
				changer_etat(Etat.POURSUITE)
		Etat.POURSUITE:
			if joueur == null or not voit(joueur):
				changer_etat(Etat.RECHERCHE)
			else:
				direction = signf(joueur.global_position.x - global_position.x)
				velocity.x = direction * fiche.vitesse * 2 if sol_devant() else 0.0
		Etat.RECHERCHE:
			velocity.x = 0
			if joueur and voit(joueur):
				changer_etat(Etat.POURSUITE)
			elif temps > 2:
				changer_etat(Etat.PATROUILLE)

func changer_etat(nouveau: Etat) -> void:
	etat = nouveau
	temps = 0.0

func marcher(allure: float) -> void:
	if is_on_floor() and (is_on_wall() or not sol_devant()):
		direction = -direction
	velocity.x = direction * allure

func sol_devant() -> bool:
	$Vide.position.x = direction * 16
	$Vide.force_raycast_update()
	return $Vide.is_colliding()

func voit(joueur: Joueur) -> bool:
	if global_position.distance_to(joueur.global_position) > portee:
		return false
	$Vue.target_position = to_local(joueur.global_position)
	$Vue.force_raycast_update()
	return $Vue.get_collider() == joueur`],
          ["archer.gd", `extends Ennemi

const PROJECTILE := preload("res://projectile.tscn")

@export var portee: float = 500.0
@export var delai: float = 1.5

var attente: float = 1.0

func agir(delta: float) -> void:
	velocity.x = 0
	attente -= delta
	var joueur: Joueur = get_tree().get_first_node_in_group("joueur")
	if joueur == null or attente > 0:
		return
	var distance := global_position.distance_to(joueur.global_position)
	if distance < portee:
		attente = delai
		tirer(joueur.global_position + joueur.velocity * distance / 400.0)

func tirer(point: Vector2) -> void:
	var projectile: Projectile = PROJECTILE.instantiate()
	projectile.camp = "ennemi"
	projectile.vitesse = 400
	projectile.direction = global_position.direction_to(point)
	projectile.position = global_position
	get_tree().current_scene.add_child(projectile)`],
          ["boss.gd", `extends Ennemi

signal vaincu

const PROJECTILE := preload("res://projectile.tscn")

@export var portee: float = 450.0

var phases := {
	1: ["charger", "se_reposer"],
	2: ["charger", "eventail", "se_reposer"],
	3: ["eventail", "charger", "charger"],
}
var reveille: bool = false
var elan: float = 0.0

func _ready() -> void:
	super()
	sante.preparer(30)

func agir(_delta: float) -> void:
	velocity.x = elan
	var joueur := trouver_joueur()
	if not reveille and joueur and global_position.distance_to(joueur.global_position) < portee:
		reveille = true
		Evenements.message.emit("Le gardien se réveille !")
		combattre()

func trouver_joueur() -> Joueur:
	return get_tree().get_first_node_in_group("joueur")

func phase() -> int:
	if sante.vie > sante.maximum * 0.66:
		return 1
	return 2 if sante.vie > sante.maximum * 0.33 else 3

func combattre() -> void:
	while is_inside_tree() and sante.vie > 0:
		for attaque: String in phases[phase()]:
			$Sprite2D.modulate = Color.ORANGE
			await attendre(0.5)
			if not is_inside_tree():
				return
			$Sprite2D.modulate = Color.WHITE
			await call(attaque)
			if not is_inside_tree():
				return

func charger() -> void:
	var joueur := trouver_joueur()
	if joueur:
		elan = signf(joueur.global_position.x - global_position.x) * 450
	await attendre(0.7)
	elan = 0

func eventail() -> void:
	var joueur := trouver_joueur()
	if joueur == null:
		return
	var visee := global_position.direction_to(joueur.global_position)
	for angle in [-20, -10, 0, 10, 20]:
		var projectile: Projectile = PROJECTILE.instantiate()
		projectile.camp = "ennemi"
		projectile.vitesse = 350
		projectile.direction = visee.rotated(deg_to_rad(angle))
		projectile.position = global_position
		get_tree().current_scene.add_child(projectile)
	await attendre(0.4)

func se_reposer() -> void:
	await attendre(1.2)

func attendre(duree: float) -> void:
	await get_tree().create_timer(duree).timeout

func mourir() -> void:
	vaincu.emit()
	super()`],
          ["donjon.gd", `extends Node2D

func _ready() -> void:
	var sante: Sante = $Joueur.sante
	Evenements.vie_changee.emit(sante.vie, sante.maximum)
	Evenements.joueur_vaincu.connect(func() -> void: get_tree().reload_current_scene.call_deferred())
	$Boss.vaincu.connect(func() -> void: Evenements.message.emit.call_deferred("Le donjon est libre !"))`]
        ],
        reussite: "Le donjon se termine en étant prudent, et chaque ennemi oblige à jouer autrement.",
        bonus: "Donne au boss une attaque que seule la ruée permet d'éviter.",
        doc: ["Navigation 2D", "tutorials/navigation/navigation_introduction_2d"]
      }
    ]
  }
);
