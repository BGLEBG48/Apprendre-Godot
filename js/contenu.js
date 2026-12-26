// Tout le contenu du parcours est ici.
// Pour ajouter un exercice, copie un bloc { id, titre, ... } dans la bonne étape.
// Ne change jamais l'id d'un exercice existant : la progression enregistrée s'appuie dessus.

const ETAPES = [
  {
    id: "editeur",
    titre: "Découvrir l'éditeur",
    resume: "Créer un projet, poser un nœud, lancer une scène.",
    exercices: [
      {
        id: "premier-projet",
        titre: "Afficher ta première image",
        duree: 10,
        but: "Créer un projet Godot et voir une image s'afficher quand tu lances le jeu.",
        notion: "Un jeu Godot est fait de scènes, et une scène est un arbre de nœuds. Chaque nœud a un rôle : Sprite2D, par exemple, affiche une image.",
        consignes: [
          "Ouvre Godot et crée un nouveau projet dans un dossier vide.",
          "Dans le panneau Scène, choisis « Scène 2D » comme nœud racine.",
          "Ajoute un nœud enfant de type Sprite2D avec le bouton +.",
          "Fais glisser le fichier icon.svg depuis le Système de fichiers vers la propriété Texture de l'inspecteur.",
          "Déplace l'image vers le milieu du cadre bleu, enregistre la scène, puis lance-la."
        ],
        indice: "Si l'image est coupée dans un coin, c'est que sa position vaut (0, 0) : c'est le coin en haut à gauche de l'écran.",
        reussite: "Une fenêtre s'ouvre et l'icône de Godot est visible en entier.",
        doc: ["Sprite2D", "classes/class_sprite2d"]
      },
      {
        id: "premier-script",
        titre: "Dire bonjour avec un script",
        duree: 5,
        but: "Attacher un script à un nœud et afficher un message dans la console.",
        notion: "Un script donne un comportement à un nœud. Godot appelle la fonction _ready() une seule fois, quand le nœud est prêt.",
        consignes: [
          "Sélectionne le nœud racine de ta scène.",
          "Clique sur le bouton « Attacher un script » et garde le langage GDScript.",
          "Dans la fonction _ready(), affiche le message de ton choix avec print().",
          "Lance la scène et regarde le panneau Sortie en bas de l'éditeur."
        ],
        indice: "Le texte se met entre guillemets, et la ligne sous func doit être décalée d'une tabulation.",
        solution: `extends Node2D

func _ready() -> void:
	print("Bonjour Godot !")`,
        reussite: "Ton message apparaît une fois dans le panneau Sortie.",
        doc: ["Node", "classes/class_node"]
      }
    ]
  },
  {
    id: "gdscript",
    titre: "Les bases de GDScript",
    resume: "Variables, fonctions, conditions et boucles.",
    exercices: [
      {
        id: "variables",
        titre: "Créer la fiche d'un héros",
        duree: 10,
        but: "Ranger un nom, des points de vie et une vitesse dans des variables, puis les afficher.",
        notion: "Une variable garde une valeur sous un nom. Avec @export, tu peux la modifier dans l'inspecteur sans toucher au code.",
        consignes: [
          "Dans un script, crée une variable pour le nom, une pour la vie et une pour la vitesse.",
          "Ajoute @export devant chacune.",
          "Dans _ready(), affiche une phrase qui utilise le nom et la vie.",
          "Change la vie dans l'inspecteur, relance, et vérifie que la phrase change."
        ],
        indice: "Dans un texte, %s est remplacé par une valeur : \"Salut %s\" % nom. Pour deux valeurs, mets-les entre crochets.",
        solution: `extends Node2D

@export var nom: String = "Lina"
@export var vie: int = 10
@export var vitesse: float = 200.0

func _ready() -> void:
	print("%s a %s points de vie." % [nom, vie])`,
        reussite: "La phrase affichée suit la valeur choisie dans l'inspecteur.",
        doc: ["Les bases de GDScript", "tutorials/scripting/gdscript/gdscript_basics"]
      },
      {
        id: "fonctions",
        titre: "Perdre de la vie",
        duree: 15,
        but: "Écrire une fonction qui retire des points de vie et annonce la défaite à zéro.",
        notion: "Une fonction regroupe des instructions que tu peux réutiliser. Avec if, le code choisit quoi faire selon la situation.",
        consignes: [
          "Crée une variable vie qui vaut 10.",
          "Écris une fonction prendre_degats qui reçoit un nombre de dégâts.",
          "Fais en sorte que la vie ne descende jamais sous zéro.",
          "Affiche la vie restante, ou « Perdu ! » si elle vaut zéro.",
          "Appelle la fonction trois fois dans _ready() pour la tester."
        ],
        indice: "max(a, b) renvoie le plus grand des deux nombres. Que donne max(vie - degats, 0) ?",
        solution: `extends Node2D

var vie: int = 10

func _ready() -> void:
	prendre_degats(3)
	prendre_degats(4)
	prendre_degats(5)

func prendre_degats(degats: int) -> void:
	vie = max(vie - degats, 0)
	if vie == 0:
		print("Perdu !")
	else:
		print("Vie restante : ", vie)`,
        reussite: "Avec 3, 4 puis 5 dégâts, tu lis 7, puis 3, puis « Perdu ! ».",
        doc: ["Les bases de GDScript", "tutorials/scripting/gdscript/gdscript_basics"]
      },
      {
        id: "listes",
        titre: "Parcourir un inventaire",
        duree: 10,
        but: "Ranger des objets dans une liste et les afficher un par un.",
        notion: "Un tableau (Array) contient plusieurs valeurs dans l'ordre. La boucle for répète une action pour chacune.",
        consignes: [
          "Crée un tableau avec trois objets : une épée, une potion et une clé.",
          "Ajoute un quatrième objet avec append().",
          "Affiche chaque objet avec une boucle for.",
          "Affiche enfin le nombre total d'objets."
        ],
        indice: "La méthode size() d'un tableau donne le nombre d'éléments.",
        solution: `extends Node2D

var inventaire: Array[String] = ["épée", "potion", "clé"]

func _ready() -> void:
	inventaire.append("bouclier")
	for objet in inventaire:
		print("- ", objet)
	print("Total : ", inventaire.size())`,
        reussite: "Quatre objets s'affichent, suivis de « Total : 4 ».",
        doc: ["Array", "classes/class_array"]
      }
    ]
  },
  {
    id: "mouvement",
    titre: "Faire bouger les choses",
    resume: "Animer un nœud et réagir au clavier.",
    exercices: [
      {
        id: "rotation",
        titre: "Faire tourner un sprite",
        duree: 10,
        but: "Animer une image à la même vitesse sur tous les ordinateurs.",
        notion: "Godot appelle _process(delta) à chaque image. delta est le temps écoulé depuis l'image précédente : multiplier par delta rend la vitesse régulière.",
        consignes: [
          "Attache un script à un nœud Sprite2D qui a déjà une texture.",
          "Crée une variable vitesse qui vaut 2.0.",
          "Dans _process(delta), augmente rotation de vitesse multipliée par delta.",
          "Essaie une valeur négative : que se passe-t-il ?"
        ],
        indice: "rotation est en radians. Un tour complet vaut environ 6,28, que GDScript connaît sous le nom TAU.",
        solution: `extends Sprite2D

@export var vitesse: float = 2.0

func _process(delta: float) -> void:
	rotation += vitesse * delta`,
        reussite: "L'image tourne sans à-coups, et change de sens avec une vitesse négative.",
        doc: ["Node2D", "classes/class_node2d"]
      },
      {
        id: "deplacement",
        titre: "Déplacer un personnage au clavier",
        duree: 20,
        but: "Diriger un personnage vu de dessus avec les flèches du clavier.",
        notion: "CharacterBody2D est le nœud fait pour les personnages. Tu règles sa velocity, puis move_and_slide() le déplace en tenant compte des obstacles.",
        consignes: [
          "Crée une scène dont la racine est un CharacterBody2D.",
          "Ajoute-lui un Sprite2D avec une image et un CollisionShape2D avec une forme rectangulaire.",
          "Attache un script à la racine et lis les flèches avec Input.get_vector().",
          "Calcule velocity, puis appelle move_and_slide() dans _physics_process().",
          "Teste les diagonales : la vitesse doit rester la même."
        ],
        indice: "Les actions ui_left, ui_right, ui_up et ui_down existent déjà dans chaque projet.",
        solution: `extends CharacterBody2D

@export var vitesse: float = 300.0

func _physics_process(_delta: float) -> void:
	var direction := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	velocity = direction * vitesse
	move_and_slide()`,
        reussite: "Le personnage suit les flèches et s'arrête dès que tu les lâches.",
        doc: ["CharacterBody2D", "classes/class_characterbody2d"]
      }
    ]
  },
  {
    id: "plateforme",
    titre: "Créer un jeu de plateforme",
    resume: "Sol, gravité et saut.",
    exercices: [
      {
        id: "gravite",
        titre: "Tomber et atterrir",
        duree: 20,
        but: "Faire tomber un personnage qui s'arrête sur le sol.",
        notion: "Un StaticBody2D est un obstacle fixe. La gravité s'ajoute à velocity.y à chaque pas : en 2D, l'axe y pointe vers le bas.",
        consignes: [
          "Crée une scène de niveau avec un StaticBody2D et un CollisionShape2D large et plat pour le sol.",
          "Ajoute un ColorRect ou un Sprite2D au sol pour le voir.",
          "Place un personnage CharacterBody2D au-dessus, avec sa propre collision.",
          "Dans son script, ajoute la gravité tant qu'il n'est pas au sol.",
          "Lance la scène et vérifie qu'il se pose."
        ],
        indice: "is_on_floor() dit si le personnage touche le sol, et get_gravity() donne la gravité réglée dans le projet.",
        solution: `extends CharacterBody2D

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	move_and_slide()`,
        reussite: "Le personnage accélère en tombant et reste posé sur le sol.",
        doc: ["StaticBody2D", "classes/class_staticbody2d"]
      },
      {
        id: "saut",
        titre: "Courir et sauter",
        duree: 20,
        but: "Ajouter la course et le saut au personnage de l'exercice précédent.",
        notion: "Sauter, c'est donner d'un coup une vitesse vers le haut, donc négative. La gravité fait ensuite redescendre le personnage.",
        consignes: [
          "Crée deux variables : vitesse et force_saut, avec force_saut négative.",
          "Quand la touche de saut est pressée et que le personnage est au sol, règle velocity.y.",
          "Lis les flèches gauche et droite avec Input.get_axis() et règle velocity.x.",
          "Ajoute deux plateformes et ajuste force_saut pour pouvoir y monter."
        ],
        indice: "ui_accept correspond à Espace et Entrée. is_action_just_pressed() ne réagit qu'au moment de l'appui.",
        solution: `extends CharacterBody2D

@export var vitesse: float = 300.0
@export var force_saut: float = -450.0

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta

	if Input.is_action_just_pressed("ui_accept") and is_on_floor():
		velocity.y = force_saut

	velocity.x = Input.get_axis("ui_left", "ui_right") * vitesse
	move_and_slide()`,
        reussite: "Le personnage saute seulement depuis le sol et atteint tes plateformes.",
        doc: ["CharacterBody2D", "classes/class_characterbody2d"]
      }
    ]
  },
  {
    id: "signaux",
    titre: "Ramasser et compter",
    resume: "Détecter un contact et afficher un score.",
    exercices: [
      {
        id: "piece",
        titre: "Ramasser une pièce",
        duree: 20,
        but: "Faire disparaître une pièce quand le personnage la touche.",
        notion: "Une Area2D détecte ce qui entre dans sa zone sans le bloquer. Elle prévient ton code avec un signal, ici body_entered.",
        consignes: [
          "Crée une scène « Piece » dont la racine est une Area2D, avec une image et un CollisionShape2D.",
          "Sélectionne ton personnage et ajoute-le au groupe « joueur ».",
          "Attache un script à la pièce et connecte le signal body_entered dans _ready().",
          "Dans la fonction appelée, vérifie que c'est bien le joueur, puis supprime la pièce.",
          "Place trois pièces dans ton niveau et teste."
        ],
        indice: "Les groupes se règlent dans l'éditeur, à côté des signaux du nœud. queue_free() supprime un nœud proprement.",
        solution: `extends Area2D

func _ready() -> void:
	body_entered.connect(_sur_contact)

func _sur_contact(corps: Node2D) -> void:
	if corps.is_in_group("joueur"):
		queue_free()`,
        reussite: "Chaque pièce disparaît au contact du joueur, et les autres restent.",
        doc: ["Area2D", "classes/class_area2d"]
      },
      {
        id: "score",
        titre: "Afficher le score",
        duree: 20,
        but: "Compter les pièces ramassées dans un texte à l'écran.",
        notion: "Un CanvasLayer garde l'interface fixe à l'écran. Avec call_group(), la pièce peut prévenir le score sans savoir où il se trouve.",
        consignes: [
          "Ajoute au niveau un CanvasLayer, puis un Label à l'intérieur.",
          "Ajoute le Label au groupe « score » et attache-lui un script.",
          "Écris une fonction ajouter_point() qui augmente le total et met le texte à jour.",
          "Dans le script de la pièce, ajoute juste avant queue_free() : get_tree().call_group(\"score\", \"ajouter_point\")",
          "Ramasse toutes les pièces et vérifie le total."
        ],
        indice: "La propriété text d'un Label attend du texte : str(12) transforme le nombre 12 en texte.",
        solution: `extends Label

var total: int = 0

func _ready() -> void:
	text = "Pièces : 0"

func ajouter_point() -> void:
	total += 1
	text = "Pièces : " + str(total)`,
        reussite: "Le texte augmente de 1 à chaque pièce ramassée.",
        doc: ["Label", "classes/class_label"]
      }
    ]
  },
  {
    id: "jeu-complet",
    titre: "Terminer ton premier jeu",
    resume: "Un ennemi, une arrivée, une vraie partie.",
    exercices: [
      {
        id: "ennemi",
        titre: "Éviter un ennemi",
        duree: 25,
        but: "Créer un ennemi qui fait des allers-retours et relance le niveau s'il touche le joueur.",
        notion: "Pour patrouiller, l'ennemi retient son point de départ et fait demi-tour quand il s'en éloigne trop.",
        consignes: [
          "Crée une scène « Ennemi » avec une Area2D, une image et un CollisionShape2D.",
          "Dans _ready(), retiens la position x de départ et connecte body_entered.",
          "Dans _physics_process(), déplace l'ennemi et inverse sa direction aux deux bouts.",
          "Si le joueur est touché, recharge la scène.",
          "Place l'ennemi dans ton niveau et règle sa distance de patrouille."
        ],
        indice: "Recharger une scène en plein calcul physique provoque une erreur. Utilise call_deferred() pour attendre la fin du calcul.",
        solution: `extends Area2D

@export var vitesse: float = 120.0
@export var distance: float = 150.0

var depart: float
var direction: float = 1.0

func _ready() -> void:
	depart = position.x
	body_entered.connect(_sur_contact)

func _physics_process(delta: float) -> void:
	position.x += vitesse * direction * delta
	if position.x > depart + distance:
		direction = -1.0
	elif position.x < depart - distance:
		direction = 1.0

func _sur_contact(corps: Node2D) -> void:
	if corps.is_in_group("joueur"):
		get_tree().reload_current_scene.call_deferred()`,
        reussite: "L'ennemi patrouille sans s'arrêter, et le toucher relance le niveau.",
        doc: ["SceneTree", "classes/class_scenetree"]
      },
      {
        id: "arrivee",
        titre: "Franchir l'arrivée",
        duree: 25,
        but: "Ajouter un drapeau qui met fin à la partie et affiche un message de victoire.",
        notion: "get_tree().paused arrête tout le jeu d'un coup. C'est la même propriété qui sert à faire un menu pause.",
        consignes: [
          "Ajoute un Label « Gagné ! » dans le CanvasLayer, mets-le dans le groupe « victoire » et cache-le.",
          "Crée une scène « Arrivee » avec une Area2D, une image de drapeau et un CollisionShape2D.",
          "Quand le joueur entre dans la zone, affiche le Label et mets le jeu en pause.",
          "Place le drapeau au bout du niveau, après tes pièces et ton ennemi.",
          "Joue une partie entière, puis fais-la essayer à quelqu'un."
        ],
        indice: "call_group(\"victoire\", \"show\") affiche tous les nœuds du groupe « victoire ».",
        solution: `extends Area2D

func _ready() -> void:
	body_entered.connect(_sur_contact)

func _sur_contact(corps: Node2D) -> void:
	if corps.is_in_group("joueur"):
		get_tree().call_group("victoire", "show")
		get_tree().paused = true`,
        reussite: "Toucher le drapeau affiche « Gagné ! » et fige le jeu.",
        doc: ["SceneTree", "classes/class_scenetree"]
      }
    ]
  }
];
