// Parcours 3D, modules 1 à 4. Même format que contenu.js, avec « parcours: "3d" » sur chaque module.
// À partir du module 2, les projets construisent un seul jeu d'aventure en 3D :
// un fichier absent de la solution d'un projet est repris tel quel du projet précédent.

MODULES.push(
  {
    id: "espace-3d",
    parcours: "3d",
    titre: "Se repérer en 3D",
    resume: "Axes, caméra, lumière, matériaux et ciel. Si tu n'as jamais codé, fais d'abord les modules 1 et 2 du parcours 2D.",
    exercices: [
      {
        id: "premiere-scene-3d",
        titre: "Afficher ton premier cube",
        duree: 15,
        but: "Voir un cube éclairé tourner devant une caméra.",
        notion: "Une image 3D demande trois choses : un objet à montrer, une caméra pour le regarder et une lumière pour l'éclairer.",
        arbre: `Scene : Node3D
  Cube : MeshInstance3D, cube.gd
  Camera3D : Camera3D
  Soleil : DirectionalLight3D`,
        consignes: [
          "Crée une scène avec une racine Node3D.",
          "Ajoute un MeshInstance3D et choisis BoxMesh dans sa propriété Mesh.",
          "Ajoute une Camera3D, recule-la de 4 mètres et vérifie son image avec le bouton Aperçu.",
          "Ajoute une DirectionalLight3D et penche-la vers le sol.",
          "Attache un script au cube pour le faire tourner."
        ],
        indice: "Dans la vue 3D, garde le clic droit enfoncé et utilise les touches de déplacement pour voler. La touche F recentre la vue sur l'objet choisi.",
        solution: `extends MeshInstance3D

@export var vitesse: float = 1.0

func _process(delta: float) -> void:
	rotate_y(vitesse * delta)`,
        reussite: "Le cube tourne, et ses faces n'ont pas toutes la même luminosité.",
        doc: ["Introduction à la 3D", "tutorials/3d/introduction_to_3d"]
      },
      {
        id: "axes-3d",
        titre: "Construire un escalier par le code",
        duree: 20,
        but: "Placer dix marches au bon endroit avec une boucle.",
        notion: "Une position 3D est un Vector3 : x vers la droite, y vers le haut et z vers toi. L'avant d'un objet est donc du côté des z négatifs.",
        arbre: `Escalier : Node3D, escalier.gd`,
        consignes: [
          "Crée un script qui fabrique un MeshInstance3D avec un BoxMesh.",
          "Donne à la marche une taille de 2 mètres sur 0,25 sur 0,5.",
          "Avec une boucle, crée dix marches.",
          "Monte chaque marche de 0,25 mètre et avance-la de 0,5 mètre.",
          "Essaie ensuite un escalier en colimaçon avec rotated()."
        ],
        indice: "Avancer veut dire diminuer z. Pour le colimaçon, Vector3.FORWARD.rotated(Vector3.UP, angle) tourne une direction autour de la verticale.",
        solution: `extends Node3D

@export var nombre: int = 10

func _ready() -> void:
	for i in nombre:
		var marche := MeshInstance3D.new()
		var forme := BoxMesh.new()
		forme.size = Vector3(2, 0.25, 0.5)
		marche.mesh = forme
		marche.position = Vector3(0, i * 0.25, -i * 0.5)
		add_child(marche)
	print("Dernière marche : ", get_child(nombre - 1).position)`,
        reussite: "L'escalier monte en s'éloignant de toi, sans trou entre les marches.",
        doc: ["Vector3", "classes/class_vector3"]
      },
      {
        id: "systeme-solaire",
        titre: "Animer un système solaire",
        duree: 25,
        but: "Faire tourner une planète autour du soleil, et une lune autour de la planète.",
        notion: "Un nœud vide peut servir de pivot : quand il tourne, ses enfants décalés décrivent un cercle. Les pivots peuvent s'emboîter.",
        arbre: `Soleil : MeshInstance3D, soleil.gd
  PivotTerre : Node3D
    Terre : MeshInstance3D
      PivotLune : Node3D
        Lune : MeshInstance3D`,
        consignes: [
          "Crée trois sphères de tailles différentes avec SphereMesh.",
          "Place PivotTerre au centre du Soleil, et décale la Terre de 5 mètres.",
          "Fais la même chose pour la Lune autour de la Terre, à 1,5 mètre.",
          "Fais tourner les deux pivots à des vitesses différentes.",
          "Ajoute une deuxième planète avec sa propre vitesse."
        ],
        indice: "Règle la taille dans la sphère (radius et height) et pas avec Scale : l'échelle d'un parent s'applique aussi aux enfants et à leurs distances.",
        solution: `extends MeshInstance3D

@export var vitesse_terre: float = 0.5
@export var vitesse_lune: float = 2.0

func _ready() -> void:
	$PivotTerre/Terre.position = Vector3(5, 0, 0)
	$PivotTerre/Terre/PivotLune/Lune.position = Vector3(1.5, 0, 0)

func _process(delta: float) -> void:
	$PivotTerre.rotate_y(vitesse_terre * delta)
	$PivotTerre/Terre/PivotLune.rotate_y(vitesse_lune * delta)`,
        reussite: "La Lune suit la Terre tout en tournant autour d'elle.",
        doc: ["Node3D", "classes/class_node3d"]
      },
      {
        id: "materiaux-3d",
        titre: "Créer du métal, du plastique et du verre",
        duree: 25,
        but: "Obtenir des matières très différentes avec la même sphère.",
        notion: "Un StandardMaterial3D décrit comment une surface réagit à la lumière. Roughness règle les reflets, Metallic l'aspect métallique et Emission la lumière propre.",
        arbre: `Presentoir : Node3D, presentoir.gd
  Camera3D : Camera3D
  Soleil : DirectionalLight3D`,
        consignes: [
          "Crée d'abord un matériau dans l'inspecteur et observe chaque réglage.",
          "Décris ensuite quatre matières dans un dictionnaire : plastique, métal, verre et néon.",
          "Écris une fonction qui fabrique un matériau à partir de ces réglages.",
          "Aligne une sphère par matière.",
          "Ajoute une cinquième matière de ton invention."
        ],
        indice: "Pour le verre, il faut activer la transparence en plus de baisser l'alpha de la couleur. Le métal a besoin d'un ciel à refléter : sans ciel, il paraît noir.",
        solution: `extends Node3D

var matieres := {
	"plastique": {"couleur": Color.TOMATO, "rugosite": 0.4, "metal": 0.0},
	"métal": {"couleur": Color.SILVER, "rugosite": 0.15, "metal": 1.0},
	"verre": {"couleur": Color(0.6, 0.8, 1, 0.3), "rugosite": 0.05, "metal": 0.0},
	"néon": {"couleur": Color.LIME, "rugosite": 1.0, "metal": 0.0, "lumiere": 3.0},
}

func _ready() -> void:
	var x := -3.0
	for nom: String in matieres:
		var boule := MeshInstance3D.new()
		boule.name = nom
		boule.mesh = SphereMesh.new()
		boule.material_override = creer_materiau(matieres[nom])
		boule.position.x = x
		add_child(boule)
		x += 2

func creer_materiau(reglages: Dictionary) -> StandardMaterial3D:
	var materiau := StandardMaterial3D.new()
	materiau.albedo_color = reglages.couleur
	materiau.roughness = reglages.rugosite
	materiau.metallic = reglages.metal
	if reglages.couleur.a < 1:
		materiau.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	if reglages.has("lumiere"):
		materiau.emission_enabled = true
		materiau.emission = reglages.couleur
		materiau.emission_energy_multiplier = reglages.lumiere
	return materiau`,
        reussite: "On reconnaît chaque matière au premier regard, et on voit à travers le verre.",
        doc: ["StandardMaterial3D", "tutorials/3d/standard_material_3d"]
      },
      {
        id: "jour-nuit",
        titre: "Faire passer le jour et la nuit",
        duree: 25,
        but: "Déplacer le soleil et changer sa lumière selon l'heure.",
        notion: "La position d'une DirectionalLight3D n'a pas d'effet, seul son angle compte. Un Gradient donne une couleur pour chaque moment de la journée.",
        arbre: `Scene : Node3D, scene.gd
  Sol : MeshInstance3D
  Cube : MeshInstance3D
  Soleil : DirectionalLight3D
  Camera3D : Camera3D`,
        consignes: [
          "Active les ombres du soleil dans l'inspecteur.",
          "Crée une variable heure qui va de 0 à 24, puis recommence.",
          "Calcule l'angle du soleil à partir de l'heure : il se lève à 6 h et se couche à 18 h.",
          "Éteins sa lumière la nuit.",
          "Donne une couleur orangée au lever et au coucher avec un Gradient."
        ],
        indice: "À midi, le soleil doit pointer droit vers le bas, donc rotation_degrees.x vaut -90. fmod(heure, 24) revient à zéro après 24.",
        solution: `extends Node3D

@export var duree_du_jour: float = 60.0

var heure: float = 8.0
var couleurs := Gradient.new()

func _ready() -> void:
	couleurs.offsets = PackedFloat32Array([0.0, 0.2, 0.5, 0.8, 1.0])
	couleurs.colors = PackedColorArray([
		Color.ORANGE_RED, Color.MOCCASIN, Color.WHITE, Color.MOCCASIN, Color.ORANGE_RED,
	])

func _process(delta: float) -> void:
	regler(fmod(heure + delta * 24 / duree_du_jour, 24))

func regler(nouvelle_heure: float) -> void:
	heure = nouvelle_heure
	var avancee := (heure - 6) / 12
	$Soleil.rotation_degrees.x = -avancee * 180
	$Soleil.visible = avancee > 0 and avancee < 1
	$Soleil.light_color = couleurs.sample(clampf(avancee, 0, 1))
	$Soleil.light_energy = sin(clampf(avancee, 0, 1) * PI)`,
        reussite: "Les ombres s'allongent le soir, la nuit tombe, puis le jour revient.",
        doc: ["Lumières et ombres 3D", "tutorials/3d/lights_and_shadows"]
      },
      {
        id: "ambiance-3d",
        titre: "Régler l'ambiance",
        duree: 25,
        but: "Donner trois ambiances différentes à la même scène.",
        notion: "Un WorldEnvironment contrôle le ciel, la lumière ambiante, le brouillard et les effets d'image. C'est souvent lui qui rend une scène belle.",
        consignes: [
          "Ajoute un WorldEnvironment et crée une ressource Environment.",
          "Choisis Sky comme fond, avec un ProceduralSkyMaterial.",
          "Active le Tonemap Filmic, puis le Glow avec ton matériau néon.",
          "Ajoute du brouillard avec Fog et règle sa densité.",
          "Enregistre trois ressources : matin clair, forêt brumeuse et nuit de pleine lune.",
          "Passe de l'une à l'autre et note ce qui change le plus l'impression."
        ],
        indice: "Commence par la lumière ambiante et le ciel. Les effets comme le Glow viennent en dernier, et à petite dose.",
        reussite: "Quelqu'un qui voit les trois images devine l'ambiance que tu voulais.",
        doc: ["Environnement et post-traitement", "tutorials/3d/environment_and_post_processing"]
      },
      {
        id: "maison-csg",
        titre: "Modeler une maison dans Godot",
        duree: 30,
        but: "Construire une maison avec portes et fenêtres, sans logiciel de modélisation.",
        notion: "Les nœuds CSG combinent des formes simples. En mode Subtraction, une forme creuse un trou dans son parent : c'est idéal pour préparer un niveau.",
        consignes: [
          "Ajoute un CSGCombiner3D et coche Use Collision.",
          "Ajoute une CSGBox3D pour les murs, puis une plus petite en Subtraction pour vider l'intérieur.",
          "Creuse une porte et deux fenêtres de la même façon.",
          "Fais un toit avec un CSGPolygon3D.",
          "Vérifie les proportions avec une capsule de 1,80 mètre, la taille d'un personnage."
        ],
        indice: "Fais dépasser un peu les formes qui creusent. Si deux faces sont exactement au même endroit, la surface scintille.",
        reussite: "On peut entrer dans la maison par la porte, et la lumière passe par les fenêtres.",
        doc: ["Prototyper avec CSG", "tutorials/3d/csg_tools"]
      },
      {
        id: "projet-diorama",
        projet: true,
        titre: "Un petit monde sous cloche",
        duree: 120,
        but: "Créer un diorama vivant : une île miniature, son moulin, et le temps qui passe.",
        notion: "Ce projet réunit tout le module : formes, matériaux, pivots, lumière et ambiance. La caméra tourne lentement autour de la scène.",
        arbre: `Diorama : Node3D, diorama.gd
  Ile : MeshInstance3D
  Maison : CSGCombiner3D
  Moulin : Node3D
    Tour : MeshInstance3D
    Ailes : Node3D
  Soleil : DirectionalLight3D
  Lampe : OmniLight3D
  PivotCamera : Node3D
    Camera3D : Camera3D
  WorldEnvironment : WorldEnvironment`,
        consignes: [
          "Construis une île avec quelques formes simples, et une maison en CSG.",
          "Fabrique un escalier ou un ponton par le code, avec une boucle.",
          "Construis un moulin dont les ailes tournent grâce à un pivot.",
          "Crée au moins cinq matériaux différents, dont de l'eau et une fenêtre lumineuse.",
          "Ajoute le cycle du jour et de la nuit.",
          "Allume la lampe et la fenêtre seulement la nuit.",
          "Règle un environnement avec ciel et léger brouillard.",
          "Fais tourner la caméra autour de l'île avec un pivot."
        ],
        indice: "Travaille en grandes masses d'abord : île, maison, moulin. Les petits détails viennent quand l'ensemble est déjà joli.",
        solution: `extends Node3D

@export var duree_du_jour: float = 40.0
@export var nombre_de_planches: int = 6

var heure: float = 9.0

func _ready() -> void:
	construire_ailes()
	construire_ponton()

func _process(delta: float) -> void:
	$PivotCamera.rotate_y(0.1 * delta)
	$Moulin/Ailes.rotate_z(0.8 * delta)
	regler(fmod(heure + delta * 24 / duree_du_jour, 24))

func regler(nouvelle_heure: float) -> void:
	heure = nouvelle_heure
	var avancee := (heure - 6) / 12
	var jour := avancee > 0 and avancee < 1
	$Soleil.visible = jour
	$Soleil.rotation_degrees.x = -avancee * 180
	$Soleil.light_energy = sin(clampf(avancee, 0, 1) * PI)
	$Lampe.visible = not jour

func construire_ailes() -> void:
	for i in 4:
		var pivot := Node3D.new()
		pivot.rotation.z = i * TAU / 4
		var aile := creer_boite(Vector3(0.3, 2, 0.05), Color.ANTIQUE_WHITE)
		aile.position.y = 1.2
		pivot.add_child(aile)
		$Moulin/Ailes.add_child(pivot)

func construire_ponton() -> void:
	for i in nombre_de_planches:
		var planche := creer_boite(Vector3(1.2, 0.1, 0.4), Color.SADDLE_BROWN)
		planche.position = Vector3(0, 0.2, 4 + i * 0.5)
		add_child(planche)

func creer_boite(taille: Vector3, couleur: Color) -> MeshInstance3D:
	var boite := MeshInstance3D.new()
	var forme := BoxMesh.new()
	forme.size = taille
	boite.mesh = forme
	var materiau := StandardMaterial3D.new()
	materiau.albedo_color = couleur
	boite.material_override = materiau
	return boite`,
        reussite: "La scène est agréable à regarder à toute heure, et la maison s'éclaire quand la nuit tombe.",
        bonus: "Fais tomber la neige en hiver, avec une variable saison.",
        doc: ["WorldEnvironment", "classes/class_worldenvironment"]
      }
    ]
  },
  {
    id: "deplacement-3d",
    parcours: "3d",
    titre: "Explorer un niveau en 3D",
    resume: "Personnage, saut, caméra à la troisième et à la première personne.",
    exercices: [
      {
        id: "marcher-3d",
        titre: "Marcher sur un sol",
        duree: 20,
        but: "Déplacer une capsule sur un sol avec les flèches.",
        notion: "CharacterBody3D marche comme en 2D, avec un axe de plus. Les flèches donnent un Vector2, qu'on place sur les axes x et z.",
        arbre: `Niveau : Node3D
  Sol : StaticBody3D
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D
  Heros : CharacterBody3D, heros.gd
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D
  Camera3D : Camera3D
  Soleil : DirectionalLight3D`,
        consignes: [
          "Crée un sol avec un StaticBody3D, un BoxMesh et une forme de la même taille.",
          "Crée le héros avec un CapsuleMesh et une CapsuleShape3D.",
          "Lis les flèches avec Input.get_vector().",
          "Place le résultat sur x et z, et garde velocity.y pour la gravité.",
          "Ajoute quelques murs et vérifie que le héros glisse contre eux."
        ],
        indice: "La flèche du haut donne y = -1, et l'avant est du côté des z négatifs : les deux vont donc ensemble sans changer de signe.",
        solution: `extends CharacterBody3D

@export var vitesse: float = 5.0

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	var fleches := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	velocity.x = fleches.x * vitesse
	velocity.z = fleches.y * vitesse
	move_and_slide()`,
        reussite: "La flèche du haut éloigne le héros de la caméra, et il ne traverse rien.",
        doc: ["CharacterBody3D", "classes/class_characterbody3d"]
      },
      {
        id: "saut-3d",
        titre: "Sauter et contrôler sa chute",
        duree: 20,
        but: "Ajouter un saut précis, avec un délai de grâce au bord des plateformes.",
        notion: "En 3D, y pointe vers le haut : la force de saut est donc positive. Les distances sont en mètres, et les valeurs bien plus petites qu'en 2D.",
        arbre: `Heros : CharacterBody3D, heros.gd
  CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Ajoute un saut avec une force de 6.",
          "Augmente la gravité pendant la descente pour un saut plus vif.",
          "Autorise le saut 0,12 seconde après avoir quitté le sol.",
          "Coupe la montée si la touche est relâchée tôt.",
          "Construis cinq plateformes de hauteurs différentes et règle les valeurs."
        ],
        indice: "La hauteur d'un saut vaut environ force² ÷ (2 × gravité). Avec 6 et une gravité de 9,8, cela donne 1,8 mètre.",
        solution: `extends CharacterBody3D

@export var vitesse: float = 5.0
@export var force_saut: float = 6.0

var delai_sol: float = 0.0

func _physics_process(delta: float) -> void:
	if is_on_floor():
		delai_sol = 0.12
	else:
		delai_sol -= delta
		velocity += get_gravity() * (1.6 if velocity.y < 0 else 1.0) * delta
	if Input.is_action_just_pressed("ui_accept") and delai_sol > 0:
		velocity.y = force_saut
		delai_sol = 0
	if Input.is_action_just_released("ui_accept") and velocity.y > 0:
		velocity.y *= 0.5
	var fleches := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	velocity.x = fleches.x * vitesse
	velocity.z = fleches.y * vitesse
	move_and_slide()`,
        reussite: "Tu atteins chaque plateforme sans effort, et un appui bref donne un petit saut.",
        doc: ["CharacterBody3D", "classes/class_characterbody3d"]
      },
      {
        id: "camera-orbite",
        titre: "Tourner la caméra autour du héros",
        duree: 30,
        but: "Contrôler la caméra à la souris, sans qu'elle traverse les murs.",
        notion: "Un pivot tourne à gauche et à droite, et un SpringArm3D vers le haut et le bas. Ce bras se raccourcit tout seul quand un mur se trouve derrière.",
        arbre: `Pivot : Node3D, pivot.gd
  Bras : SpringArm3D
    Camera3D : Camera3D`,
        consignes: [
          "Ajoute au héros un Pivot à hauteur d'épaule, puis un SpringArm3D de 4 mètres et une Camera3D dedans.",
          "Capture la souris au lancement.",
          "Tourne le pivot selon le mouvement horizontal, et le bras selon le mouvement vertical.",
          "Limite l'angle vertical entre -70 et 30 degrés.",
          "Libère la souris avec Échap, et capture-la à nouveau d'un clic."
        ],
        indice: "Un InputEventMouseMotion possède relative, le déplacement depuis le dernier événement. Il ne faut pas le multiplier par delta.",
        solution: `extends Node3D

@export var sensibilite: float = 0.003

func _ready() -> void:
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _unhandled_input(evenement: InputEvent) -> void:
	if evenement is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		tourner(evenement.relative)
	elif evenement.is_action_pressed("ui_cancel"):
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	elif evenement is InputEventMouseButton and evenement.pressed:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func tourner(mouvement: Vector2) -> void:
	rotate_y(-mouvement.x * sensibilite)
	$Bras.rotation.x = clampf(
		$Bras.rotation.x - mouvement.y * sensibilite, deg_to_rad(-70), deg_to_rad(30))`,
        reussite: "La caméra tourne en douceur, ne passe jamais sous le sol, et s'approche du héros contre un mur.",
        doc: ["Caméra avec bras à ressort", "tutorials/3d/spring_arm"]
      },
      {
        id: "direction-camera",
        titre: "Avancer là où regarde la caméra",
        duree: 25,
        but: "Déplacer le héros selon la caméra, et tourner son corps dans sa direction.",
        notion: "On tourne la direction des flèches du même angle que la caméra. lerp_angle() tourne ensuite le modèle en douceur, par le chemin le plus court.",
        arbre: `Heros : CharacterBody3D, heros.gd
  CollisionShape3D : CollisionShape3D
  Modele : Node3D
    Image : MeshInstance3D
  Pivot : Node3D
    Camera3D : Camera3D`,
        consignes: [
          "Mets l'image du héros dans un nœud Modele, avec un nez pour voir où il regarde.",
          "Crée la direction à partir des flèches, puis tourne-la avec l'angle du Pivot.",
          "Utilise cette direction pour la vitesse.",
          "Tourne seulement le Modele, jamais le CharacterBody3D, sinon la caméra tournerait aussi.",
          "Garde le dernier angle quand le héros s'arrête."
        ],
        indice: "Pour un modèle dont l'avant est du côté de -z, l'angle est atan2(-direction.x, -direction.z).",
        solution: `extends CharacterBody3D

@export var vitesse: float = 5.0

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	var fleches := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	var direction := Vector3(fleches.x, 0, fleches.y).rotated(Vector3.UP, $Pivot.rotation.y)
	velocity.x = direction.x * vitesse
	velocity.z = direction.z * vitesse
	if direction:
		var angle := atan2(-direction.x, -direction.z)
		$Modele.rotation.y = lerp_angle($Modele.rotation.y, angle, 10 * delta)
	move_and_slide()`,
        reussite: "La flèche du haut va toujours vers le fond de l'écran, et le héros se tourne sans faire de tour complet.",
        doc: ["Utiliser les transformations 3D", "tutorials/3d/using_transforms"]
      },
      {
        id: "premiere-personne",
        titre: "Jouer à la première personne",
        duree: 25,
        but: "Créer un contrôleur de type FPS, avec une légère oscillation de la marche.",
        notion: "Ici, le corps tourne à gauche et à droite, et seule la tête regarde en haut et en bas. transform.basis donne les axes du corps.",
        arbre: `Joueur : CharacterBody3D, joueur.gd
  CollisionShape3D : CollisionShape3D
  Tete : Node3D
    Camera3D : Camera3D`,
        consignes: [
          "Place la Tete à 1,6 mètre de haut, avec la caméra dedans.",
          "Tourne le corps avec le mouvement horizontal de la souris, et la tête avec le vertical.",
          "Avance dans la direction du corps avec transform.basis.",
          "Fais osciller la caméra avec sin() quand le joueur marche.",
          "Ajoute un réglage pour couper cette oscillation, qui donne le mal de mer à certaines personnes."
        ],
        indice: "transform.basis * Vector3(x, 0, z) convertit une direction du corps en direction du monde.",
        solution: `extends CharacterBody3D

@export var vitesse: float = 5.0
@export var sensibilite: float = 0.002
@export var oscillation: float = 0.05

var pas: float = 0.0

func _ready() -> void:
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _unhandled_input(evenement: InputEvent) -> void:
	if evenement is InputEventMouseMotion:
		rotate_y(-evenement.relative.x * sensibilite)
		$Tete.rotation.x = clampf(
			$Tete.rotation.x - evenement.relative.y * sensibilite, -PI / 2, PI / 2)

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	var fleches := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	var direction := transform.basis * Vector3(fleches.x, 0, fleches.y)
	velocity.x = direction.x * vitesse
	velocity.z = direction.z * vitesse
	move_and_slide()
	if is_on_floor():
		pas += Vector2(velocity.x, velocity.z).length() * delta
	$Tete/Camera3D.position.y = sin(pas * 2) * oscillation`,
        reussite: "Tu regardes et marches naturellement, sans jamais te retrouver la tête à l'envers.",
        doc: ["Utiliser les transformations 3D", "tutorials/3d/using_transforms"]
      },
      {
        id: "plateformes-3d",
        titre: "Animer des plateformes",
        duree: 20,
        but: "Créer un ascenseur et un plateau tournant qui emportent le héros.",
        notion: "AnimatableBody3D transmet son mouvement aux personnages posés dessus. Le même script peut gérer un trajet et une rotation.",
        arbre: `Plateforme : AnimatableBody3D, plateforme.gd
  Image : MeshInstance3D
  CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Crée la scène Plateforme avec un trajet en Vector3 et une durée.",
          "Fais un aller-retour en douceur avec sin() ou cos().",
          "Ajoute une vitesse de rotation autour de y.",
          "Crée un ascenseur, une plateforme latérale et un plateau tournant avec la même scène.",
          "Monte sur chacune et vérifie que le héros suit."
        ],
        indice: "(1 - cos(angle)) / 2 part de 0, monte à 1 et revient. La plateforme commence ainsi exactement à sa position de départ. Change position et rotation en une seule fois avec transform : un AnimatableBody3D ne garde que le dernier changement de chaque pas physique.",
        solution: `extends AnimatableBody3D

@export var trajet: Vector3 = Vector3(0, 4, 0)
@export var duree: float = 5.0
@export var rotation_par_seconde: float = 0.0

var depart: Vector3
var temps: float = 0.0

func _ready() -> void:
	depart = position

func _physics_process(delta: float) -> void:
	temps += delta
	var place := depart + trajet * (1 - cos(temps * TAU / duree)) / 2
	transform = Transform3D(Basis(Vector3.UP, temps * rotation_par_seconde), place)`,
        reussite: "Le héros monte, avance et tourne avec les plateformes, sans glisser.",
        doc: ["AnimatableBody3D", "classes/class_animatablebody3d"]
      },
      {
        id: "ombre-repere",
        titre: "Aider le joueur à viser son saut",
        duree: 20,
        but: "Afficher un repère au sol, exactement sous le héros.",
        notion: "En 3D, il est difficile de juger où l'on va retomber. Un RayCast3D vers le bas trouve le sol et y place un repère, comme dans beaucoup de jeux de plateforme.",
        arbre: `Heros : Node3D, heros.gd
  Rayon : RayCast3D
  Repere : MeshInstance3D`,
        consignes: [
          "Ajoute un RayCast3D dirigé vers le bas, long de 20 mètres.",
          "Crée un disque plat et sombre avec un CylinderMesh.",
          "Rends-le indépendant du héros avec top_level.",
          "Place-le au point touché, un peu au-dessus du sol.",
          "Réduis sa taille avec la hauteur, et cache-le au-dessus du vide."
        ],
        indice: "Un décalage de 2 centimètres évite que le disque et le sol se mélangent à l'écran.",
        solution: `extends Node3D

@export var hauteur_max: float = 20.0

func _ready() -> void:
	$Repere.top_level = true
	$Rayon.target_position = Vector3(0, -hauteur_max, 0)

func _physics_process(_delta: float) -> void:
	$Rayon.force_raycast_update()
	$Repere.visible = $Rayon.is_colliding()
	if $Rayon.is_colliding():
		var point: Vector3 = $Rayon.get_collision_point()
		var hauteur := global_position.y - point.y
		$Repere.global_position = point + Vector3.UP * 0.02
		$Repere.scale = Vector3.ONE * clampf(1 - hauteur / hauteur_max, 0.2, 1)`,
        reussite: "Pendant un saut, tu sais toujours sur quelle plateforme tu vas retomber.",
        doc: ["RayCast3D", "classes/class_raycast3d"]
      },
      {
        id: "projet-obstacles-3d",
        projet: true,
        titre: "Le parcours dans les nuages",
        duree: 180,
        but: "Créer une course d'obstacles suspendue dans le ciel, avec chronomètre et record.",
        notion: "Ce projet pose les bases de ton jeu d'aventure en 3D : le héros et sa caméra serviront dans tous les projets suivants.",
        actions: ["courir"],
        arbre: `Parcours : Node3D, parcours.gd
  Sol : StaticBody3D
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D
  Plateforme : plateforme.tscn
  Heros : heros.tscn
  Arrivee : Area3D
    CollisionShape3D : CollisionShape3D
  Soleil : DirectionalLight3D
  WorldEnvironment : WorldEnvironment
  Interface : CanvasLayer
    Chrono : Label

Heros : CharacterBody3D, heros.gd, groupe heros
  CollisionShape3D : CollisionShape3D
  Modele : Node3D
    Image : MeshInstance3D
  Rayon : RayCast3D
  Repere : MeshInstance3D
  Pivot : Node3D
    Bras : SpringArm3D
      Camera3D : Camera3D

Plateforme : AnimatableBody3D, plateforme.gd
  Image : MeshInstance3D
  CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Réunis dans heros.gd la marche, la course, le saut, la caméra à la souris et le repère au sol.",
          "Construis le parcours avec les formes CSG et ta scène Plateforme, en trois sections de plus en plus dures.",
          "Ajoute un ciel, des nuages sous le parcours et des matériaux qui aident à lire le chemin.",
          "Ramène le héros au dernier point de contrôle après une chute.",
          "Lance le chronomètre au premier mouvement et arrête-le à l'arrivée.",
          "Enregistre le meilleur temps et affiche-le.",
          "Ajoute un raccourci risqué pour les joueurs confirmés.",
          "Crée une variante à la première personne et compare la difficulté."
        ],
        indice: "Place chaque plateforme en sautant réellement dessus, pas seulement dans l'éditeur. Un écart de 3 mètres paraît petit dans la vue 3D, et grand une fois en jeu.",
        fichiers: [
          ["heros.gd", `class_name Heros
extends CharacterBody3D

@export var vitesse: float = 5.0
@export var vitesse_course: float = 8.0
@export var force_saut: float = 6.5
@export var sensibilite: float = 0.003
@export var limite_chute: float = -20.0

var delai_sol: float = 0.0
var point_de_retour: Vector3

func _ready() -> void:
	point_de_retour = global_position
	$Repere.top_level = true
	$Rayon.target_position = Vector3(0, -20, 0)
	$Pivot/Bras.add_excluded_object(get_rid())
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _unhandled_input(evenement: InputEvent) -> void:
	if evenement is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		$Pivot.rotate_y(-evenement.relative.x * sensibilite)
		$Pivot/Bras.rotation.x = clampf(
			$Pivot/Bras.rotation.x - evenement.relative.y * sensibilite, deg_to_rad(-70), deg_to_rad(30))

func _physics_process(delta: float) -> void:
	tomber(delta)
	sauter()
	marcher(delta)
	move_and_slide()
	placer_repere()
	if global_position.y < limite_chute:
		revenir()

func tomber(delta: float) -> void:
	if is_on_floor():
		delai_sol = 0.12
	else:
		delai_sol -= delta
		velocity += get_gravity() * (1.6 if velocity.y < 0 else 1.0) * delta

func sauter() -> void:
	if Input.is_action_just_pressed("ui_accept") and delai_sol > 0:
		velocity.y = force_saut
		delai_sol = 0
	if Input.is_action_just_released("ui_accept") and velocity.y > 0:
		velocity.y *= 0.5

func marcher(delta: float) -> void:
	var fleches := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	var direction := Vector3(fleches.x, 0, fleches.y).rotated(Vector3.UP, $Pivot.rotation.y)
	var allure := vitesse_course if Input.is_action_pressed("courir") else vitesse
	velocity.x = move_toward(velocity.x, direction.x * allure, 40 * delta)
	velocity.z = move_toward(velocity.z, direction.z * allure, 40 * delta)
	if direction:
		var angle := atan2(-direction.x, -direction.z)
		$Modele.rotation.y = lerp_angle($Modele.rotation.y, angle, 10 * delta)

func placer_repere() -> void:
	$Repere.visible = $Rayon.is_colliding()
	if $Rayon.is_colliding():
		$Repere.global_position = $Rayon.get_collision_point() + Vector3.UP * 0.02

func revenir() -> void:
	global_position = point_de_retour
	velocity = Vector3.ZERO`],
          ["plateforme.gd", `extends AnimatableBody3D

@export var trajet: Vector3 = Vector3(0, 4, 0)
@export var duree: float = 5.0
@export var rotation_par_seconde: float = 0.0

var depart: Vector3
var temps: float = 0.0

func _ready() -> void:
	depart = position

func _physics_process(delta: float) -> void:
	temps += delta
	var place := depart + trajet * (1 - cos(temps * TAU / duree)) / 2
	transform = Transform3D(Basis(Vector3.UP, temps * rotation_par_seconde), place)`],
          ["parcours.gd", `extends Node3D

const FICHIER := "user://record_3d.cfg"

var temps: float = 0.0
var en_course: bool = false
var fini: bool = false

func _ready() -> void:
	$Arrivee.body_entered.connect(_sur_arrivee)
	$Interface/Chrono.text = "Record : %.2f s" % lire_record()

func _process(delta: float) -> void:
	if fini:
		return
	if not en_course:
		en_course = Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") != Vector2.ZERO
		return
	temps += delta
	$Interface/Chrono.text = "%.2f s" % temps

func _sur_arrivee(corps: Node3D) -> void:
	if fini or not corps is Heros:
		return
	fini = true
	if temps < lire_record():
		var fichier := ConfigFile.new()
		fichier.set_value("parcours", "record", temps)
		fichier.save(FICHIER)
		$Interface/Chrono.text = "Nouveau record : %.2f s !" % temps
	else:
		$Interface/Chrono.text = "Arrivée en %.2f s" % temps

func lire_record() -> float:
	var fichier := ConfigFile.new()
	fichier.load(FICHIER)
	return fichier.get_value("parcours", "record", 999.0)`]
        ],
        reussite: "Le parcours se termine en deux à trois minutes, et tu as envie de recommencer pour battre ton temps.",
        bonus: "Enregistre ta meilleure course et affiche un fantôme transparent à battre.",
        doc: ["Ton premier jeu 3D", "getting_started/first_3d_game/index"]
      }
    ]
  },
  {
    id: "physique-3d",
    parcours: "3d",
    titre: "Jouer avec la physique",
    resume: "Objets mobiles, interactions, portes et énigmes.",
    exercices: [
      {
        id: "caisses-3d",
        titre: "Renverser une pile de caisses",
        duree: 20,
        but: "Lancer une boule lourde dans un mur de caisses créé par le code.",
        notion: "Un RigidBody3D est déplacé par le moteur physique. Tu ne changes pas sa position : tu lui donnes une impulsion, et il réagit selon sa masse.",
        arbre: `Scene : Node3D, scene.gd
  Sol : StaticBody3D
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D
  Camera3D : Camera3D
  Soleil : DirectionalLight3D`,
        consignes: [
          "Écris une fonction qui crée un RigidBody3D, avec son image et sa forme.",
          "Construis un mur de cinq caisses sur quatre avec deux boucles.",
          "À l'appui sur Espace, crée une boule de 20 kg devant la caméra.",
          "Donne-lui une impulsion vers le mur.",
          "Compare une boule de 1 kg et une boule de 100 kg."
        ],
        indice: "apply_central_impulse() tient compte de la masse : multiplie la vitesse voulue par la masse.",
        solution: `extends Node3D

func _ready() -> void:
	for x in 5:
		for y in 4:
			creer_corps(BoxMesh.new(), BoxShape3D.new(), Vector3(x - 2, y + 0.5, -6), 1)

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		lancer()

func lancer() -> void:
	var boule := creer_corps(SphereMesh.new(), SphereShape3D.new(), Vector3(0, 2, 4), 20)
	boule.apply_central_impulse(Vector3(0, 1, -15) * boule.mass)

func creer_corps(image: Mesh, forme: Shape3D, ou: Vector3, masse: float) -> RigidBody3D:
	var corps := RigidBody3D.new()
	var visuel := MeshInstance3D.new()
	visuel.mesh = image
	var collision := CollisionShape3D.new()
	collision.shape = forme
	corps.add_child(visuel)
	corps.add_child(collision)
	corps.mass = masse
	corps.position = ou
	add_child(corps)
	return corps`,
        reussite: "Le mur tient debout tout seul, puis s'effondre de façon crédible.",
        doc: ["RigidBody3D", "classes/class_rigidbody3d"]
      },
      {
        id: "pousser-3d",
        titre: "Pousser des objets",
        duree: 25,
        but: "Permettre au héros de pousser les caisses légères, mais pas les lourdes.",
        notion: "Un CharacterBody3D ne pousse rien de lui-même. Après move_and_slide(), on parcourt ses contacts et on applique une impulsion aux objets touchés.",
        arbre: `Niveau : Node3D
  Sol : StaticBody3D
    CollisionShape3D : CollisionShape3D
  Heros : CharacterBody3D, heros.gd
    CollisionShape3D : CollisionShape3D
  Caisse : RigidBody3D
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Garde une copie de la vitesse voulue avant move_and_slide().",
          "Après le déplacement, regarde chaque collision.",
          "Si l'objet touché est un RigidBody3D, pousse-le dans le sens opposé à la normale.",
          "Ne pousse pas un objet sur lequel le héros est debout.",
          "Limite la force, puis teste avec des caisses de 5 et 500 kg."
        ],
        indice: "La normale pointe vers le héros : pousser veut dire aller dans la direction opposée, -normale. Si elle pointe vers le haut, le héros est au-dessus.",
        solution: `extends CharacterBody3D

@export var vitesse: float = 5.0
@export var force: float = 80.0

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	var fleches := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	velocity.x = fleches.x * vitesse
	velocity.z = fleches.y * vitesse
	move_and_slide()
	pousser(delta)

func pousser(delta: float) -> void:
	for i in get_slide_collision_count():
		var choc := get_slide_collision(i)
		var objet := choc.get_collider() as RigidBody3D
		if objet == null or choc.get_normal().y > 0.5:
			continue
		var direction := -choc.get_normal()
		if objet.linear_velocity.dot(direction) < vitesse * 0.6:
			objet.apply_central_impulse(direction * force * delta)`,
        reussite: "La caisse légère avance devant toi, la lourde ne bouge presque pas, et aucune ne s'envole.",
        doc: ["KinematicCollision3D", "classes/class_kinematiccollision3d"]
      },
      {
        id: "collecte-3d",
        titre: "Ramasser des cristaux",
        duree: 20,
        but: "Attirer les cristaux proches et les ramasser avec un joli effet.",
        notion: "Une Area3D détecte le héros. Deux distances donnent un effet agréable : le cristal est d'abord attiré, puis ramassé.",
        arbre: `Cristal : Area3D, cristal.gd
  Image : MeshInstance3D
  CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Crée une scène Cristal avec un matériau lumineux.",
          "Fais-le tourner et flotter avec sin().",
          "Quand un membre du groupe « heros » entre dans la zone, retiens-le comme cible.",
          "Approche le cristal de sa cible, de plus en plus vite.",
          "À moins de 0,5 mètre, émets un signal ramasse et supprime-le."
        ],
        indice: "Fais flotter l'image et pas l'Area3D, sinon le flottement et l'attraction se gênent.",
        solution: `extends Area3D

signal ramasse

var cible: Node3D
var elan: float = 0.0
var temps: float = 0.0

func _ready() -> void:
	body_entered.connect(_sur_entree)

func _physics_process(delta: float) -> void:
	temps += delta
	$Image.rotate_y(2 * delta)
	$Image.position.y = sin(temps * 2) * 0.15
	if cible == null:
		return
	elan += 20 * delta
	global_position = global_position.move_toward(cible.global_position, elan * delta)
	if global_position.distance_to(cible.global_position) < 0.5:
		ramasse.emit()
		queue_free()

func _sur_entree(corps: Node3D) -> void:
	if corps.is_in_group("heros"):
		cible = corps`,
        reussite: "Passer près d'un cristal suffit : il file vers toi et disparaît.",
        doc: ["Area3D", "classes/class_area3d"]
      },
      {
        id: "interagir-3d",
        titre: "Interagir avec ce qu'on regarde",
        duree: 30,
        but: "Afficher « E : ouvrir » devant un objet, et déclencher la bonne action.",
        notion: "Un rayon part de la caméra et trouve l'objet visé. Chaque objet interactif offre les mêmes deux méthodes, donc le joueur n'a pas besoin de connaître son type.",
        actions: ["interagir"],
        arbre: `Scene : Node3D
  Camera3D : Camera3D
    Rayon : RayCast3D, interaction.gd
  Aide : Label
  Levier : StaticBody3D, levier.gd
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Ajoute à la caméra un RayCast3D de 3 mètres vers l'avant.",
          "Crée un levier avec deux méthodes : texte_aide() et interagir().",
          "Si l'objet visé possède interagir(), affiche son texte d'aide.",
          "À l'appui sur « interagir », appelle sa méthode.",
          "Ajoute un deuxième objet très différent, sans modifier le script du rayon."
        ],
        indice: "has_method(\"interagir\") évite de tester chaque type d'objet. L'avant de la caméra est -z, donc target_position vaut Vector3(0, 0, -3).",
        fichiers: [
          ["interaction.gd", `extends RayCast3D

@export var aide: Label

func _ready() -> void:
	target_position = Vector3(0, 0, -3)
	if aide == null:
		aide = get_node("../../Aide")

func _physics_process(_delta: float) -> void:
	var objet := get_collider()
	var possible := objet != null and objet.has_method("interagir")
	aide.visible = possible
	if possible:
		aide.text = "E : " + objet.texte_aide()
		if Input.is_action_just_pressed("interagir"):
			objet.interagir()`],
          ["levier.gd", `extends StaticBody3D

signal bascule(actif: bool)

var actif: bool = false

func texte_aide() -> String:
	return "baisser le levier" if not actif else "relever le levier"

func interagir() -> void:
	actif = not actif
	$Image.rotation_degrees.x = 45 if actif else -45
	bascule.emit(actif)`]
        ],
        reussite: "Le texte change selon l'objet et son état, et disparaît quand tu regardes ailleurs.",
        doc: ["RayCast3D", "classes/class_raycast3d"]
      },
      {
        id: "porte-3d",
        titre: "Ouvrir une porte sur ses gonds",
        duree: 25,
        but: "Animer une porte qui s'ouvre toujours du côté opposé au joueur.",
        notion: "Le pivot est placé sur les gonds, et la porte est décalée. Le produit scalaire dot() indique de quel côté se trouve le joueur.",
        arbre: `Porte : Node3D, porte.gd
  Battant : AnimatableBody3D
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Place l'origine de la scène sur les gonds et décale l'image et la forme du Battant.",
          "Écris basculer(), qui reçoit la position du joueur.",
          "Calcule de quel côté il se trouve avec dot().",
          "Anime la rotation du Battant à 90 ou -90 degrés avec un Tween.",
          "Referme la porte au deuxième appel, et ignore les appels pendant l'animation."
        ],
        indice: "global_basis.z est la direction vers laquelle la porte fait face. dot() est positif quand le joueur se trouve de ce côté.",
        solution: `extends Node3D

var ouverte: bool = false
var tween: Tween

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		basculer(global_position + Vector3(0, 0, 2))

func basculer(joueur: Vector3) -> void:
	if tween and tween.is_running():
		return
	ouverte = not ouverte
	var cote := signf(global_basis.z.dot(joueur - global_position))
	var angle := PI / 2 * cote if ouverte else 0.0
	tween = create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tween.tween_property($Battant, "rotation:y", angle, 0.6)`,
        reussite: "La porte ne te frappe jamais au visage, et marteler la touche ne la casse pas.",
        doc: ["Tween", "classes/class_tween"]
      },
      {
        id: "saisir-objet",
        titre: "Attraper et lancer des objets",
        duree: 35,
        but: "Porter une caisse devant soi, la poser ou la lancer.",
        notion: "L'objet porté reste physique : on lui donne une vitesse qui l'attire vers un point devant la caméra. Il est donc encore arrêté par les murs.",
        actions: ["interagir", "tirer"],
        arbre: `Scene : Node3D
  Camera3D : Camera3D, main.gd
    Rayon : RayCast3D
    Prise : Marker3D
  Caisse : RigidBody3D
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Place un Marker3D nommé Prise à 2 mètres devant la caméra.",
          "Avec « interagir », attrape le RigidBody3D visé, ou pose celui que tu portes.",
          "À chaque pas physique, donne-lui une vitesse vers la Prise.",
          "Lâche l'objet s'il reste coincé à plus de 3 mètres.",
          "Avec « tirer », lance-le vers l'avant."
        ],
        indice: "Vitesse = (Prise - objet) × 12 donne un suivi rapide sans à-coups. Coupe la gravité de l'objet tant qu'il est porté.",
        solution: `extends Camera3D

@export var force_lancer: float = 12.0

var objet: RigidBody3D

func _ready() -> void:
	$Rayon.target_position = Vector3(0, 0, -3)
	$Prise.position = Vector3(0, 0, -2)

func _physics_process(_delta: float) -> void:
	if Input.is_action_just_pressed("interagir"):
		if objet:
			lacher()
		else:
			attraper($Rayon.get_collider() as RigidBody3D)
	if objet == null:
		return
	var ecart: Vector3 = $Prise.global_position - objet.global_position
	objet.linear_velocity = ecart * 12
	if ecart.length() > 3:
		lacher()
	elif Input.is_action_just_pressed("tirer"):
		var lance := objet
		lacher()
		lance.linear_velocity = -global_basis.z * force_lancer

func attraper(cible: RigidBody3D) -> void:
	if cible:
		objet = cible
		objet.gravity_scale = 0
		objet.angular_damp = 5

func lacher() -> void:
	objet.gravity_scale = 1
	objet.angular_damp = 0
	objet = null`,
        reussite: "Tu empiles trois caisses proprement, puis tu lances la quatrième dessus.",
        doc: ["RigidBody3D", "classes/class_rigidbody3d"]
      },
      {
        id: "explosion-3d",
        titre: "Créer une explosion",
        duree: 25,
        but: "Projeter les objets autour d'un point, plus fort quand ils sont proches.",
        notion: "On peut interroger le moteur physique directement, sans nœud : ici, on lui demande tous les corps contenus dans une sphère.",
        arbre: `Scene : Node3D, scene.gd
  Sol : StaticBody3D
    CollisionShape3D : CollisionShape3D
  Caisse : RigidBody3D
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Écris exploser(), qui reçoit un point, un rayon et une force.",
          "Demande tous les corps dans la sphère avec intersect_shape().",
          "Pour chaque RigidBody3D, calcule la direction qui s'éloigne du centre.",
          "Diminue la force avec la distance.",
          "Ajoute un peu de force vers le haut, plus spectaculaire."
        ],
        indice: "get_world_3d().direct_space_state donne accès au moteur. À utiliser seulement dans _physics_process() ou une fonction appelée par lui.",
        solution: `extends Node3D

func _physics_process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		exploser(Vector3.ZERO, 6, 15)

func exploser(centre: Vector3, rayon: float, force: float) -> void:
	var sphere := SphereShape3D.new()
	sphere.radius = rayon
	var question := PhysicsShapeQueryParameters3D.new()
	question.shape = sphere
	question.transform.origin = centre
	for resultat in get_world_3d().direct_space_state.intersect_shape(question):
		var corps := resultat.collider as RigidBody3D
		if corps == null:
			continue
		var ecart := corps.global_position - centre
		var puissance := force * clampf(1 - ecart.length() / rayon, 0, 1)
		corps.apply_central_impulse((ecart.normalized() + Vector3.UP * 0.5) * puissance * corps.mass)`,
        reussite: "Les objets proches volent loin, les objets éloignés bougent à peine.",
        doc: ["Lancer de rayons et requêtes", "tutorials/physics/ray-casting"]
      },
      {
        id: "projet-enigmes",
        projet: true,
        titre: "Le temple des énigmes",
        duree: 240,
        but: "Construire un temple où caisses, plaques, leviers et portes forment des énigmes.",
        notion: "Chaque mécanisme émet un signal ou l'écoute. Une porte peut donc dépendre d'une plaque, d'un levier ou des deux, sans code spécial.",
        actions: ["courir", "interagir"],
        arbre: `Temple : Node3D, temple.gd
  Sol : StaticBody3D
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D
  Heros : heros.tscn
  Caisse : RigidBody3D
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D
  Plaque : plaque.tscn
  Levier : levier.tscn
  Porte : porte.tscn
  Cristal : cristal.tscn
  Soleil : DirectionalLight3D
  Interface : CanvasLayer
    Message : Label

Plaque : Area3D, plaque.gd
  Image : MeshInstance3D
  CollisionShape3D : CollisionShape3D

Levier : StaticBody3D, levier.gd
  Image : MeshInstance3D
  CollisionShape3D : CollisionShape3D

Porte : AnimatableBody3D, porte.gd
  Image : MeshInstance3D
  CollisionShape3D : CollisionShape3D

Cristal : Area3D, cristal.gd
  Image : MeshInstance3D
  CollisionShape3D : CollisionShape3D`,
        consignes: [
          "Reprends le héros du parcours dans les nuages, et permets-lui de pousser les caisses.",
          "Fais interagir le héros avec l'objet interactif le plus proche.",
          "Crée une plaque qui s'enfonce sous une caisse ou sous le héros, et se relève ensuite.",
          "Crée une porte qui s'ouvre quand tous ses mécanismes sont actifs.",
          "Construis une première salle qui explique la plaque, sans aucun texte.",
          "Construis trois autres salles : un levier, une plateforme mobile, puis un mélange de tout.",
          "Ajoute un cristal dans chaque salle, dont un bien caché.",
          "Ajoute une torche, une ambiance sombre et des matériaux de pierre.",
          "Vérifie qu'aucune caisse ne peut rester coincée, et ajoute un levier qui la remet en place."
        ],
        indice: "Une bonne énigme montre d'abord le but, puis l'obstacle. Si un testeur reste bloqué plus de trois minutes, ajoute un indice visuel et pas un texte.",
        fichiers: [
          ["heros.gd", `class_name Heros
extends CharacterBody3D

@export var vitesse: float = 5.0
@export var vitesse_course: float = 8.0
@export var force_saut: float = 6.5
@export var sensibilite: float = 0.003
@export var limite_chute: float = -20.0
@export var force_poussee: float = 80.0

var delai_sol: float = 0.0
var point_de_retour: Vector3

func _ready() -> void:
	point_de_retour = global_position
	$Repere.top_level = true
	$Rayon.target_position = Vector3(0, -20, 0)
	$Pivot/Bras.add_excluded_object(get_rid())
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _unhandled_input(evenement: InputEvent) -> void:
	if evenement is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		$Pivot.rotate_y(-evenement.relative.x * sensibilite)
		$Pivot/Bras.rotation.x = clampf(
			$Pivot/Bras.rotation.x - evenement.relative.y * sensibilite, deg_to_rad(-70), deg_to_rad(30))
	elif evenement.is_action_pressed("interagir"):
		interagir()

func _physics_process(delta: float) -> void:
	tomber(delta)
	sauter()
	marcher(delta)
	move_and_slide()
	pousser(delta)
	placer_repere()
	if global_position.y < limite_chute:
		revenir()

func tomber(delta: float) -> void:
	if is_on_floor():
		delai_sol = 0.12
	else:
		delai_sol -= delta
		velocity += get_gravity() * (1.6 if velocity.y < 0 else 1.0) * delta

func sauter() -> void:
	if Input.is_action_just_pressed("ui_accept") and delai_sol > 0:
		velocity.y = force_saut
		delai_sol = 0
	if Input.is_action_just_released("ui_accept") and velocity.y > 0:
		velocity.y *= 0.5

func marcher(delta: float) -> void:
	var fleches := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	var direction := Vector3(fleches.x, 0, fleches.y).rotated(Vector3.UP, $Pivot.rotation.y)
	var allure := vitesse_course if Input.is_action_pressed("courir") else vitesse
	velocity.x = move_toward(velocity.x, direction.x * allure, 40 * delta)
	velocity.z = move_toward(velocity.z, direction.z * allure, 40 * delta)
	if direction:
		var angle := atan2(-direction.x, -direction.z)
		$Modele.rotation.y = lerp_angle($Modele.rotation.y, angle, 10 * delta)

func pousser(delta: float) -> void:
	for i in get_slide_collision_count():
		var choc := get_slide_collision(i)
		var objet := choc.get_collider() as RigidBody3D
		if objet == null or choc.get_normal().y > 0.5:
			continue
		var direction := -choc.get_normal()
		if objet.linear_velocity.dot(direction) < vitesse * 0.6:
			objet.apply_central_impulse(direction * force_poussee * delta)

# Cherche l'objet interactif le plus proche, à moins de 2,5 mètres.
func interagir() -> void:
	var meilleur: Node3D = null
	var distance := 2.5
	for objet: Node3D in get_tree().get_nodes_in_group("interactif"):
		var ecart := global_position.distance_to(objet.global_position)
		if ecart < distance:
			meilleur = objet
			distance = ecart
	if meilleur:
		meilleur.interagir()

func placer_repere() -> void:
	$Repere.visible = $Rayon.is_colliding()
	if $Rayon.is_colliding():
		$Repere.global_position = $Rayon.get_collision_point() + Vector3.UP * 0.02

func revenir() -> void:
	global_position = point_de_retour
	velocity = Vector3.ZERO`],
          ["plaque.gd", `extends Area3D

signal bascule(actif: bool)

var actif: bool = false

func _ready() -> void:
	body_entered.connect(_verifier)
	body_exited.connect(_verifier)

func _verifier(_corps: Node3D) -> void:
	var occupee := false
	for corps in get_overlapping_bodies():
		if corps is RigidBody3D or corps is Heros:
			occupee = true
	if occupee == actif:
		return
	actif = occupee
	$Image.position.y = -0.08 if actif else 0.0
	bascule.emit(actif)`],
          ["levier.gd", `extends StaticBody3D

signal bascule(actif: bool)

var actif: bool = false

func _ready() -> void:
	add_to_group("interactif")

func interagir() -> void:
	actif = not actif
	$Image.rotation_degrees.x = 45 if actif else -45
	bascule.emit(actif)`],
          ["porte.gd", `extends AnimatableBody3D

# Tous ces mécanismes doivent être actifs pour ouvrir la porte.
@export var mecanismes: Array[Node3D] = []

var ouverte: bool = false
var hauteur: float
var tween: Tween

func _ready() -> void:
	hauteur = position.y
	for mecanisme in mecanismes:
		mecanisme.bascule.connect(func(_actif: bool) -> void: verifier())

func verifier() -> void:
	var voulue := mecanismes.all(func(mecanisme: Node3D) -> bool: return mecanisme.actif)
	if voulue == ouverte:
		return
	ouverte = voulue
	if tween:
		tween.kill()
	tween = create_tween().set_process_mode(Tween.TWEEN_PROCESS_PHYSICS)
	tween.tween_property(self, "position:y", hauteur + (3.0 if ouverte else 0.0), 0.8)`],
          ["cristal.gd", `extends Area3D

signal ramasse

var cible: Node3D
var elan: float = 0.0
var temps: float = 0.0

func _ready() -> void:
	add_to_group("cristaux")
	body_entered.connect(_sur_entree)

func _physics_process(delta: float) -> void:
	temps += delta
	$Image.rotate_y(2 * delta)
	$Image.position.y = sin(temps * 2) * 0.15
	if cible == null:
		return
	elan += 20 * delta
	global_position = global_position.move_toward(cible.global_position, elan * delta)
	if global_position.distance_to(cible.global_position) < 0.5:
		ramasse.emit()
		queue_free()

func _sur_entree(corps: Node3D) -> void:
	if corps is Heros:
		cible = corps`],
          ["temple.gd", `extends Node3D

var ramasses: int = 0
var total: int = 0

func _ready() -> void:
	for cristal in get_tree().get_nodes_in_group("cristaux"):
		total += 1
		cristal.ramasse.connect(_sur_cristal)
	afficher()

func _sur_cristal() -> void:
	ramasses += 1
	afficher()

func afficher() -> void:
	$Interface/Message.text = "Cristaux : %s sur %s" % [ramasses, total]`]
        ],
        reussite: "Les quatre salles se résolvent sans explication, et aucune erreur du joueur ne bloque la partie.",
        bonus: "Ajoute une énigme facultative qui demande de lancer un objet.",
        doc: ["Signaux", "getting_started/step_by_step/signals"]
      }
    ]
  },
  {
    id: "animation-3d",
    parcours: "3d",
    titre: "Donner vie aux personnages",
    resume: "Modèles importés, animations, particules, sons et shaders.",
    exercices: [
      {
        id: "importer-modele",
        titre: "Importer un personnage",
        duree: 30,
        but: "Remplacer la capsule par un vrai personnage animé.",
        notion: "Le format glTF (.glb) contient le modèle, ses matériaux, son squelette et ses animations. Godot le transforme en scène dès que tu le déposes dans le projet.",
        consignes: [
          "Télécharge un personnage animé gratuit au format .glb, par exemple sur kenney.nl ou quaternius.com, et lis sa licence.",
          "Dépose-le dans ton projet et ouvre-le pour voir son squelette et son AnimationPlayer.",
          "Dans les réglages d'import, mets les animations de marche et de repos en boucle.",
          "Place le modèle dans le nœud Modele de ton héros.",
          "Vérifie sa taille, environ 1,80 mètre, et son sens : il doit regarder vers -z."
        ],
        indice: "S'il marche à reculons, tourne le modèle de 180 degrés à l'intérieur de Modele. N'agrandis pas le CharacterBody3D : règle plutôt Root Scale dans l'import.",
        reussite: "Ton personnage a les pieds au sol, la bonne taille, et regarde là où il va.",
        doc: ["Importer des scènes 3D", "tutorials/assets_pipeline/importing_3d_scenes/index"]
      },
      {
        id: "jouer-animations-3d",
        titre: "Enchaîner les animations",
        duree: 25,
        but: "Passer du repos à la marche, à la course et au saut sans à-coups.",
        notion: "AnimationPlayer peut mélanger deux animations pendant un court instant. La vitesse de lecture suit la vitesse réelle, pour que les pieds ne glissent pas.",
        arbre: `Heros : CharacterBody3D, heros.gd
  CollisionShape3D : CollisionShape3D
  AnimationPlayer : AnimationPlayer`,
        consignes: [
          "Écris une fonction qui choisit le nom de l'animation selon l'état du héros.",
          "Joue-la avec un fondu de 0,2 seconde.",
          "Adapte speed_scale à la vitesse au sol.",
          "Fais comme si l'animation manquante était « repos », au lieu de planter.",
          "Règle les seuils entre marche et course en regardant les pieds."
        ],
        indice: "play(nom, 0.2) fait un fondu de 0,2 seconde. Remets speed_scale à 1 pour le repos et le saut.",
        solution: `extends CharacterBody3D

@export var vitesse_marche: float = 3.0

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	elif Input.is_action_just_pressed("ui_accept"):
		velocity.y = 6
	velocity.z = Input.get_axis("ui_up", "ui_down") * 6
	move_and_slide()
	animer()

func animer() -> void:
	var allure := Vector2(velocity.x, velocity.z).length()
	var nom := choisir(allure)
	if not $AnimationPlayer.has_animation(nom):
		nom = "repos"
	if $AnimationPlayer.has_animation(nom):
		$AnimationPlayer.play(nom, 0.2)
	$AnimationPlayer.speed_scale = allure / vitesse_marche if nom == "marche" else 1.0

func choisir(allure: float) -> String:
	if not is_on_floor():
		return "saut"
	if allure < 0.2:
		return "repos"
	return "marche" if allure < vitesse_marche * 1.5 else "course"`,
        reussite: "Les transitions sont fluides, et les pieds semblent accrocher le sol.",
        doc: ["AnimationPlayer", "classes/class_animationplayer"]
      },
      {
        id: "arbre-animation",
        titre: "Mélanger les animations",
        duree: 40,
        but: "Attaquer avec les bras tout en continuant de courir avec les jambes.",
        notion: "Un AnimationTree combine plusieurs animations en même temps. Un nœud OneShot joue une action par-dessus, et un filtre limite son effet à certains os.",
        consignes: [
          "Ajoute un AnimationTree et relie-le à ton AnimationPlayer.",
          "Crée un BlendTree, avec un BlendSpace1D pour repos, marche et course.",
          "Règle sa position depuis le code avec la vitesse du héros.",
          "Ajoute un nœud OneShot avec une animation d'attaque.",
          "Active son filtre et ne garde que les os du haut du corps.",
          "Déclenche l'attaque pendant la course et observe les jambes."
        ],
        indice: "Passe la souris sur une propriété de l'AnimationTree pour lire son chemin, par exemple parameters/OneShot/request. On la change avec $AnimationTree.set(chemin, valeur).",
        reussite: "Le héros frappe sans arrêter de courir, et revient naturellement à sa course.",
        doc: ["Utiliser AnimationTree", "tutorials/animation/animation_tree"]
      },
      {
        id: "animation-procedurale",
        titre: "Animer sans animation",
        duree: 25,
        but: "Donner du caractère à un personnage avec seulement quelques formules.",
        notion: "S'étirer en sautant, s'écraser à l'atterrissage et pencher dans les virages : ces petits mouvements calculés rendent un personnage bien plus vivant.",
        arbre: `Heros : CharacterBody3D, heros.gd
  CollisionShape3D : CollisionShape3D
  Modele : Node3D
    Image : MeshInstance3D`,
        consignes: [
          "Étire le modèle en hauteur selon la vitesse verticale.",
          "Compense la largeur pour que le volume paraisse constant.",
          "Écrase le modèle à l'atterrissage, puis laisse-le revenir.",
          "Penche-le vers l'avant selon sa vitesse.",
          "Compare avec et sans ces effets, sur le même parcours."
        ],
        indice: "Si la hauteur est multipliée par h, multiplie la largeur par 1 / √h. Pour l'atterrissage, compare is_on_floor() avant et après move_and_slide().",
        solution: `extends CharacterBody3D

var etirement: float = 1.0

func _physics_process(delta: float) -> void:
	var etait_en_l_air := not is_on_floor()
	if etait_en_l_air:
		velocity += get_gravity() * delta
	elif Input.is_action_just_pressed("ui_accept"):
		velocity.y = 6
	velocity.z = Input.get_axis("ui_up", "ui_down") * 6
	move_and_slide()
	if etait_en_l_air and is_on_floor():
		etirement = 0.6
	var voulu := 1 + absf(velocity.y) * 0.04
	etirement = lerpf(etirement, voulu, 1 - exp(-12 * delta))
	var largeur := 1 / sqrt(etirement)
	$Modele.scale = Vector3(largeur, etirement, largeur)
	$Modele.rotation.x = lerpf($Modele.rotation.x, velocity.z * 0.04, 1 - exp(-8 * delta))`,
        reussite: "Même une simple capsule paraît vivante, et l'effet reste discret.",
        doc: ["Interpolation", "tutorials/math/interpolation"]
      },
      {
        id: "particules-3d",
        titre: "Ajouter poussière et étincelles",
        duree: 25,
        but: "Créer de la poussière sous les pieds et une gerbe d'étincelles à la demande.",
        notion: "En 3D, chaque particule est une petite forme. Un matériau en mode Billboard la garde tournée vers la caméra.",
        arbre: `Scene : Node3D, scene.gd
  Poussiere : CPUParticles3D

Etincelles : CPUParticles3D, etincelles.gd`,
        consignes: [
          "Crée un émetteur de poussière et règle sa forme, sa durée de vie et sa taille.",
          "Active-le seulement quand le héros court au sol.",
          "Crée une scène Etincelles en mode One Shot, qui se supprime toute seule.",
          "Donne-lui une couleur lumineuse et une forte gravité.",
          "Déclenche les étincelles quand deux objets se cognent fort."
        ],
        indice: "Le signal finished indique que toutes les particules ont disparu. Sans mesh, un émetteur n'affiche rien : donne-lui un petit SphereMesh ou un QuadMesh.",
        fichiers: [
          ["etincelles.gd", `extends CPUParticles3D

func _ready() -> void:
	var forme := SphereMesh.new()
	forme.radius = 0.03
	forme.height = 0.06
	var materiau := StandardMaterial3D.new()
	materiau.emission_enabled = true
	materiau.emission = Color.ORANGE
	materiau.emission_energy_multiplier = 4
	forme.material = materiau
	mesh = forme
	amount = 30
	lifetime = 0.5
	one_shot = true
	explosiveness = 1.0
	spread = 180.0
	initial_velocity_min = 3.0
	initial_velocity_max = 7.0
	finished.connect(queue_free)
	# restart() efface ce qui a commencé avant ces réglages.
	restart()`],
          ["scene.gd", `extends Node3D

const ETINCELLES := preload("res://etincelles.tscn")

func _process(_delta: float) -> void:
	$Poussiere.emitting = Input.is_action_pressed("ui_up")
	if Input.is_action_just_pressed("ui_accept"):
		faire_des_etincelles(Vector3(0, 1, 0))

func faire_des_etincelles(ou: Vector3) -> void:
	var etincelles := ETINCELLES.instantiate()
	etincelles.position = ou
	add_child(etincelles)`]
        ],
        reussite: "La poussière s'arrête en même temps que le héros, et les étincelles ne s'accumulent pas dans la scène.",
        doc: ["CPUParticles3D", "classes/class_cpuparticles3d"]
      },
      {
        id: "sons-3d",
        titre: "Placer les sons dans l'espace",
        duree: 25,
        but: "Entendre d'où viennent les sons, et varier les bruits de pas.",
        notion: "AudioStreamPlayer3D baisse avec la distance et passe d'une oreille à l'autre. Varier légèrement la hauteur évite l'effet répétitif.",
        arbre: `Heros : CharacterBody3D, heros.gd
  CollisionShape3D : CollisionShape3D
  Pas : AudioStreamPlayer3D`,
        consignes: [
          "Ajoute un AudioStreamPlayer3D sur une cascade ou un feu, et règle Max Distance.",
          "Ajoute au héros un lecteur nommé Pas, avec une liste de sons.",
          "Joue un pas tous les 2 mètres parcourus, et non toutes les x secondes.",
          "Choisis un son au hasard et change un peu sa hauteur.",
          "Ferme les yeux et retrouve la cascade uniquement à l'oreille."
        ],
        indice: "Additionne la distance parcourue à chaque pas physique. pitch_scale entre 0.9 et 1.1 suffit : au-delà, le son paraît faux.",
        solution: `extends CharacterBody3D

signal pas_fait

@export var sons: Array[AudioStream] = []
@export var longueur_de_pas: float = 2.0

var distance: float = 0.0

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	velocity.z = Input.get_axis("ui_up", "ui_down") * 6
	move_and_slide()
	if is_on_floor():
		distance += Vector2(velocity.x, velocity.z).length() * delta
	if distance > longueur_de_pas:
		distance = 0
		jouer_pas()

func jouer_pas() -> void:
	pas_fait.emit()
	if sons.is_empty():
		return
	$Pas.stream = sons.pick_random()
	$Pas.pitch_scale = randf_range(0.9, 1.1)
	$Pas.play()`,
        reussite: "Les pas suivent la vitesse du héros, et tu devines la direction de la cascade.",
        doc: ["AudioStreamPlayer3D", "classes/class_audiostreamplayer3d"]
      },
      {
        id: "eau-shader",
        titre: "Créer de l'eau avec un shader",
        duree: 40,
        but: "Animer une surface avec des vagues, des reflets et une couleur selon la hauteur.",
        notion: "En 3D, vertex() déplace les points de la forme et fragment() calcule la couleur. Une variable varying transmet une valeur de l'un à l'autre.",
        arbre: `Eau : MeshInstance3D, eau.gd`,
        consignes: [
          "Crée un PlaneMesh de 20 mètres, avec 64 subdivisions dans chaque sens.",
          "Écris un shader de type spatial qui élève les points avec deux sinusoïdes.",
          "Passe la hauteur à fragment() avec un varying.",
          "Mélange deux couleurs selon cette hauteur.",
          "Baisse ROUGHNESS et ajoute un peu de transparence.",
          "Calcule la même vague en GDScript pour y faire flotter une caisse."
        ],
        indice: "Sans subdivisions, le plan n'a que quatre points et ne peut pas onduler. TIME est le temps écoulé, mais côté GDScript il faut envoyer ton propre temps au shader pour que les deux restent identiques.",
        fichiers: [
          ["eau.gdshader", `shader_type spatial;

uniform float temps = 0.0;
uniform float hauteur = 0.25;
uniform vec3 creux : source_color = vec3(0.02, 0.2, 0.35);
uniform vec3 crete : source_color = vec3(0.4, 0.8, 0.85);

varying float vague;

void vertex() {
	vague = sin(VERTEX.x * 0.8 + temps) * 0.5 + sin(VERTEX.z * 1.1 + temps * 1.3) * 0.5;
	VERTEX.y += vague * hauteur;
}

void fragment() {
	ALBEDO = mix(creux, crete, vague * 0.5 + 0.5);
	ROUGHNESS = 0.1;
	ALPHA = 0.85;
}`],
          ["eau.gd", `extends MeshInstance3D

@export var hauteur: float = 0.25

var temps: float = 0.0
var materiau := ShaderMaterial.new()

func _ready() -> void:
	var plan := PlaneMesh.new()
	plan.size = Vector2(20, 20)
	plan.subdivide_width = 64
	plan.subdivide_depth = 64
	mesh = plan
	materiau.shader = preload("res://eau.gdshader")
	materiau.set_shader_parameter("hauteur", hauteur)
	material_override = materiau

func _process(delta: float) -> void:
	temps += delta
	materiau.set_shader_parameter("temps", temps)

# Même calcul que dans le shader, pour faire flotter des objets.
func hauteur_en(x: float, z: float) -> float:
	var vague := sin(x * 0.8 + temps) * 0.5 + sin(z * 1.1 + temps * 1.3) * 0.5
	return position.y + vague * hauteur`]
        ],
        reussite: "L'eau ondule, brille au soleil, et une caisse flotte exactement sur les vagues.",
        doc: ["Ton premier shader 3D", "tutorials/shaders/your_first_shader/your_first_3d_shader"]
      },
      {
        id: "projet-heros-anime",
        projet: true,
        titre: "Un héros vivant dans une vallée",
        duree: 240,
        but: "Habiller ton jeu : un héros animé, une vallée avec un lac, des effets et une ambiance sonore.",
        notion: "L'apparence est séparée des règles. Le script Apparence observe le héros et ne modifie jamais ses déplacements : tu peux donc changer de personnage sans risque.",
        actions: ["courir", "interagir"],
        arbre: `Vallee : Node3D
  Sol : StaticBody3D
    Image : MeshInstance3D
    CollisionShape3D : CollisionShape3D
  Eau : MeshInstance3D, eau.gd
  Bouchon : Node3D, flotteur.gd
    Image : MeshInstance3D
  Heros : heros.tscn
  Soleil : DirectionalLight3D
  WorldEnvironment : WorldEnvironment

Heros : CharacterBody3D, heros.gd, groupe heros
  CollisionShape3D : CollisionShape3D
  Modele : Node3D, apparence.gd
    Image : MeshInstance3D
    AnimationPlayer : AnimationPlayer
    Poussiere : CPUParticles3D
    Pas : AudioStreamPlayer3D
  Rayon : RayCast3D
  Repere : MeshInstance3D
  Pivot : Node3D
    Bras : SpringArm3D
      Camera3D : Camera3D`,
        consignes: [
          "Remplace la capsule du héros par un personnage importé, sans toucher à heros.gd.",
          "Crée apparence.gd sur le nœud Modele : animations, étirement, poussière et bruits de pas.",
          "Ajoute un AnimationTree si tu veux mélanger une action et la course.",
          "Construis une vallée avec un lac, et utilise ton shader d'eau.",
          "Fais flotter des objets sur le lac.",
          "Ajoute des sons placés dans l'espace : cascade, vent, oiseaux et feu.",
          "Règle l'environnement pour deux moments de la journée.",
          "Relie la vallée au temple des énigmes, et remplace ses formes par de vrais modèles.",
          "Fais une vidéo de trente secondes de ton jeu et regarde-la d'un œil critique."
        ],
        indice: "Prends tous tes modèles dans le même pack, ou au moins dans le même style. Un ensemble simple et cohérent paraît plus soigné que des modèles détaillés mal assortis.",
        fichiers: [
          ["apparence.gd", `extends Node3D

@export var sons_de_pas: Array[AudioStream] = []
@export var longueur_de_pas: float = 2.0

var etirement: float = 1.0
var distance: float = 0.0
var etait_au_sol: bool = true

@onready var heros: Heros = get_parent()

func _physics_process(delta: float) -> void:
	var au_sol := heros.is_on_floor()
	var allure := Vector2(heros.velocity.x, heros.velocity.z).length()
	jouer_animation(au_sol, allure)
	etirer(au_sol, delta)
	$Poussiere.emitting = au_sol and allure > heros.vitesse + 0.5
	if au_sol:
		distance += allure * delta
	if distance > longueur_de_pas:
		distance = 0
		jouer_pas()
	etait_au_sol = au_sol

func jouer_animation(au_sol: bool, allure: float) -> void:
	var nom := "repos"
	if not au_sol:
		nom = "saut"
	elif allure > heros.vitesse + 0.5:
		nom = "course"
	elif allure > 0.2:
		nom = "marche"
	if $AnimationPlayer.has_animation(nom):
		$AnimationPlayer.play(nom, 0.2)

func etirer(au_sol: bool, delta: float) -> void:
	if au_sol and not etait_au_sol:
		etirement = 0.7
	var voulu := 1.0 if au_sol else 1 + absf(heros.velocity.y) * 0.03
	etirement = lerpf(etirement, voulu, 1 - exp(-12 * delta))
	var largeur := 1 / sqrt(etirement)
	scale = Vector3(largeur, etirement, largeur)

func jouer_pas() -> void:
	if sons_de_pas.is_empty():
		return
	$Pas.stream = sons_de_pas.pick_random()
	$Pas.pitch_scale = randf_range(0.9, 1.1)
	$Pas.play()`],
          ["flotteur.gd", `extends Node3D

@export var eau: MeshInstance3D

func _ready() -> void:
	if eau == null:
		eau = get_parent().get_node("Eau")

func _process(_delta: float) -> void:
	position.y = eau.hauteur_en(position.x - eau.position.x, position.z - eau.position.z)`],
          ["eau.gdshader", `shader_type spatial;

uniform float temps = 0.0;
uniform float hauteur = 0.25;
uniform vec3 creux : source_color = vec3(0.02, 0.2, 0.35);
uniform vec3 crete : source_color = vec3(0.4, 0.8, 0.85);

varying float vague;

void vertex() {
	vague = sin(VERTEX.x * 0.8 + temps) * 0.5 + sin(VERTEX.z * 1.1 + temps * 1.3) * 0.5;
	VERTEX.y += vague * hauteur;
}

void fragment() {
	ALBEDO = mix(creux, crete, vague * 0.5 + 0.5);
	ROUGHNESS = 0.1;
	ALPHA = 0.85;
}`],
          ["eau.gd", `extends MeshInstance3D

@export var hauteur: float = 0.25
@export var taille: float = 40.0

var temps: float = 0.0
var materiau := ShaderMaterial.new()

func _ready() -> void:
	var plan := PlaneMesh.new()
	plan.size = Vector2(taille, taille)
	plan.subdivide_width = 64
	plan.subdivide_depth = 64
	mesh = plan
	materiau.shader = preload("res://eau.gdshader")
	materiau.set_shader_parameter("hauteur", hauteur)
	material_override = materiau

func _process(delta: float) -> void:
	temps += delta
	materiau.set_shader_parameter("temps", temps)

func hauteur_en(x: float, z: float) -> float:
	var vague := sin(x * 0.8 + temps) * 0.5 + sin(z * 1.1 + temps * 1.3) * 0.5
	return position.y + vague * hauteur`]
        ],
        reussite: "La vidéo donne envie de jouer, et changer de personnage ne demande aucune modification du héros.",
        bonus: "Ajoute des animaux qui s'enfuient quand le héros court près d'eux.",
        doc: ["AnimationTree", "classes/class_animationtree"]
      }
    ]
  }
);
