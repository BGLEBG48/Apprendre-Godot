// Parcours 3D, modules 5 à 8 : la suite du jeu d'aventure commencé dans contenu-3d.js.

MODULES.push(
  {
    id: "combat-3d",
    parcours: "3d",
    titre: "Combattre en 3D",
    resume: "Tirs, épée, verrouillage de cible et ennemis qui trouvent leur chemin. Le module 7 du parcours 2D, sur les classes et les composants, aide beaucoup ici.",
    exercices: [
      {
        id: "tir-instantane",
        titre: "Tirer avec un rayon",
        duree: 25,
        but: "Toucher ce qui se trouve sous le viseur, sans projectile visible.",
        notion: "Beaucoup d'armes n'utilisent pas de projectile : un rayon part de la caméra et trouve aussitôt le point touché. C'est précis et très léger.",
        actions: ["tirer"],
        arbre: `Scene : Node3D
  Camera3D : Camera3D, arme.gd
  Cible : StaticBody3D, cible.gd
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Lance un rayon de 100 mètres depuis le centre de l'écran avec intersect_ray().",
          "Si l'objet touché possède blesser(), appelle-la.",
          "Pose une petite marque au point d'impact, et supprime-la après 5 secondes.",
          "Limite la cadence de tir.",
          "Ajoute un viseur au centre de l'écran, qui rougit sur une cible."
        ],
        indice: "Le résultat est un dictionnaire, vide si rien n'est touché. Il contient collider, position et normal.",
        fichiers: [
          ["arme.gd", `extends Camera3D

@export var portee: float = 100.0
@export var degats: int = 1
@export var delai: float = 0.25

var attente: float = 0.0

func _physics_process(delta: float) -> void:
	attente -= delta
	if Input.is_action_pressed("tirer") and attente <= 0:
		attente = delai
		tirer()

func tirer() -> void:
	var arrivee := global_position - global_basis.z * portee
	var question := PhysicsRayQueryParameters3D.create(global_position, arrivee)
	var resultat := get_world_3d().direct_space_state.intersect_ray(question)
	if resultat.is_empty():
		return
	poser_marque(resultat.position + resultat.normal * 0.01)
	if resultat.collider.has_method("blesser"):
		resultat.collider.blesser(degats)

func poser_marque(ou: Vector3) -> void:
	var marque := MeshInstance3D.new()
	var forme := SphereMesh.new()
	forme.radius = 0.04
	forme.height = 0.08
	marque.mesh = forme
	get_tree().current_scene.add_child(marque)
	marque.global_position = ou
	get_tree().create_timer(5.0).timeout.connect(marque.queue_free)`],
          ["cible.gd", `extends StaticBody3D

var vie: int = 3

func blesser(degats: int) -> void:
	vie -= degats
	print("Cible touchée, vie : ", vie)
	if vie <= 0:
		queue_free()`]
        ],
        reussite: "Les marques apparaissent exactement sous le viseur, et la cible disparaît au troisième tir.",
        doc: ["Lancer de rayons et requêtes", "tutorials/physics/ray-casting"]
      },
      {
        id: "projectile-3d",
        titre: "Lancer une boule de feu",
        duree: 25,
        but: "Créer un projectile lumineux qui explose au contact.",
        notion: "Un projectile lent se voit et s'évite. Une Area3D suffit pour le détecter, et une OmniLight3D éclaire le décor sur son passage.",
        actions: ["tirer"],
        arbre: `Scene : Node3D
  Lanceur : Node3D, lanceur.gd
  Mur : StaticBody3D
    CollisionShape3D : CollisionShape3D

BouleDeFeu : Area3D, boule_de_feu.gd
  Image : MeshInstance3D
  OmniLight3D : OmniLight3D
  CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Crée la scène BouleDeFeu avec une sphère lumineuse et une lumière.",
          "Fais-la avancer dans sa propre direction, vers -z.",
          "Au contact d'un corps, blesse tout ce qui est à moins de 3 mètres.",
          "Supprime-la après 3 secondes si elle ne touche rien.",
          "Lance-la devant le personnage, et non à l'intérieur de lui."
        ],
        indice: "En copiant global_transform du lanceur, la boule prend sa position et sa direction en une seule ligne.",
        fichiers: [
          ["boule_de_feu.gd", `extends Area3D

@export var vitesse: float = 14.0
@export var rayon: float = 3.0
@export var degats: int = 2

func _ready() -> void:
	body_entered.connect(_sur_contact)
	get_tree().create_timer(3.0).timeout.connect(queue_free)

func _physics_process(delta: float) -> void:
	global_position -= global_basis.z * vitesse * delta

func _sur_contact(_corps: Node3D) -> void:
	print("Explosion en ", global_position.snappedf(0.1))
	for cible: Node3D in get_tree().get_nodes_in_group("blessable"):
		if global_position.distance_to(cible.global_position) < rayon:
			cible.blesser(degats)
	queue_free()`],
          ["lanceur.gd", `extends Node3D

const BOULE := preload("res://boule_de_feu.tscn")

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("tirer"):
		var boule: Node3D = BOULE.instantiate()
		get_tree().current_scene.add_child(boule)
		boule.global_transform = global_transform
		boule.global_position -= global_basis.z`]
        ],
        reussite: "La boule éclaire les murs, explose au contact, et blesse plusieurs ennemis groupés.",
        doc: ["Area3D", "classes/class_area3d"]
      },
      {
        id: "epee-3d",
        titre: "Donner un coup d'épée",
        duree: 30,
        but: "Toucher chaque ennemi une seule fois par coup, seulement devant soi.",
        notion: "Au moment du coup, on cherche les cibles assez proches et dans le bon angle. C'est plus fiable qu'une lame physique, qui peut traverser un ennemi entre deux images.",
        actions: ["attaquer"],
        arbre: `Scene : Node3D
  Epee : Node3D, epee.gd
    Lame : MeshInstance3D`,
        consignes: [
          "Écris une fonction cibles_touchees() qui parcourt le groupe « blessable ».",
          "Garde les cibles à moins de 2 mètres.",
          "Garde seulement celles qui sont dans un angle de 60 degrés de chaque côté.",
          "Anime la lame avec un Tween : préparation, coup, retour.",
          "Applique les dégâts au milieu du coup, pas au début."
        ],
        indice: "angle_to() donne l'angle entre deux directions. Ignore la hauteur en mettant y à zéro avant de comparer.",
        solution: `extends Node3D

@export var portee: float = 2.0
@export var demi_angle: float = 60.0
@export var degats: int = 1

var tween: Tween

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("attaquer"):
		frapper()

func frapper() -> void:
	if tween and tween.is_running():
		return
	tween = create_tween()
	tween.tween_property($Lame, "rotation:y", 1.2, 0.1)
	tween.tween_property($Lame, "rotation:y", -1.2, 0.12)
	tween.tween_callback(appliquer_degats)
	tween.tween_property($Lame, "rotation:y", 0.0, 0.2)

func appliquer_degats() -> void:
	for cible in cibles_touchees():
		cible.blesser(degats)

func cibles_touchees() -> Array[Node3D]:
	var liste: Array[Node3D] = []
	for cible: Node3D in get_tree().get_nodes_in_group("blessable"):
		var ecart := cible.global_position - global_position
		ecart.y = 0
		var angle := rad_to_deg(ecart.angle_to(-global_basis.z))
		if ecart.length() < portee and angle < demi_angle:
			liste.append(cible)
	return liste`,
        reussite: "Un coup touche deux ennemis côte à côte, et jamais celui qui se trouve derrière toi.",
        doc: ["Utiliser les transformations 3D", "tutorials/3d/using_transforms"]
      },
      {
        id: "verrouillage",
        titre: "Verrouiller une cible",
        duree: 35,
        but: "Garder un ennemi au centre de l'écran pendant qu'on tourne autour de lui.",
        notion: "On choisit la cible la plus proche du centre de l'écran, pas la plus proche du joueur. La caméra se tourne ensuite vers elle en douceur.",
        actions: ["verrouiller"],
        arbre: `Pivot : Node3D, pivot.gd
  Camera3D : Camera3D`,
        consignes: [
          "Avec « verrouiller », cherche les ennemis visibles à moins de 15 mètres.",
          "Choisis celui dont la direction est la plus proche de l'avant de la caméra.",
          "Tant qu'une cible est choisie, tourne le pivot vers elle.",
          "Annule si elle disparaît, s'éloigne trop, ou si la touche est pressée à nouveau.",
          "Affiche un repère au-dessus de la cible."
        ],
        indice: "is_instance_valid() est indispensable : la cible peut être supprimée à tout moment. L'angle vers la cible s'obtient avec atan2(-x, -z).",
        solution: `extends Node3D

@export var portee: float = 15.0

var cible: Node3D

func _physics_process(delta: float) -> void:
	if Input.is_action_just_pressed("verrouiller"):
		cible = null if est_valide() else meilleure_cible()
	if not est_valide():
		cible = null
		return
	var ecart := cible.global_position - global_position
	var angle := atan2(-ecart.x, -ecart.z)
	rotation.y = lerp_angle(rotation.y, angle, 1 - exp(-8 * delta))

func est_valide() -> bool:
	return is_instance_valid(cible) and global_position.distance_to(cible.global_position) < portee

func meilleure_cible() -> Node3D:
	var meilleure: Node3D = null
	var meilleur_score := 0.5
	for ennemi: Node3D in get_tree().get_nodes_in_group("ennemis"):
		if global_position.distance_to(ennemi.global_position) > portee:
			continue
		var direction := global_position.direction_to(ennemi.global_position)
		var score := direction.dot(-global_basis.z)
		if score > meilleur_score:
			meilleur_score = score
			meilleure = ennemi
	return meilleure`,
        reussite: "Tu tournes autour d'un ennemi sans toucher à la souris, et sa défaite libère la caméra.",
        doc: ["Vector3", "classes/class_vector3"]
      },
      {
        id: "navigation-3d",
        titre: "Trouver un chemin en 3D",
        duree: 35,
        but: "Faire poursuivre le joueur par un ennemi qui contourne les murs.",
        notion: "Une NavigationRegion3D calcule où l'on peut marcher à partir des collisions du niveau. Ce calcul, appelé « bake », peut se faire dans l'éditeur ou au lancement.",
        arbre: `Niveau : Node3D
  Region : NavigationRegion3D, region.gd
    Sol : StaticBody3D
      CollisionShape3D : CollisionShape3D
    Mur : StaticBody3D
      CollisionShape3D : CollisionShape3D
  Ennemi : CharacterBody3D, ennemi.gd
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D
    NavigationAgent3D : NavigationAgent3D`,
        consignes: [
          "Mets tout le décor fixe sous une NavigationRegion3D.",
          "Crée un NavigationMesh basé sur les collisions, et lance le bake.",
          "Ajoute un NavigationAgent3D à l'ennemi.",
          "Mets à jour sa cible quatre fois par seconde.",
          "Avance vers le prochain point et tourne l'ennemi dans cette direction.",
          "Active l'affichage de la navigation dans le menu Déboguer."
        ],
        indice: "Ignore la hauteur dans la direction, sinon l'ennemi essaie de s'enfoncer dans le sol. Si le chemin colle aux murs, augmente agent_radius.",
        fichiers: [
          ["region.gd", `extends NavigationRegion3D

func _ready() -> void:
	var maillage := NavigationMesh.new()
	maillage.geometry_parsed_geometry_type = NavigationMesh.PARSED_GEOMETRY_STATIC_COLLIDERS
	maillage.agent_radius = 0.5
	navigation_mesh = maillage
	bake_navigation_mesh()`],
          ["ennemi.gd", `extends CharacterBody3D

@export var vitesse: float = 3.5

var attente: float = 0.5

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	attente -= delta
	if attente <= 0:
		attente = 0.25
		var heros: Node3D = get_tree().get_first_node_in_group("heros")
		if heros:
			$NavigationAgent3D.target_position = heros.global_position
	var direction := Vector3.ZERO
	if not $NavigationAgent3D.is_navigation_finished():
		direction = $NavigationAgent3D.get_next_path_position() - global_position
		direction.y = 0
		direction = direction.normalized()
	velocity.x = direction.x * vitesse
	velocity.z = direction.z * vitesse
	if direction:
		rotation.y = lerp_angle(rotation.y, atan2(-direction.x, -direction.z), 8 * delta)
	move_and_slide()`]
        ],
        reussite: "L'ennemi fait le tour du mur sans s'y coincer, et te retrouve où que tu ailles.",
        doc: ["Navigation 3D", "tutorials/navigation/navigation_introduction_3d"]
      },
      {
        id: "vision-3d",
        titre: "S'infiltrer sans être vu",
        duree: 35,
        but: "Créer un garde qui voit, entend, et devient peu à peu méfiant.",
        notion: "Une jauge d'alerte rend l'infiltration juste : elle monte plus vite quand on est proche, et redescend quand on se cache. Le joueur comprend ainsi son erreur avant d'être attrapé.",
        arbre: `Garde : Node3D, garde.gd
  Image : MeshInstance3D
  Yeux : RayCast3D`,
        consignes: [
          "Vérifie la distance, puis l'angle, puis les obstacles avec un rayon.",
          "Fais monter la jauge quand le héros est visible, plus vite s'il est proche.",
          "Fais-la redescendre doucement sinon.",
          "Écris entendre(), qui ajoute un peu d'alerte selon la distance d'un bruit.",
          "Change la couleur du garde : calme, méfiant, puis en alerte.",
          "Construis un couloir qu'on ne peut passer qu'accroupi et patient."
        ],
        indice: "Le rayon doit partir des yeux et viser le torse du héros, pas ses pieds. Sinon, le moindre caillou le cache.",
        solution: `extends Node3D

signal alerte_donnee

@export var portee: float = 12.0
@export var demi_angle: float = 45.0

var alerte: float = 0.0
var materiau := StandardMaterial3D.new()

func _ready() -> void:
	$Image.material_override = materiau

func _physics_process(delta: float) -> void:
	var heros: Node3D = get_tree().get_first_node_in_group("heros")
	if heros and voit(heros):
		var proximite := 1 - global_position.distance_to(heros.global_position) / portee
		changer_alerte((0.5 + proximite * 2) * delta)
	else:
		changer_alerte(-0.3 * delta)

func voit(heros: Node3D) -> bool:
	var ecart := heros.global_position - global_position
	if ecart.length() > portee or rad_to_deg(ecart.angle_to(-global_basis.z)) > demi_angle:
		return false
	$Yeux.target_position = $Yeux.to_local(heros.global_position)
	$Yeux.force_raycast_update()
	return $Yeux.get_collider() == heros

func entendre(ou: Vector3, volume: float) -> void:
	var distance := global_position.distance_to(ou)
	changer_alerte(volume * clampf(1 - distance / portee, 0, 1))

func changer_alerte(ecart: float) -> void:
	var avant := alerte
	alerte = clampf(alerte + ecart, 0, 1)
	if avant < 1 and alerte == 1:
		alerte_donnee.emit()
	materiau.albedo_color = Color.LIME_GREEN.lerp(Color.RED, alerte)`,
        reussite: "Traverser vite devant le garde passe tout juste, s'y arrêter donne l'alerte.",
        doc: ["RayCast3D", "classes/class_raycast3d"]
      },
      {
        id: "vie-au-dessus",
        titre: "Afficher la vie au-dessus des ennemis",
        duree: 25,
        but: "Placer une barre de vie 2D exactement au-dessus d'un personnage 3D.",
        notion: "unproject_position() convertit un point du monde en point de l'écran. L'interface reste nette, quelle que soit la distance.",
        arbre: `Scene : Node3D
  Camera3D : Camera3D
  Ennemi : Node3D
  Barre : ProgressBar, barre.gd`,
        consignes: [
          "Crée une barre qui suit un Node3D, avec un décalage de 2 mètres vers le haut.",
          "Place-la à chaque image avec unproject_position().",
          "Cache-la si l'ennemi est derrière la caméra.",
          "Cache-la aussi au-delà de 20 mètres.",
          "Fais apparaître un nombre de dégâts qui s'élève et disparaît."
        ],
        indice: "Un point situé derrière la caméra donne quand même une position à l'écran. is_position_behind() permet de l'éviter.",
        solution: `extends ProgressBar

@export var cible: Node3D
@export var decalage: Vector3 = Vector3(0, 2, 0)
@export var distance_max: float = 20.0

func _ready() -> void:
	size = Vector2(80, 10)
	show_percentage = false
	if cible == null:
		cible = get_node("../Ennemi")

func _process(_delta: float) -> void:
	var camera := get_viewport().get_camera_3d()
	if camera == null or not is_instance_valid(cible):
		hide()
		return
	var point := cible.global_position + decalage
	var trop_loin := camera.global_position.distance_to(point) > distance_max
	visible = not trop_loin and not camera.is_position_behind(point)
	position = camera.unproject_position(point) - size / 2`,
        reussite: "La barre suit parfaitement l'ennemi, et n'apparaît jamais quand tu lui tournes le dos.",
        doc: ["Camera3D", "classes/class_camera3d"]
      },
      {
        id: "projet-arene-3d",
        projet: true,
        titre: "Les gardiens du temple",
        duree: 300,
        but: "Ajouter une épée, des ennemis et un gardien géant à ton jeu d'aventure 3D.",
        notion: "Le combat s'ajoute sous forme de composants. Sante et Epee sont des nœuds enfants : le script du héros ne change pas.",
        actions: ["courir", "interagir", "attaquer"],
        arbre: `Arene : Node3D, arene.gd
  Region : NavigationRegion3D
    Sol : StaticBody3D
      Image : MeshInstance3D
      CollisionShape3D : CollisionShape3D
  Heros : heros.tscn
  Squelette : squelette.tscn
  Soleil : DirectionalLight3D
  Interface : CanvasLayer
    Vie : ProgressBar
    Message : Label

Heros : CharacterBody3D, heros.gd, groupe heros
  CollisionShape3D : CollisionShape3D
  Sante : Node, sante.gd
  Modele : Node3D, apparence.gd
    Image : MeshInstance3D
    AnimationPlayer : AnimationPlayer
    Poussiere : CPUParticles3D
    Pas : AudioStreamPlayer3D
    Epee : Node3D, epee.gd
      Lame : MeshInstance3D
  Rayon : RayCast3D
  Repere : MeshInstance3D
  Pivot : Node3D
    Bras : SpringArm3D
      Camera3D : Camera3D

Squelette : CharacterBody3D, squelette.gd
  Image : MeshInstance3D
  CollisionShape3D : CollisionShape3D
  Sante : Node, sante.gd
  NavigationAgent3D : NavigationAgent3D`,
        consignes: [
          "Crée le composant Sante, avec un délai de protection et un recul.",
          "Ajoute l'épée au Modele du héros, avec une animation ou un Tween.",
          "Crée le Squelette : il attend, poursuit, prévient, puis frappe.",
          "Prévois toujours un signe visible avant son attaque, pour laisser le temps d'esquiver.",
          "Ajoute le verrouillage de cible à la caméra du héros.",
          "Crée un archer qui lance des projectiles et garde ses distances.",
          "Crée le gardien : un ennemi géant, avec trois attaques et deux phases.",
          "Affiche la vie du héros en bas de l'écran, et celle des ennemis au-dessus d'eux.",
          "Ajoute étincelles, sons d'impact et court arrêt sur image.",
          "Place ces ennemis dans le temple et la vallée, et l'arène à la fin du temple."
        ],
        indice: "Le recul est une simple impulsion ajoutée à velocity. Comme le héros et les ennemis ramènent leur vitesse vers leur cible avec move_toward(), il s'efface tout seul.",
        fichiers: [
          ["sante.gd", `class_name Sante
extends Node

signal changee(vie: int, maximum: int)
signal epuisee

@export var maximum: int = 5
@export var protection: float = 0.4
@export var recul: float = 8.0

var vie: int
var delai: float = 0.0

func _ready() -> void:
	vie = maximum

func _physics_process(delta: float) -> void:
	delai -= delta

func blesser(degats: int, origine: Vector3) -> void:
	if vie == 0 or delai > 0:
		return
	delai = protection
	vie = maxi(vie - degats, 0)
	var corps := get_parent() as CharacterBody3D
	if corps:
		var direction := corps.global_position - origine
		direction.y = 0
		corps.velocity += direction.normalized() * recul + Vector3.UP * 2
	changee.emit(vie, maximum)
	if vie == 0:
		epuisee.emit()

func soigner(points: int) -> void:
	vie = mini(vie + points, maximum)
	changee.emit(vie, maximum)`],
          ["epee.gd", `extends Node3D

@export var portee: float = 2.2
@export var demi_angle: float = 60.0
@export var degats: int = 1

var tween: Tween

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("attaquer"):
		frapper()

func frapper() -> void:
	if tween and tween.is_running():
		return
	tween = create_tween()
	tween.tween_property($Lame, "rotation:y", 1.2, 0.1)
	tween.tween_property($Lame, "rotation:y", -1.2, 0.12)
	tween.tween_callback(appliquer_degats)
	tween.tween_property($Lame, "rotation:y", 0.0, 0.2)

func appliquer_degats() -> void:
	for ennemi: Node3D in get_tree().get_nodes_in_group("ennemis"):
		var ecart := ennemi.global_position - global_position
		ecart.y = 0
		var angle := rad_to_deg(ecart.angle_to(-global_basis.z))
		if ecart.length() < portee and angle < demi_angle:
			ennemi.get_node("Sante").blesser(degats, global_position)`],
          ["squelette.gd", `class_name Squelette
extends CharacterBody3D

enum Etat { ATTENTE, POURSUITE, PREPARATION, REPOS }

@export var vitesse: float = 3.5
@export var vue: float = 14.0
@export var portee: float = 1.8

var etat: Etat = Etat.ATTENTE
var temps: float = 0.0

func _ready() -> void:
	add_to_group("ennemis")
	$Sante.epuisee.connect(queue_free)

func _physics_process(delta: float) -> void:
	temps += delta
	if not is_on_floor():
		velocity += get_gravity() * delta
	var heros: Node3D = get_tree().get_first_node_in_group("heros")
	var voulue := Vector3.ZERO
	if heros:
		voulue = reflechir(heros)
	velocity.x = move_toward(velocity.x, voulue.x, 25 * delta)
	velocity.z = move_toward(velocity.z, voulue.z, 25 * delta)
	move_and_slide()

# Renvoie la vitesse voulue selon l'état.
func reflechir(heros: Node3D) -> Vector3:
	var distance := global_position.distance_to(heros.global_position)
	match etat:
		Etat.ATTENTE:
			if distance < vue:
				changer_etat(Etat.POURSUITE)
		Etat.POURSUITE:
			if distance < portee:
				changer_etat(Etat.PREPARATION)
			elif distance > vue * 1.5:
				changer_etat(Etat.ATTENTE)
			else:
				return vers(heros.global_position) * vitesse
		Etat.PREPARATION:
			$Image.scale = Vector3.ONE * (1 + temps * 0.4)
			if temps > 0.6:
				$Image.scale = Vector3.ONE
				if distance < portee * 1.2:
					heros.get_node("Sante").blesser(1, global_position)
				changer_etat(Etat.REPOS)
		Etat.REPOS:
			if temps > 0.8:
				changer_etat(Etat.POURSUITE)
	return Vector3.ZERO

func vers(point: Vector3) -> Vector3:
	$NavigationAgent3D.target_position = point
	var direction: Vector3 = $NavigationAgent3D.get_next_path_position() - global_position
	direction.y = 0
	direction = direction.normalized()
	if direction:
		rotation.y = atan2(-direction.x, -direction.z)
	return direction

func changer_etat(nouveau: Etat) -> void:
	etat = nouveau
	temps = 0.0`],
          ["arene.gd", `extends Node3D

func _ready() -> void:
	preparer_navigation()
	var sante: Sante = $Heros/Sante
	$Interface/Vie.max_value = sante.maximum
	$Interface/Vie.value = sante.vie
	$Interface/Message.hide()
	sante.changee.connect(func(vie: int, _maximum: int) -> void: $Interface/Vie.value = vie)
	sante.epuisee.connect(func() -> void: get_tree().reload_current_scene.call_deferred())

func _process(_delta: float) -> void:
	if get_tree().get_nodes_in_group("ennemis").is_empty():
		$Interface/Message.text = "Le temple est en paix."
		$Interface/Message.show()

func preparer_navigation() -> void:
	var maillage := NavigationMesh.new()
	maillage.geometry_parsed_geometry_type = NavigationMesh.PARSED_GEOMETRY_STATIC_COLLIDERS
	$Region.navigation_mesh = maillage
	$Region.bake_navigation_mesh()`]
        ],
        reussite: "Chaque défaite s'explique par une erreur que tu as vue venir, et le gardien demande d'observer avant de frapper.",
        bonus: "Ajoute une parade : attaquer juste avant un coup étourdit l'ennemi.",
        doc: ["NavigationAgent3D", "classes/class_navigationagent3d"]
      }
    ]
  },
  {
    id: "monde-3d",
    parcours: "3d",
    titre: "Créer un monde ouvert",
    resume: "Terrain généré, forêts, météo et passages entre les lieux.",
    exercices: [
      {
        id: "gridmap",
        titre: "Assembler un village avec une grille",
        duree: 35,
        but: "Construire vite un lieu à partir de pièces réutilisables.",
        notion: "Un GridMap place des blocs 3D sur une grille, comme des tuiles. Les blocs viennent d'une MeshLibrary, avec leur collision.",
        consignes: [
          "Télécharge un pack de bâtiments modulaires gratuit.",
          "Crée une scène qui contient un MeshInstance3D par bloc, avec sa collision.",
          "Exporte-la avec Scène > Exporter sous > MeshLibrary.",
          "Ajoute un GridMap, choisis la bibliothèque et règle Cell Size sur la taille des blocs.",
          "Construis trois maisons, une place et un rempart.",
          "Ajoute ensuite des objets posés librement, pour casser l'effet de grille."
        ],
        indice: "Les touches A, S et D tournent le bloc avant de le poser. Si les blocs se chevauchent, Cell Size est trop petit.",
        reussite: "Ton héros visite le village sans trouver de trou, et on ne devine pas la grille.",
        doc: ["Utiliser les GridMaps", "tutorials/3d/using_gridmaps"]
      },
      {
        id: "terrain-bruit",
        titre: "Générer un terrain",
        duree: 45,
        but: "Créer des collines avec leur collision, à partir d'un bruit.",
        notion: "FastNoiseLite donne une hauteur pour chaque point, et les points voisins se ressemblent. SurfaceTool assemble ensuite ces points en triangles.",
        arbre: `Terrain : StaticBody3D, terrain.gd
  Image : MeshInstance3D
  CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Écris hauteur(x, z), qui renvoie la valeur du bruit multipliée par une amplitude.",
          "Crée une grille de points avec SurfaceTool.",
          "Relie chaque carré avec deux triangles, puis calcule les normales.",
          "Donne les mêmes hauteurs à une HeightMapShape3D pour la collision.",
          "Colore les points selon leur hauteur : sable, herbe, puis roche.",
          "Fais descendre les bords pour former une île."
        ],
        indice: "Une surface n'est visible que d'un côté : si ton terrain est invisible vu de dessus, inverse l'ordre des points dans les triangles. Une HeightMapShape3D est centrée sur son origine, avec un point tous les mètres.",
        solution: `extends StaticBody3D

@export var taille: int = 64
@export var amplitude: float = 8.0
@export var graine: int = 1

var bruit := FastNoiseLite.new()

func _ready() -> void:
	bruit.seed = graine
	bruit.frequency = 0.03
	$Image.mesh = creer_image()
	var forme := HeightMapShape3D.new()
	forme.map_width = taille + 1
	forme.map_depth = taille + 1
	var hauteurs := PackedFloat32Array()
	for z in taille + 1:
		for x in taille + 1:
			hauteurs.append(hauteur(x - taille / 2.0, z - taille / 2.0))
	forme.map_data = hauteurs
	$CollisionShape3D.shape = forme

func hauteur(x: float, z: float) -> float:
	var bord := clampf(1 - Vector2(x, z).length() / (taille / 2.0), 0, 1)
	return (bruit.get_noise_2d(x, z) + 0.5) * amplitude * smoothstep(0, 0.4, bord)

func creer_image() -> ArrayMesh:
	var outil := SurfaceTool.new()
	outil.begin(Mesh.PRIMITIVE_TRIANGLES)
	for z in taille + 1:
		for x in taille + 1:
			var point := Vector3(x - taille / 2.0, 0, z - taille / 2.0)
			point.y = hauteur(point.x, point.z)
			outil.set_color(couleur(point.y))
			outil.add_vertex(point)
	for z in taille:
		for x in taille:
			var i := z * (taille + 1) + x
			for index in [i, i + 1, i + taille + 1, i + 1, i + taille + 2, i + taille + 1]:
				outil.add_index(index)
	outil.generate_normals()
	var materiau := StandardMaterial3D.new()
	materiau.vertex_color_use_as_albedo = true
	outil.set_material(materiau)
	return outil.commit()

func couleur(y: float) -> Color:
	if y < 0.6:
		return Color.BURLYWOOD
	return Color.FOREST_GREEN if y < amplitude * 0.7 else Color.DIM_GRAY`,
        reussite: "Ton héros marche sur une île vallonnée, et une nouvelle graine donne une nouvelle île.",
        doc: ["SurfaceTool", "tutorials/3d/procedural_geometry/surfacetool"]
      },
      {
        id: "foret-multimesh",
        titre: "Planter dix mille arbres",
        duree: 35,
        but: "Remplir un terrain de végétation sans ralentir le jeu.",
        notion: "Un MultiMesh dessine des milliers de copies de la même forme en une seule fois. Chaque copie n'a qu'une position, une taille et une couleur.",
        arbre: `Foret : MultiMeshInstance3D, foret.gd`,
        consignes: [
          "Crée un MultiMesh avec une forme d'arbre simple.",
          "Règle le format, puis le nombre d'instances, dans cet ordre.",
          "Donne à chaque arbre une position, une rotation et une taille au hasard.",
          "Utilise un bruit pour créer des clairières.",
          "Donne une vraie collision seulement aux arbres proches du chemin.",
          "Compare la fluidité avec dix mille MeshInstance3D."
        ],
        indice: "transform_format doit être réglé avant instance_count, sinon Godot refuse le changement. Une clairière est un endroit où le bruit est négatif.",
        solution: `extends MultiMeshInstance3D

@export var nombre: int = 10000
@export var rayon: float = 200.0

func _ready() -> void:
	var bruit := FastNoiseLite.new()
	bruit.frequency = 0.02
	var places: Array[Vector3] = []
	while places.size() < nombre:
		var point := Vector3(randf_range(-rayon, rayon), 0, randf_range(-rayon, rayon))
		if bruit.get_noise_2d(point.x, point.z) > 0:
			places.append(point)
	multimesh = MultiMesh.new()
	multimesh.transform_format = MultiMesh.TRANSFORM_3D
	multimesh.mesh = creer_arbre()
	multimesh.instance_count = nombre
	for i in nombre:
		var base := Basis(Vector3.UP, randf() * TAU).scaled(Vector3.ONE * randf_range(0.7, 1.4))
		multimesh.set_instance_transform(i, Transform3D(base, places[i]))

func creer_arbre() -> Mesh:
	var cone := CylinderMesh.new()
	cone.top_radius = 0
	cone.bottom_radius = 1.2
	cone.height = 4
	cone.radial_segments = 6
	var materiau := StandardMaterial3D.new()
	materiau.albedo_color = Color.DARK_GREEN
	cone.material = materiau
	return cone`,
        reussite: "La forêt couvre l'horizon, des clairières apparaissent, et le jeu reste fluide.",
        doc: ["Optimiser avec les MultiMeshes", "tutorials/performance/using_multimesh"]
      },
      {
        id: "poser-au-sol",
        titre: "Poser des objets sur le relief",
        duree: 30,
        but: "Placer automatiquement rochers et maisons sur un terrain en pente.",
        notion: "Un rayon lancé du ciel donne la hauteur et l'inclinaison du sol. On aligne l'objet sur la pente, ou on refuse les endroits trop raides.",
        arbre: `Scene : Node3D, placement.gd
  Sol : StaticBody3D
    CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Écris sol_en(x, z), qui lance un rayon vertical et renvoie le résultat.",
          "Refuse les pentes de plus de 30 degrés pour les maisons.",
          "Aligne les rochers sur la normale du sol.",
          "Garde une distance minimale entre deux objets.",
          "Limite le nombre d'essais, pour ne jamais bloquer le jeu."
        ],
        indice: "Attends un pas physique avant de lancer les rayons, avec await get_tree().physics_frame : les collisions créées à l'instant ne sont pas encore connues.",
        solution: `extends Node3D

@export var nombre: int = 30
@export var ecart_minimal: float = 2.0

var places: Array[Vector3] = []

func _ready() -> void:
	await get_tree().physics_frame
	await get_tree().physics_frame
	for essai in nombre * 20:
		if places.size() == nombre:
			break
		essayer(randf_range(-20, 20), randf_range(-20, 20))
	print("Objets placés : ", places.size())

func sol_en(x: float, z: float) -> Dictionary:
	var question := PhysicsRayQueryParameters3D.create(Vector3(x, 100, z), Vector3(x, -100, z))
	return get_world_3d().direct_space_state.intersect_ray(question)

func essayer(x: float, z: float) -> void:
	var sol := sol_en(x, z)
	if sol.is_empty() or rad_to_deg(sol.normal.angle_to(Vector3.UP)) > 30:
		return
	for place in places:
		if place.distance_to(sol.position) < ecart_minimal:
			return
	places.append(sol.position)
	var rocher := MeshInstance3D.new()
	rocher.mesh = BoxMesh.new()
	add_child(rocher)
	rocher.global_position = sol.position
	rocher.quaternion = Quaternion(Vector3.UP, sol.normal) * Quaternion(Vector3.UP, randf() * TAU)`,
        reussite: "Aucun objet ne flotte ni ne se chevauche, et les falaises restent vides.",
        doc: ["Lancer de rayons et requêtes", "tutorials/physics/ray-casting"]
      },
      {
        id: "nager",
        titre: "Nager et plonger",
        duree: 35,
        but: "Changer complètement les règles de déplacement dans l'eau.",
        notion: "Le personnage passe d'un mode à l'autre : à pied, la gravité domine, et dans l'eau, c'est la poussée. Une seule comparaison de hauteur décide du mode.",
        arbre: `Heros : CharacterBody3D, heros.gd
  CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Crée une variable niveau_eau et une fonction qui dit si le héros est immergé.",
          "Dans l'eau, remplace la gravité par une poussée vers la surface.",
          "Freine tous les mouvements, pour sentir la résistance de l'eau.",
          "Fais monter avec Espace et plonger avec Maj.",
          "Autorise un saut hors de l'eau près de la surface.",
          "Ajoute une réserve d'air et un filtre bleu sous l'eau."
        ],
        indice: "La poussée doit diminuer près de la surface, sinon le héros rebondit sans fin. Freiner revient à multiplier la vitesse par un nombre un peu plus petit que 1.",
        actions: ["plonger"],
        solution: `extends CharacterBody3D

@export var vitesse: float = 5.0
@export var niveau_eau: float = 0.0
@export var air_maximum: float = 10.0

var air: float = 10.0

func _physics_process(delta: float) -> void:
	var fleches := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	var profondeur := niveau_eau - global_position.y
	if profondeur > 0:
		nager(fleches, profondeur, delta)
	else:
		marcher(fleches, delta)
	var tete_sous_l_eau := profondeur > 0.8
	air = clampf(air + (-delta if tete_sous_l_eau else delta * 4), 0, air_maximum)
	move_and_slide()

func marcher(fleches: Vector2, delta: float) -> void:
	velocity.x = fleches.x * vitesse
	velocity.z = fleches.y * vitesse
	velocity += get_gravity() * delta
	if is_on_floor() and Input.is_action_just_pressed("ui_accept"):
		velocity.y = 6

func nager(fleches: Vector2, profondeur: float, delta: float) -> void:
	var vertical := Input.get_axis("plonger", "ui_accept")
	velocity += Vector3(fleches.x, vertical, fleches.y) * vitesse * 4 * delta
	velocity.y += minf(profondeur, 1) * 4 * delta
	velocity *= exp(-3 * delta)
	if profondeur < 0.5 and Input.is_action_just_pressed("ui_accept"):
		velocity.y = 5`,
        reussite: "Le héros flotte sans rebondir, plonge vers un trésor, puis remonte avant de manquer d'air.",
        doc: ["CharacterBody3D", "classes/class_characterbody3d"]
      },
      {
        id: "meteo",
        titre: "Changer le temps qu'il fait",
        duree: 35,
        but: "Passer du soleil à la pluie puis à l'orage, en douceur.",
        notion: "Chaque météo est un ensemble de réglages. Un Tween fait glisser tous ces réglages en même temps vers ceux du temps suivant.",
        arbre: `Ciel : Node3D, meteo.gd
  Soleil : DirectionalLight3D
  WorldEnvironment : WorldEnvironment
  Pluie : CPUParticles3D`,
        consignes: [
          "Décris trois météos dans un dictionnaire : lumière, brouillard et pluie.",
          "Écris changer(), qui anime tous les réglages en parallèle.",
          "Fais suivre la caméra par l'émetteur de pluie.",
          "Pendant l'orage, ajoute des éclairs à intervalles irréguliers.",
          "Fais dépendre quelque chose du temps : un feu qui s'éteint, des villageois qui rentrent."
        ],
        indice: "La pluie n'a pas besoin de couvrir tout le monde : une boîte de 20 mètres autour de la caméra suffit.",
        solution: `extends Node3D

var meteos := {
	"soleil": {"lumiere": 1.2, "brouillard": 0.0, "pluie": false},
	"pluie": {"lumiere": 0.5, "brouillard": 0.02, "pluie": true},
	"orage": {"lumiere": 0.2, "brouillard": 0.04, "pluie": true},
}
var actuelle: String = "soleil"
var prochain_eclair: float = 2.0

func _ready() -> void:
	$WorldEnvironment.environment = Environment.new()
	$WorldEnvironment.environment.fog_enabled = true
	changer("soleil", 0.01)

func _process(delta: float) -> void:
	var camera := get_viewport().get_camera_3d()
	if camera:
		$Pluie.global_position = camera.global_position + Vector3.UP * 10
	if actuelle == "orage":
		prochain_eclair -= delta
		if prochain_eclair < 0:
			prochain_eclair = randf_range(2, 6)
			faire_un_eclair()

func changer(nom: String, duree: float = 5.0) -> void:
	actuelle = nom
	var reglages: Dictionary = meteos[nom]
	$Pluie.emitting = reglages.pluie
	var tween := create_tween().set_parallel()
	tween.tween_property($Soleil, "light_energy", reglages.lumiere, duree)
	tween.tween_property($WorldEnvironment.environment, "fog_density", reglages.brouillard, duree)

func faire_un_eclair() -> void:
	var tween := create_tween()
	tween.tween_property($Soleil, "light_energy", 4.0, 0.05)
	tween.tween_property($Soleil, "light_energy", meteos[actuelle].lumiere, 0.3)`,
        reussite: "Le temps change sans coupure, et l'orage donne vraiment envie de se mettre à l'abri.",
        doc: ["Environment", "classes/class_environment"]
      },
      {
        id: "entrer-batiment",
        titre: "Entrer dans un bâtiment",
        duree: 30,
        but: "Passer du monde extérieur à un intérieur, puis revenir au bon endroit.",
        notion: "Pour un intérieur, on garde souvent le monde en mémoire : on le cache, on arrête son traitement, et on ajoute la nouvelle scène à côté. Le retour est instantané.",
        arbre: `Jeu : Node, jeu.gd
  Exterieur : Node3D
    Porte : Marker3D
  Heros : Node3D

Maison : Node3D
  Entree : Marker3D`,
        consignes: [
          "Crée une scène Jeu qui contient l'extérieur et le héros, côte à côte.",
          "Pour entrer, retiens la position du héros, puis cache et désactive l'extérieur.",
          "Ajoute la scène de l'intérieur et place le héros sur son marqueur Entree.",
          "Pour sortir, supprime l'intérieur et remets l'extérieur en marche.",
          "Ajoute un fondu, et une ambiance lumineuse propre à l'intérieur."
        ],
        indice: "Cacher un nœud n'arrête ni ses scripts ni ses collisions. process_mode = PROCESS_MODE_DISABLED arrête les scripts et retire ses corps de la physique.",
        solution: `extends Node

var interieur: Node3D
var position_dehors: Vector3

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		if interieur:
			sortir()
		else:
			entrer("res://maison.tscn")

func entrer(chemin: String) -> void:
	position_dehors = $Heros.global_position
	$Exterieur.hide()
	$Exterieur.process_mode = Node.PROCESS_MODE_DISABLED
	interieur = load(chemin).instantiate()
	add_child(interieur)
	$Heros.global_position = interieur.get_node("Entree").global_position

func sortir() -> void:
	interieur.queue_free()
	interieur = null
	$Exterieur.show()
	$Exterieur.process_mode = Node.PROCESS_MODE_INHERIT
	$Heros.global_position = position_dehors`,
        reussite: "Le retour dehors est immédiat, et le monde est exactement comme tu l'as laissé.",
        doc: ["Changer de scène manuellement", "tutorials/scripting/change_scenes_manually"]
      },
      {
        id: "projet-ile",
        projet: true,
        titre: "L'île mystérieuse",
        duree: 360,
        but: "Réunir temple, vallée et arène sur une grande île à explorer librement.",
        notion: "L'île se construit au lancement : terrain, forêt, puis lieux importants. La même graine donne toujours la même île, ce qui permet d'y placer des lieux fixes.",
        actions: ["courir", "interagir", "attaquer"],
        arbre: `Ile : Node3D, ile.gd
  Terrain : StaticBody3D, terrain.gd
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D
  Foret : MultiMeshInstance3D
  Eau : MeshInstance3D, eau.gd
  Heros : heros.tscn
  Cristal : cristal.tscn
  Soleil : DirectionalLight3D
  WorldEnvironment : WorldEnvironment
  Pluie : CPUParticles3D`,
        consignes: [
          "Génère une île de 200 mètres avec plages, collines et une montagne.",
          "Aplatis le terrain autour des lieux importants.",
          "Ajoute la mer avec ton shader, et la nage ou un retour automatique à la plage.",
          "Plante une forêt avec des clairières, jamais dans l'eau ni sur les falaises.",
          "Place le temple, le village et l'arène à des endroits visibles de loin.",
          "Ajoute des chemins discrets : lumières, statues ou fleurs qui guident le regard.",
          "Cache douze cristaux, surtout là où un joueur curieux irait regarder.",
          "Ajoute le cycle du jour, la météo et des ennemis plus nombreux la nuit.",
          "Rends les intérieurs accessibles avec une transition.",
          "Observe quelqu'un explorer dix minutes, et note où il va en premier."
        ],
        indice: "Depuis n'importe quel endroit, le joueur devrait voir au moins un lieu intéressant. C'est la règle la plus utile pour un monde ouvert, et elle vaut mieux qu'un monde plus grand.",
        fichiers: [
          ["terrain.gd", `extends StaticBody3D

@export var taille: int = 128
@export var amplitude: float = 14.0
@export var graine: int = 7

# Chaque lieu aplatit le sol autour de lui : x et z du centre, puis rayon.
@export var lieux: Array[Vector3] = [Vector3(0, 0, 10)]

var bruit := FastNoiseLite.new()

func _ready() -> void:
	bruit.seed = graine
	bruit.frequency = 0.02
	$Image.mesh = creer_image()
	var forme := HeightMapShape3D.new()
	forme.map_width = taille + 1
	forme.map_depth = taille + 1
	var hauteurs := PackedFloat32Array()
	for z in taille + 1:
		for x in taille + 1:
			hauteurs.append(hauteur(x - taille / 2.0, z - taille / 2.0))
	forme.map_data = hauteurs
	$CollisionShape3D.shape = forme

func hauteur(x: float, z: float) -> float:
	var resultat := hauteur_naturelle(x, z)
	for lieu in lieux:
		var distance := Vector2(x - lieu.x, z - lieu.y).length()
		var melange := 1 - smoothstep(lieu.z * 0.6, lieu.z, distance)
		resultat = lerpf(resultat, maxf(hauteur_naturelle(lieu.x, lieu.y), 2.0), melange)
	return resultat

func hauteur_naturelle(x: float, z: float) -> float:
	var bord := clampf(1 - Vector2(x, z).length() / (taille / 2.0), 0, 1)
	return (bruit.get_noise_2d(x, z) + 0.6) * amplitude * smoothstep(0, 0.5, bord) - 1

func pente(x: float, z: float) -> float:
	var dx := hauteur(x + 0.5, z) - hauteur(x - 0.5, z)
	var dz := hauteur(x, z + 0.5) - hauteur(x, z - 0.5)
	return Vector2(dx, dz).length()

func creer_image() -> ArrayMesh:
	var outil := SurfaceTool.new()
	outil.begin(Mesh.PRIMITIVE_TRIANGLES)
	for z in taille + 1:
		for x in taille + 1:
			var point := Vector3(x - taille / 2.0, 0, z - taille / 2.0)
			point.y = hauteur(point.x, point.z)
			outil.set_color(couleur(point.y))
			outil.add_vertex(point)
	for z in taille:
		for x in taille:
			var i := z * (taille + 1) + x
			for index in [i, i + 1, i + taille + 1, i + 1, i + taille + 2, i + taille + 1]:
				outil.add_index(index)
	outil.generate_normals()
	var materiau := StandardMaterial3D.new()
	materiau.vertex_color_use_as_albedo = true
	outil.set_material(materiau)
	return outil.commit()

func couleur(y: float) -> Color:
	if y < 0.8:
		return Color.BURLYWOOD
	return Color.FOREST_GREEN if y < amplitude * 0.7 else Color.DIM_GRAY`],
          ["ile.gd", `extends Node3D

@export var nombre_d_arbres: int = 1500
@export var duree_du_jour: float = 300.0

var heure: float = 9.0

func _ready() -> void:
	$Eau.mesh.size = Vector2.ONE * $Terrain.taille * 2
	poser($Heros, 0, 0, 1.5)
	$Heros.point_de_retour = $Heros.global_position
	poser($Cristal, 6, 3, 1.0)
	planter_la_foret()

func _process(delta: float) -> void:
	heure = fmod(heure + delta * 24 / duree_du_jour, 24)
	var avancee := (heure - 6) / 12
	$Soleil.rotation_degrees.x = -avancee * 180
	$Soleil.light_energy = maxf(sin(clampf(avancee, 0, 1) * PI), 0.05)

func poser(objet: Node3D, x: float, z: float, au_dessus: float) -> void:
	objet.global_position = Vector3(x, $Terrain.hauteur(x, z) + au_dessus, z)

func planter_la_foret() -> void:
	var hasard := RandomNumberGenerator.new()
	hasard.seed = $Terrain.graine
	var places: Array[Transform3D] = []
	var rayon: float = $Terrain.taille / 2.0
	for essai in nombre_d_arbres * 10:
		if places.size() == nombre_d_arbres:
			break
		var x := hasard.randf_range(-rayon, rayon)
		var z := hasard.randf_range(-rayon, rayon)
		var y: float = $Terrain.hauteur(x, z)
		if y < 1 or $Terrain.pente(x, z) > 0.7 or Vector2(x, z).length() < 12:
			continue
		var base := Basis(Vector3.UP, hasard.randf() * TAU).scaled(Vector3.ONE * hasard.randf_range(0.7, 1.4))
		places.append(Transform3D(base, Vector3(x, y + 1.5, z)))
	var arbres := MultiMesh.new()
	arbres.transform_format = MultiMesh.TRANSFORM_3D
	arbres.mesh = creer_arbre()
	arbres.instance_count = places.size()
	for i in places.size():
		arbres.set_instance_transform(i, places[i])
	$Foret.multimesh = arbres

func creer_arbre() -> Mesh:
	var cone := CylinderMesh.new()
	cone.top_radius = 0
	cone.bottom_radius = 1.2
	cone.height = 4
	cone.radial_segments = 6
	var materiau := StandardMaterial3D.new()
	materiau.albedo_color = Color.DARK_GREEN
	cone.material = materiau
	return cone`]
        ],
        reussite: "On peut explorer l'île une demi-heure sans s'ennuyer, et chaque détour est récompensé.",
        bonus: "Ajoute un planeur pour descendre de la montagne.",
        doc: ["FastNoiseLite", "classes/class_fastnoiselite"]
      }
    ]
  },
  {
    id: "aventure-3d",
    parcours: "3d",
    titre: "Raconter une aventure en 3D",
    resume: "Dialogues filmés, quêtes, inventaire, sauvegarde et options.",
    exercices: [
      {
        id: "dialogue-camera",
        titre: "Filmer un dialogue",
        duree: 35,
        but: "Passer de la caméra du jeu à un cadrage de dialogue, puis revenir.",
        notion: "Une deuxième caméra prend la main pendant la scène. Elle part de la position de la première et glisse vers son cadrage, sans coupure.",
        arbre: `Scene : Node3D, scene.gd
  Heros : Node3D
  Habitant : Node3D
  CameraJeu : Camera3D
  CameraDialogue : Camera3D`,
        consignes: [
          "Calcule un cadrage de côté, à mi-chemin entre les deux personnages.",
          "Copie la position de la caméra du jeu dans celle du dialogue.",
          "Rends la caméra de dialogue active et anime-la vers le cadrage.",
          "Tourne les deux personnages l'un vers l'autre.",
          "À la fin, fais le chemin inverse et rends la main.",
          "Bloque les déplacements du héros pendant la scène."
        ],
        indice: "looking_at() renvoie un Transform3D orienté vers un point. En animant global_transform, position et rotation bougent ensemble.",
        solution: `extends Node3D

var en_dialogue: bool = false

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		if en_dialogue:
			terminer()
		else:
			commencer()

func commencer() -> void:
	en_dialogue = true
	se_regarder($Heros, $Habitant)
	$CameraDialogue.global_transform = $CameraJeu.global_transform
	$CameraDialogue.make_current()
	animer(cadrage())

func terminer() -> void:
	en_dialogue = false
	await animer($CameraJeu.global_transform).finished
	if not en_dialogue:
		$CameraJeu.make_current()

func cadrage() -> Transform3D:
	var milieu: Vector3 = ($Heros.global_position + $Habitant.global_position) / 2 + Vector3.UP * 1.5
	var axe: Vector3 = $Heros.global_position.direction_to($Habitant.global_position)
	var cote := axe.cross(Vector3.UP).normalized()
	return Transform3D(Basis.IDENTITY, milieu + cote * 3 - axe).looking_at(milieu)

func animer(arrivee: Transform3D) -> Tween:
	var tween := create_tween().set_trans(Tween.TRANS_SINE)
	tween.tween_property($CameraDialogue, "global_transform", arrivee, 0.6)
	return tween

func se_regarder(a: Node3D, b: Node3D) -> void:
	a.look_at(Vector3(b.global_position.x, a.global_position.y, b.global_position.z))
	b.look_at(Vector3(a.global_position.x, b.global_position.y, a.global_position.z))`,
        reussite: "Le mouvement est fluide dans les deux sens, et les personnages se regardent.",
        doc: ["Camera3D", "classes/class_camera3d"]
      },
      {
        id: "boussole",
        titre: "Guider le joueur avec une boussole",
        duree: 30,
        but: "Montrer la direction d'un objectif en haut de l'écran.",
        notion: "On calcule l'angle entre l'avant de la caméra et l'objectif. Cet angle devient une position sur une bande horizontale.",
        arbre: `Scene : Node3D
  Camera3D : Camera3D
  Objectif : Marker3D
  Boussole : Control, boussole.gd
    Repere : Label`,
        consignes: [
          "Calcule la direction de l'objectif sans tenir compte de la hauteur.",
          "Mesure l'angle signé avec l'avant de la caméra.",
          "Convertis cet angle en position : 0 au centre, 90 degrés au bord.",
          "Garde le repère au bord quand l'objectif est derrière.",
          "Affiche la distance en mètres.",
          "Ajoute les quatre points cardinaux."
        ],
        indice: "signed_angle_to() a besoin d'un axe de référence, ici Vector3.UP. Un angle positif veut dire à gauche : pense à changer de signe pour l'écran.",
        solution: `extends Control

@export var objectif: Node3D
@export var largeur: float = 400.0

func _ready() -> void:
	if objectif == null:
		objectif = get_node("../Objectif")

func _process(_delta: float) -> void:
	var camera := get_viewport().get_camera_3d()
	if camera == null or objectif == null:
		return
	var ecart := objectif.global_position - camera.global_position
	$Repere.text = "%d m" % roundi(ecart.length())
	$Repere.position.x = position_pour(ecart, -camera.global_basis.z)

func position_pour(ecart: Vector3, avant: Vector3) -> float:
	ecart.y = 0
	avant.y = 0
	var angle := avant.signed_angle_to(ecart, Vector3.UP)
	return largeur / 2 - clampf(angle / (PI / 2), -1, 1) * largeur / 2`,
        reussite: "En suivant le repère au centre, tu arrives droit sur l'objectif.",
        doc: ["Vector3", "classes/class_vector3"]
      },
      {
        id: "objet-en-3d",
        titre: "Montrer un objet en 3D dans l'inventaire",
        duree: 35,
        but: "Examiner un objet en le faisant tourner à la souris, dans une fenêtre.",
        notion: "Un SubViewport dessine sa propre scène 3D, avec sa caméra et sa lumière. Un SubViewportContainer l'affiche comme une image dans l'interface.",
        arbre: `Fenetre : Control, fenetre.gd
  Conteneur : SubViewportContainer
    SubViewport : SubViewport
      Socle : Node3D
      Camera3D : Camera3D
      Lumiere : DirectionalLight3D`,
        consignes: [
          "Crée le SubViewport et coche Own World 3D, pour qu'il ne montre pas ton niveau.",
          "Écris montrer(), qui place une forme sur le Socle.",
          "Fais tourner le socle doucement quand personne n'y touche.",
          "Pendant un glissement de la souris, tourne-le à la main.",
          "Cadre automatiquement les petits et les grands objets."
        ],
        indice: "get_aabb() donne la boîte qui entoure une forme. La distance de la caméra peut simplement dépendre de sa taille.",
        solution: `extends Control

var glissement: bool = false

func _ready() -> void:
	$Conteneur/SubViewport.own_world_3d = true
	montrer(TorusMesh.new())

func _process(delta: float) -> void:
	if not glissement:
		$Conteneur/SubViewport/Socle.rotate_y(0.5 * delta)

func _input(evenement: InputEvent) -> void:
	if evenement is InputEventMouseButton and evenement.button_index == MOUSE_BUTTON_LEFT:
		glissement = evenement.pressed and $Conteneur.get_global_rect().has_point(evenement.position)
	elif evenement is InputEventMouseMotion and glissement:
		$Conteneur/SubViewport/Socle.rotate_y(evenement.relative.x * 0.01)
		$Conteneur/SubViewport/Socle.rotate_x(evenement.relative.y * 0.01)

func montrer(forme: Mesh) -> void:
	var socle := $Conteneur/SubViewport/Socle
	for enfant in socle.get_children():
		enfant.queue_free()
	socle.rotation = Vector3.ZERO
	var image := MeshInstance3D.new()
	image.mesh = forme
	image.position = -forme.get_aabb().get_center()
	socle.add_child(image)
	var taille := forme.get_aabb().size.length()
	$Conteneur/SubViewport/Camera3D.position = Vector3(0, 0, taille * 1.5)`,
        reussite: "Une clé et une armure remplissent toutes les deux la fenêtre, et tournent sous la souris.",
        doc: ["Utiliser les Viewports", "tutorials/rendering/viewports"]
      },
      {
        id: "sauvegarde-3d",
        titre: "Sauvegarder un monde 3D",
        duree: 35,
        but: "Retrouver chaque caisse et chaque porte exactement comme on les a laissées.",
        notion: "Chaque objet sait décrire et restaurer son propre état. La sauvegarde parcourt un groupe et range ces états par chemin de nœud.",
        arbre: `Monde : Node3D, monde.gd
  Caisse : RigidBody3D, caisse.gd, groupe sauvegarde
    CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Donne à chaque objet concerné deux méthodes : etat() et restaurer().",
          "Ajoute ces objets au groupe « sauvegarde ».",
          "Convertis position et rotation en nombres simples.",
          "Écris le tout en JSON, avec un numéro de version.",
          "À la lecture, ignore les objets qui n'existent plus.",
          "Déplace des caisses, relance le jeu et vérifie."
        ],
        indice: "Pour un RigidBody3D, remets aussi les vitesses à zéro, sinon il repart comme il tombait. Un quaternion se sauvegarde en quatre nombres : x, y, z et w.",
        fichiers: [
          ["caisse.gd", `extends RigidBody3D

func etat() -> Dictionary:
	return {
		"position": [position.x, position.y, position.z],
		"rotation": [quaternion.x, quaternion.y, quaternion.z, quaternion.w],
	}

func restaurer(lu: Dictionary) -> void:
	position = Vector3(lu.position[0], lu.position[1], lu.position[2])
	quaternion = Quaternion(lu.rotation[0], lu.rotation[1], lu.rotation[2], lu.rotation[3]).normalized()
	linear_velocity = Vector3.ZERO
	angular_velocity = Vector3.ZERO`],
          ["monde.gd", `extends Node3D

const FICHIER := "user://monde.json"

func sauvegarder() -> void:
	var objets := {}
	for objet in get_tree().get_nodes_in_group("sauvegarde"):
		objets[str(get_path_to(objet))] = objet.etat()
	var fichier := FileAccess.open(FICHIER, FileAccess.WRITE)
	if fichier:
		fichier.store_string(JSON.stringify({"version": 1, "objets": objets}))

func charger() -> bool:
	if not FileAccess.file_exists(FICHIER):
		return false
	var lu: Variant = JSON.parse_string(FileAccess.get_file_as_string(FICHIER))
	if not lu is Dictionary or not lu.has("objets"):
		return false
	for chemin: String in lu.objets:
		var objet := get_node_or_null(chemin)
		if objet and objet.has_method("restaurer"):
			objet.restaurer(lu.objets[chemin])
	return true`]
        ],
        reussite: "Une pyramide de caisses est encore debout après un redémarrage.",
        doc: ["Sauvegarder des parties", "tutorials/io/saving_games"]
      },
      {
        id: "options-3d",
        titre: "Régler la souris et le champ de vision",
        duree: 25,
        but: "Proposer les réglages de confort que les joueurs attendent dans un jeu 3D.",
        notion: "Un script global garde les réglages et prévient tout le monde quand ils changent. Le confort est important : un mauvais champ de vision peut rendre malade.",
        globaux: { Reglages: "reglages.gd" },
        arbre: `Options : Control, options.gd
  Sensibilite : HSlider
  Champ : HSlider
  Inverser : CheckBox`,
        consignes: [
          "Crée le script global Reglages, avec sensibilité, champ de vision et inversion verticale.",
          "Charge-les au lancement et enregistre-les à chaque changement.",
          "Relie chaque élément de l'interface à un réglage.",
          "Applique-les à ta caméra grâce à un signal.",
          "Ajoute des boutons pour couper secousses et oscillation de la tête."
        ],
        indice: "get() et set() lisent et écrivent une propriété à partir de son nom. Une seule fonction suffit donc pour tous les curseurs.",
        fichiers: [
          ["reglages.gd", `extends Node

signal change

const FICHIER := "user://reglages.cfg"
const NOMS := ["sensibilite", "champ", "inverser"]

var sensibilite: float = 0.003
var champ: float = 75.0
var inverser: bool = false

func _ready() -> void:
	var config := ConfigFile.new()
	config.load(FICHIER)
	for nom: String in NOMS:
		set(nom, config.get_value("jeu", nom, get(nom)))

func regler(nom: String, valeur: Variant) -> void:
	set(nom, valeur)
	var config := ConfigFile.new()
	for cle: String in NOMS:
		config.set_value("jeu", cle, get(cle))
	config.save(FICHIER)
	change.emit()`],
          ["options.gd", `extends Control

func _ready() -> void:
	preparer($Sensibilite, "sensibilite", 0.001, 0.01, 0.0005)
	preparer($Champ, "champ", 60, 110, 1)
	$Inverser.button_pressed = Reglages.inverser
	$Inverser.toggled.connect(func(actif: bool) -> void: Reglages.regler("inverser", actif))

func preparer(curseur: HSlider, nom: String, minimum: float, maximum: float, pas: float) -> void:
	curseur.min_value = minimum
	curseur.max_value = maximum
	curseur.step = pas
	curseur.value = Reglages.get(nom)
	curseur.value_changed.connect(func(valeur: float) -> void: Reglages.regler(nom, valeur))`]
        ],
        reussite: "Chaque réglage agit tout de suite, et se retrouve au lancement suivant.",
        doc: ["ConfigFile", "classes/class_configfile"]
      },
      {
        id: "cinematique",
        titre: "Réaliser une cinématique",
        duree: 40,
        but: "Créer une introduction de vingt secondes, que l'on peut passer.",
        notion: "Un AnimationPlayer peut animer caméras, personnages, sons et appels de fonctions sur une même ligne de temps. C'est un petit logiciel de montage.",
        consignes: [
          "Écris ta scène en cinq plans maximum, avec une idée par plan.",
          "Ajoute une caméra par plan et anime leur propriété Current.",
          "Ajoute les mouvements des personnages et les sons sur la même animation.",
          "Appelle une fonction à la fin, pour rendre la main au joueur.",
          "Permets de passer la scène avec une touche, en sautant à la dernière image.",
          "Ajoute des bandes noires et des sous-titres."
        ],
        indice: "Pour passer la scène, seek() va directement à la fin en appliquant l'état final. Si tu coupes simplement l'animation, les personnages restent au milieu de leur mouvement.",
        reussite: "On comprend l'histoire sans le son, et le jeu commence dans le bon état même si l'on passe la scène.",
        doc: ["Introduction aux animations", "tutorials/animation/introduction"]
      },
      {
        id: "monture",
        titre: "Conduire un véhicule",
        duree: 40,
        but: "Monter dans un buggy, le conduire sur le terrain, puis descendre.",
        notion: "VehicleBody3D simule des roues et des suspensions. Monter à bord revient à donner les commandes à un autre script, et à cacher le conducteur.",
        actions: ["interagir"],
        arbre: `Buggy : VehicleBody3D, buggy.gd
  CollisionShape3D : CollisionShape3D
  AvantGauche : VehicleWheel3D
  AvantDroite : VehicleWheel3D
  ArriereGauche : VehicleWheel3D
  ArriereDroite : VehicleWheel3D
  Sortie : Marker3D
  Camera3D : Camera3D`,
        consignes: [
          "Crée le VehicleBody3D avec quatre VehicleWheel3D.",
          "Coche Use As Steering pour les roues avant, et Use As Traction pour les roues arrière.",
          "Donne une masse de 800 kg au buggy, puis relie les flèches à engine_force et à steering.",
          "Adoucis la direction, et réduis-la à grande vitesse.",
          "Écris monter() et descendre(), qui cachent puis replacent le conducteur.",
          "Règle les suspensions pour ton terrain."
        ],
        indice: "Si le véhicule se retourne facilement, abaisse son centre de masse. Baisse aussi Roll Influence sur les roues.",
        solution: `extends VehicleBody3D

@export var puissance: float = 3000.0
@export var angle_max: float = 0.6

var conducteur: Node3D

func _ready() -> void:
	mass = 800
	center_of_mass_mode = RigidBody3D.CENTER_OF_MASS_MODE_CUSTOM
	center_of_mass = Vector3(0, -0.4, 0)

func _physics_process(delta: float) -> void:
	if conducteur == null:
		engine_force = 0
		brake = 5
		return
	var allure := linear_velocity.length()
	var angle := angle_max / (1 + allure * 0.08)
	steering = move_toward(steering, Input.get_axis("ui_right", "ui_left") * angle, 2 * delta)
	# Une force positive pousse vers +z. Ici, l'avant du buggy est vers -z.
	engine_force = Input.get_axis("ui_up", "ui_down") * puissance
	brake = 0
	if Input.is_action_just_pressed("interagir"):
		descendre()

func monter(personnage: Node3D) -> void:
	conducteur = personnage
	personnage.hide()
	personnage.process_mode = Node.PROCESS_MODE_DISABLED
	$Camera3D.make_current()

func descendre() -> void:
	conducteur.global_position = $Sortie.global_position
	conducteur.process_mode = Node.PROCESS_MODE_INHERIT
	conducteur.show()
	conducteur = null
	$Camera3D.clear_current()`,
        reussite: "Le buggy traverse les collines sans se retourner, et tu en descends toujours à côté.",
        doc: ["VehicleBody3D", "classes/class_vehiclebody3d"]
      },
      {
        id: "projet-aventure-3d",
        projet: true,
        titre: "Les habitants de l'île",
        duree: 420,
        but: "Donner une histoire à ton île : un village, des quêtes, un inventaire et une sauvegarde.",
        notion: "Un script global Partie garde tout l'état de l'aventure. Comme tout est au même endroit, la sauvegarde tient en quelques lignes.",
        globaux: { Partie: "partie.gd", Reglages: "reglages.gd" },
        actions: ["courir", "interagir", "attaquer"],
        arbre: `Village : Node3D, village.gd
  Sol : StaticBody3D
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D
  Heros : heros.tscn
  Habitant : habitant.tscn
  Cristal : cristal.tscn
  Soleil : DirectionalLight3D
  Interface : interface.tscn

Habitant : StaticBody3D, habitant.gd
  Image : MeshInstance3D
  CollisionShape3D : CollisionShape3D

Interface : CanvasLayer, interface.gd, groupe interface
  Cristaux : Label
  Quete : Label
  Dialogue : Label
  Pause : Button`,
        consignes: [
          "Crée le script global Partie : cristaux, étapes de quêtes, objets et lieux découverts.",
          "Fais compter tous les cristaux par Partie, et empêche leur retour après une sauvegarde.",
          "Crée la scène Habitant, compatible avec l'interaction du héros.",
          "Filme les dialogues avec une caméra dédiée.",
          "Écris une quête principale en cinq étapes qui passe par le temple, la vallée et l'arène.",
          "Ajoute trois quêtes secondaires, données par trois habitants très différents.",
          "Ajoute l'inventaire, avec un aperçu 3D des objets importants.",
          "Ajoute la boussole pour l'étape en cours, et une option pour la cacher.",
          "Sauvegarde automatiquement à chaque étape, et depuis le menu de pause.",
          "Ajoute le menu de pause, qui libère la souris, et la page de réglages.",
          "Réalise une courte introduction et une fin.",
          "Place le buggy comme récompense d'une quête."
        ],
        indice: "Écris toute l'histoire en une page avant de coder. Si une quête peut se résumer à « va chercher dix objets », change-la ou supprime-la.",
        fichiers: [
          ["partie.gd", `extends Node

signal change

var chemin: String = "user://aventure.json"
var cristaux: Dictionary = {}
var etapes: Dictionary = {}
var position_heros: Vector3 = Vector3.ZERO

func ramasser(identifiant: String) -> void:
	cristaux[identifiant] = true
	change.emit()

func etape(quete: String) -> int:
	return int(etapes.get(quete, 0))

func avancer(quete: String) -> void:
	etapes[quete] = etape(quete) + 1
	change.emit()

func sauvegarder(heros: Node3D) -> void:
	position_heros = heros.global_position
	var fichier := FileAccess.open(chemin, FileAccess.WRITE)
	if fichier == null:
		push_warning("Sauvegarde impossible")
		return
	fichier.store_string(JSON.stringify({
		"version": 1,
		"cristaux": cristaux,
		"etapes": etapes,
		"heros": [position_heros.x, position_heros.y, position_heros.z],
	}))

func charger() -> bool:
	if not FileAccess.file_exists(chemin):
		return false
	var json := JSON.new()
	if json.parse(FileAccess.get_file_as_string(chemin)) != OK or not json.data is Dictionary:
		push_warning("Sauvegarde illisible")
		return false
	cristaux = json.data.get("cristaux", {})
	etapes = json.data.get("etapes", {})
	var lu: Array = json.data.get("heros", [0, 0, 0])
	position_heros = Vector3(lu[0], lu[1], lu[2])
	change.emit()
	return true`],
          ["reglages.gd", `extends Node

signal change

const FICHIER := "user://reglages.cfg"
const NOMS := ["sensibilite", "champ", "inverser"]

var sensibilite: float = 0.003
var champ: float = 75.0
var inverser: bool = false

func _ready() -> void:
	var config := ConfigFile.new()
	config.load(FICHIER)
	for nom: String in NOMS:
		set(nom, config.get_value("jeu", nom, get(nom)))

func regler(nom: String, valeur: Variant) -> void:
	set(nom, valeur)
	var config := ConfigFile.new()
	for cle: String in NOMS:
		config.set_value("jeu", cle, get(cle))
	config.save(FICHIER)
	change.emit()`],
          ["habitant.gd", `extends StaticBody3D

const QUETE := "cristal_perdu"

@export var nom: String = "Olma"

func _ready() -> void:
	add_to_group("interactif")

func interagir() -> void:
	var interface := get_tree().get_first_node_in_group("interface")
	match Partie.etape(QUETE):
		0:
			interface.dire(nom, "Un cristal est tombé près d'ici. Tu peux le retrouver ?")
			Partie.avancer(QUETE)
		1:
			if Partie.cristaux.is_empty():
				interface.dire(nom, "Il brille beaucoup, cherche bien.")
			else:
				interface.dire(nom, "Tu l'as trouvé ! Le temple t'attend, au nord.")
				Partie.avancer(QUETE)
				Partie.sauvegarder(get_tree().get_first_node_in_group("heros"))
		_:
			interface.dire(nom, "Bonne chance au temple.")`],
          ["interface.gd", `extends CanvasLayer

const OBJECTIFS := ["Parle à Olma", "Retrouve le cristal, puis retourne voir Olma", "Rejoins le temple au nord"]

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	$Dialogue.hide()
	$Pause.hide()
	$Pause.pressed.connect(basculer_pause)
	Partie.change.connect(rafraichir)
	rafraichir()

func _unhandled_input(evenement: InputEvent) -> void:
	if evenement.is_action_pressed("ui_cancel"):
		basculer_pause()

func rafraichir() -> void:
	$Cristaux.text = "Cristaux : %s" % Partie.cristaux.size()
	$Quete.text = OBJECTIFS[mini(Partie.etape("cristal_perdu"), OBJECTIFS.size() - 1)]

func dire(nom: String, texte: String) -> void:
	$Dialogue.text = "%s : %s" % [nom, texte]
	$Dialogue.show()
	await get_tree().create_timer(4.0).timeout
	if $Dialogue.text.ends_with(texte):
		$Dialogue.hide()

func basculer_pause() -> void:
	var en_pause := not get_tree().paused
	get_tree().paused = en_pause
	$Pause.visible = en_pause
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE if en_pause else Input.MOUSE_MODE_CAPTURED`],
          ["village.gd", `extends Node3D

func _ready() -> void:
	if Partie.charger():
		$Heros.global_position = Partie.position_heros
	Reglages.change.connect(appliquer_reglages)
	appliquer_reglages()
	for cristal in get_tree().get_nodes_in_group("cristaux"):
		var identifiant := scene_file_path + ":" + str(get_path_to(cristal))
		if Partie.cristaux.has(identifiant):
			cristal.queue_free()
		else:
			cristal.ramasse.connect(Partie.ramasser.bind(identifiant))

func appliquer_reglages() -> void:
	$Heros.sensibilite = Reglages.sensibilite
	$Heros.get_node("Pivot/Bras/Camera3D").fov = Reglages.champ`]
        ],
        reussite: "L'histoire principale se termine en une heure environ, et on peut s'arrêter et reprendre à tout moment.",
        bonus: "Fais changer les habitants de place et de phrases selon l'heure du jour.",
        doc: ["Sauvegarder des parties", "tutorials/io/saving_games"]
      }
    ]
  },
  {
    id: "publication-3d",
    parcours: "3d",
    titre: "Optimiser et publier un jeu 3D",
    resume: "Fluidité, qualité réglable, grands mondes et sortie.",
    exercices: [
      {
        id: "mesurer-3d",
        titre: "Lire les performances d'une scène 3D",
        duree: 30,
        but: "Savoir si ton jeu est limité par le processeur ou par la carte graphique.",
        notion: "Les deux travaillent en même temps, et c'est le plus lent qui décide de la fluidité. Réduire la taille de l'image ne soulage que la carte graphique : c'est un très bon test.",
        arbre: `Mesures : CanvasLayer, mesures.gd
  Texte : Label`,
        consignes: [
          "Crée un affichage avec les images par seconde, les objets dessinés et les triangles.",
          "Ajoute le nombre d'appels de dessin et la mémoire vidéo.",
          "Active et coupe l'affichage avec une touche.",
          "Passe Scaling 3D > Scale à 0,5 et compare la fluidité.",
          "Si elle s'améliore, la carte graphique est en cause. Sinon, cherche du côté des scripts et de la physique.",
          "Note les mesures dans le lieu le plus chargé de ton jeu."
        ],
        indice: "Mesure dans une version exportée : l'éditeur ralentit le jeu. Coupe aussi la synchronisation verticale, sinon tu ne dépasseras jamais 60.",
        solution: `extends CanvasLayer

var attente: float = 0.0

func _process(delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		visible = not visible
	attente -= delta
	if not visible or attente > 0:
		return
	attente = 0.25
	$Texte.text = "%d images/s\\n%d objets\\n%d triangles\\n%d appels de dessin\\n%.0f Mo de mémoire vidéo" % [
		Performance.get_monitor(Performance.TIME_FPS),
		Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME),
		Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME),
		Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),
		Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED) / 1048576.0,
	]`,
        reussite: "Tu peux dire, chiffres à l'appui, ce qui ralentit ta scène.",
        doc: ["Performance", "classes/class_performance"]
      },
      {
        id: "niveaux-detail",
        titre: "Simplifier ce qui est loin",
        duree: 30,
        but: "Remplacer les objets lointains par des versions plus simples, sans que cela se voie.",
        notion: "Un objet lointain n'occupe que quelques pixels. visibility_range affiche un modèle entre deux distances, et le fondu cache le changement.",
        arbre: `Arbre : Node3D, arbre.gd
  Detaille : MeshInstance3D
  Simple : MeshInstance3D`,
        consignes: [
          "Crée deux versions du même objet : détaillée et très simple.",
          "Affiche la première jusqu'à 25 mètres, et la seconde ensuite.",
          "Fais disparaître la seconde au-delà de 120 mètres.",
          "Active le fondu entre les deux.",
          "Coupe les ombres de la version simple.",
          "Compare le nombre de triangles avant et après."
        ],
        indice: "Ajoute une marge de 2 mètres : sans elle, l'objet peut clignoter quand le joueur reste juste à la limite.",
        solution: `extends Node3D

@export var proche: float = 25.0
@export var loin: float = 120.0

func _ready() -> void:
	regler($Detaille, 0, proche)
	regler($Simple, proche, loin)
	$Simple.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

func regler(image: GeometryInstance3D, debut: float, fin: float) -> void:
	image.visibility_range_begin = debut
	image.visibility_range_end = fin
	image.visibility_range_begin_margin = 2.0 if debut > 0 else 0.0
	image.visibility_range_end_margin = 2.0
	image.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF`,
        reussite: "Le nombre de triangles chute nettement, et personne ne remarque le changement.",
        doc: ["Niveaux de détail et visibilité", "tutorials/3d/visibility_ranges"]
      },
      {
        id: "occlusion",
        titre: "Ne pas dessiner ce qui est caché",
        duree: 30,
        but: "Éviter de dessiner les salles situées derrière un mur.",
        notion: "Par défaut, Godot dessine aussi les objets cachés par d'autres. Des OccluderInstance3D lui indiquent quelles grandes surfaces bouchent la vue.",
        consignes: [
          "Active Rendu > Occlusion Culling > Use Occlusion Culling dans les paramètres du projet.",
          "Ajoute un OccluderInstance3D à ton temple.",
          "Clique sur Bake Occluders, avec seulement les murs et les grandes formes.",
          "Dans la vue 3D, active l'affichage des occluders pour vérifier.",
          "Mesure le nombre d'objets dessinés, dos au mur, avant et après.",
          "Essaie aussi dans la vallée : l'effet y est-il utile ?"
        ],
        indice: "Cette technique sert surtout dans les intérieurs et les villes. En plein air, elle peut coûter plus qu'elle ne rapporte. N'utilise jamais d'occluder sur un objet qui bouge souvent.",
        reussite: "Face à un mur, le nombre d'objets dessinés s'effondre, et rien ne disparaît par erreur.",
        doc: ["Occlusion culling", "tutorials/3d/occlusion_culling"]
      },
      {
        id: "lumieres-precalculees",
        titre: "Précalculer l'éclairage",
        duree: 40,
        but: "Obtenir un éclairage intérieur réaliste, presque gratuit pendant le jeu.",
        notion: "Un LightmapGI calcule à l'avance comment la lumière rebondit, et l'enregistre dans une image. Cela convient à tout ce qui ne bouge pas.",
        consignes: [
          "Choisis une salle du temple qui ne bouge pas.",
          "Dans l'import de tes modèles, règle Light Baking sur Static Lightmaps.",
          "Passe les lumières fixes en mode Static.",
          "Ajoute un LightmapGI et lance le calcul en qualité Low.",
          "Ajoute des LightmapProbe pour éclairer aussi le héros.",
          "Recommence en haute qualité, et compare la fluidité avec l'éclairage en temps réel."
        ],
        indice: "Des taches noires viennent souvent d'un modèle sans UV2 : l'import peut les créer. Garde l'éclairage en temps réel pour les torches qui vacillent.",
        reussite: "La lumière colorée rebondit sur les murs, et le jeu est plus fluide qu'avant.",
        doc: ["Lightmaps", "tutorials/3d/global_illumination/using_lightmap_gi"]
      },
      {
        id: "qualite-graphique",
        titre: "Proposer trois niveaux de qualité",
        duree: 35,
        but: "Rendre ton jeu jouable sur un petit ordinateur portable comme sur une grosse machine.",
        notion: "Quelques réglages font presque toute la différence : taille de l'image, ombres, anticrénelage et distance d'affichage. On les regroupe en préréglages.",
        globaux: { Qualite: "qualite.gd" },
        arbre: `Scene : Node3D, scene.gd
  Soleil : DirectionalLight3D
  Camera3D : Camera3D`,
        consignes: [
          "Décris trois préréglages dans un dictionnaire : bas, moyen et haut.",
          "Applique l'échelle de l'image et l'anticrénelage au Viewport principal.",
          "Change la distance des ombres du soleil et celle de la caméra.",
          "Au premier lancement, mesure la fluidité et choisis un préréglage.",
          "Permets de modifier chaque réglage à la main ensuite."
        ],
        indice: "get_viewport().scaling_3d_scale ne touche que la 3D : l'interface reste nette. Une valeur de 0,7 divise déjà presque par deux le nombre de pixels.",
        fichiers: [
          ["qualite.gd", `extends Node

signal change

const PREREGLAGES := {
	"bas": {"echelle": 0.6, "msaa": Viewport.MSAA_DISABLED, "ombres": 30.0, "vue": 150.0},
	"moyen": {"echelle": 0.85, "msaa": Viewport.MSAA_2X, "ombres": 70.0, "vue": 300.0},
	"haut": {"echelle": 1.0, "msaa": Viewport.MSAA_4X, "ombres": 120.0, "vue": 600.0},
}

var actuel: String = "moyen"

func choisir(nom: String) -> void:
	actuel = nom
	var reglages: Dictionary = PREREGLAGES[nom]
	get_viewport().scaling_3d_scale = reglages.echelle
	get_viewport().msaa_3d = reglages.msaa
	change.emit()

func valeur(cle: String) -> float:
	return PREREGLAGES[actuel][cle]

func conseiller(images_par_seconde: float) -> String:
	if images_par_seconde < 40:
		return "bas"
	return "moyen" if images_par_seconde < 90 else "haut"`],
          ["scene.gd", `extends Node3D

func _ready() -> void:
	Qualite.change.connect(appliquer)
	appliquer()

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		var noms := Qualite.PREREGLAGES.keys()
		var suivant := (noms.find(Qualite.actuel) + 1) % noms.size()
		Qualite.choisir(noms[suivant])
		print("Qualité : ", Qualite.actuel)

func appliquer() -> void:
	$Soleil.directional_shadow_max_distance = Qualite.valeur("ombres")
	$Camera3D.far = Qualite.valeur("vue")`]
        ],
        reussite: "La différence de fluidité est nette entre bas et haut, et le jeu reste beau en qualité moyenne.",
        doc: ["Mise à l'échelle de la résolution", "tutorials/3d/resolution_scaling"]
      },
      {
        id: "monde-morceaux",
        titre: "Charger le monde par morceaux",
        duree: 45,
        but: "Créer un monde immense en ne gardant que ce qui entoure le joueur.",
        notion: "Le monde est découpé en carrés. À chaque déplacement, on ajoute les carrés proches et on retire les autres, avec une marge pour éviter les allers-retours.",
        arbre: `Monde : Node3D, morceaux.gd
  Heros : Node3D

Morceau : Node3D
  Sol : MeshInstance3D`,
        consignes: [
          "Convertis la position du héros en coordonnées de morceau.",
          "Garde les morceaux chargés dans un dictionnaire.",
          "Ajoute ceux qui manquent autour du héros, un seul par image.",
          "Retire ceux qui sont trop loin, avec un morceau de marge.",
          "Donne à chaque morceau une graine qui dépend de sa position.",
          "Déplace le héros très vite et surveille la fluidité."
        ],
        indice: "Un seul ajout par image évite les à-coups. Commence par le morceau le plus proche, pour que le héros ait toujours un sol.",
        solution: `extends Node3D

const MORCEAU := preload("res://morceau.tscn")

@export var taille: float = 32.0
@export var rayon: int = 2

var charges: Dictionary[Vector2i, Node3D] = {}

func _process(_delta: float) -> void:
	var centre := morceau_de($Heros.position)
	retirer_les_lointains(centre)
	var manquant := plus_proche_manquant(centre)
	if manquant != Vector2i.MAX:
		var morceau: Node3D = MORCEAU.instantiate()
		morceau.position = Vector3(manquant.x * taille, 0, manquant.y * taille)
		add_child(morceau)
		charges[manquant] = morceau

func morceau_de(point: Vector3) -> Vector2i:
	return Vector2i(floori(point.x / taille), floori(point.z / taille))

func plus_proche_manquant(centre: Vector2i) -> Vector2i:
	var meilleur := Vector2i.MAX
	var distance := INF
	for x in range(-rayon, rayon + 1):
		for z in range(-rayon, rayon + 1):
			var decalage := Vector2i(x, z)
			if not charges.has(centre + decalage) and decalage.length() < distance:
				distance = decalage.length()
				meilleur = centre + decalage
	return meilleur

func retirer_les_lointains(centre: Vector2i) -> void:
	for cle: Vector2i in charges.keys():
		var ecart := (cle - centre).abs()
		if maxi(ecart.x, ecart.y) > rayon + 1:
			charges[cle].queue_free()
			charges.erase(cle)`,
        reussite: "Tu marches sans fin, et le nombre de morceaux reste toujours à peu près le même.",
        doc: ["Coordonnées de grands mondes", "tutorials/physics/large_world_coordinates"]
      },
      {
        id: "export-3d",
        titre: "Préparer la sortie",
        duree: 45,
        but: "Publier une version de ton jeu 3D qui fonctionne chez les autres.",
        notion: "Le moteur de rendu Forward+ demande une carte récente, tandis que Compatibility marche presque partout, y compris sur le web. Ce choix change l'aspect du jeu : fais-le tôt.",
        consignes: [
          "Compare ton jeu avec les rendus Forward+ et Compatibility, et choisis selon ton public.",
          "Vérifie les licences de tous tes modèles, sons et polices, et écris l'écran des crédits.",
          "Exporte pour ton système, sans l'option de débogage.",
          "Teste sur trois machines, dont une ancienne.",
          "Relève la fluidité en qualité basse dans le lieu le plus chargé.",
          "Prépare cinq images, une vidéo de trente secondes et un texte court.",
          "Publie d'abord une démo privée sur itch.io, et corrige avec les premiers retours."
        ],
        indice: "Les saccades du début viennent souvent des shaders compilés à leur première apparition. Montrer une fois tous les effets pendant le chargement les évite.",
        reussite: "Trois personnes finissent ta démo sur leur propre ordinateur, sans problème technique.",
        doc: ["Exporter un projet", "tutorials/export/exporting_projects"]
      },
      {
        id: "projet-grand-jeu-3d",
        projet: true,
        titre: "Ton grand jeu 3D",
        duree: 720,
        but: "Terminer et publier une aventure 3D d'environ une heure, avec un début, un milieu et une fin.",
        notion: "Toutes les pièces existent : héros, temple, vallée, combat, île et histoire. Il reste à les assembler, à couper le superflu et à soigner ce qui reste.",
        globaux: { Partie: "partie.gd", Reglages: "reglages.gd", Qualite: "qualite.gd" },
        actions: ["courir", "interagir", "attaquer"],
        arbre: `Jeu : Node3D, jeu.gd
  Ile : ile.tscn
  Interface : interface.tscn
  Chargement : CanvasLayer
    Texte : Label`,
        consignes: [
          "Écris la liste complète du contenu : lieux, ennemis, quêtes et objets. Retire tout ce qui ne sert pas l'histoire.",
          "Termine d'abord un parcours complet, même laid, du menu jusqu'au générique.",
          "Soigne ensuite chaque lieu dans l'ordre où le joueur les découvre.",
          "Ajoute un écran de chargement, qui montre une fois tous les effets.",
          "Mesure chaque lieu, puis applique niveaux de détail, occlusion et lumières précalculées là où c'est utile.",
          "Ajoute les trois niveaux de qualité et choisis-en un au premier lancement.",
          "Écris des tests pour les quêtes et la sauvegarde.",
          "Rends le jeu confortable : touches modifiables, sous-titres, secousses et champ de vision réglables.",
          "Fais jouer dix personnes et note chaque moment d'hésitation.",
          "Corrige en priorité ce qui empêche de finir, puis ce qui frustre, puis ce qui est laid.",
          "Publie une démo, écoute les retours, puis publie la version 1.0.",
          "Écris un bilan : ce qui a marché, ce qui a pris trop de temps, et ce que tu feras autrement."
        ],
        indice: "Le dernier dixième du travail prend souvent autant de temps que le reste. Prévois-le dès le départ, et protège une version jouable chaque semaine.",
        fichiers: [
          ["qualite.gd", `extends Node

signal change

const PREREGLAGES := {
	"bas": {"echelle": 0.6, "msaa": Viewport.MSAA_DISABLED, "ombres": 30.0, "vue": 150.0},
	"moyen": {"echelle": 0.85, "msaa": Viewport.MSAA_2X, "ombres": 70.0, "vue": 300.0},
	"haut": {"echelle": 1.0, "msaa": Viewport.MSAA_4X, "ombres": 120.0, "vue": 600.0},
}

var actuel: String = "moyen"

func choisir(nom: String) -> void:
	actuel = nom
	var reglages: Dictionary = PREREGLAGES[nom]
	get_viewport().scaling_3d_scale = reglages.echelle
	get_viewport().msaa_3d = reglages.msaa
	change.emit()

func valeur(cle: String) -> float:
	return PREREGLAGES[actuel][cle]

func conseiller(images_par_seconde: float) -> String:
	if images_par_seconde < 40:
		return "bas"
	return "moyen" if images_par_seconde < 90 else "haut"`],
          ["jeu.gd", `extends Node3D

@export var duree_mesure: float = 2.0

func _ready() -> void:
	Qualite.change.connect(appliquer_qualite)
	Reglages.change.connect(appliquer_reglages)
	relier_les_cristaux()
	if Partie.charger():
		$Ile/Heros.global_position = Partie.position_heros
	appliquer_reglages()
	await mesurer()
	$Chargement.hide()

# Le jeu tourne derrière l'écran de chargement : on en profite pour mesurer sa fluidité.
func mesurer() -> void:
	$Chargement/Texte.text = "Préparation de l'île..."
	await get_tree().create_timer(duree_mesure).timeout
	Qualite.choisir(Qualite.conseiller(Engine.get_frames_per_second()))

func relier_les_cristaux() -> void:
	for cristal in get_tree().get_nodes_in_group("cristaux"):
		var identifiant := "ile:" + str($Ile.get_path_to(cristal))
		cristal.ramasse.connect(Partie.ramasser.bind(identifiant))

func appliquer_qualite() -> void:
	$Ile/Soleil.directional_shadow_max_distance = Qualite.valeur("ombres")
	$Ile/Heros/Pivot/Bras/Camera3D.far = Qualite.valeur("vue")

func appliquer_reglages() -> void:
	$Ile/Heros.sensibilite = Reglages.sensibilite
	$Ile/Heros/Pivot/Bras/Camera3D.fov = Reglages.champ`]
        ],
        reussite: "Des inconnus terminent ton aventure, et certains te demandent quand arrive la suite.",
        bonus: "Traduis ton jeu en anglais avant la sortie : tu multiplies le nombre de joueurs possibles.",
        doc: ["Optimiser les performances 3D", "tutorials/performance/optimizing_3d_performance"]
      }
    ]
  }
);
