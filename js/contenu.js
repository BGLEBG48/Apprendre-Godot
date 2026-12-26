// Tout le contenu du parcours est ici.
// Pour ajouter un exercice, copie un bloc { id, titre, ... } dans le bon module.
// Un bloc avec « projet: true » est un projet de fin de module : garde-le en dernier.
// Ne change jamais l'id d'un exercice existant : la progression enregistrée s'appuie dessus.

const MODULES = [
  {
    id: "editeur",
    titre: "Découvrir l'éditeur",
    resume: "Scènes, nœuds, inspecteur et premier script.",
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
      },
      {
        id: "inspecteur",
        titre: "Transformer une image sans code",
        duree: 10,
        but: "Obtenir trois personnages différents à partir de la même image.",
        notion: "L'inspecteur montre toutes les propriétés du nœud sélectionné. Scale règle la taille, Rotation l'angle et Modulate la couleur.",
        consignes: [
          "Place trois Sprite2D dans ta scène, avec la même texture.",
          "Double la taille du premier avec Transform > Scale.",
          "Penche le deuxième de 45 degrés avec Transform > Rotation.",
          "Colore le troisième avec Visibility > Modulate.",
          "Donne un nom clair à chaque nœud, puis lance la scène."
        ],
        indice: "La petite flèche ronde à côté d'une propriété lui rend sa valeur de départ.",
        reussite: "Les trois images sont visibles, et chacune a une seule différence.",
        doc: ["CanvasItem", "classes/class_canvasitem"]
      },
      {
        id: "parent-enfant",
        titre: "Donner un chapeau à ton personnage",
        duree: 10,
        but: "Assembler deux images qui bougent ensemble.",
        notion: "Un nœud enfant suit son parent : sa position se mesure à partir de celle du parent. C'est ainsi qu'on construit un personnage en plusieurs morceaux.",
        consignes: [
          "Crée un Node2D nommé Personnage.",
          "Ajoute-lui deux enfants Sprite2D : Corps et Chapeau.",
          "Réduis le Chapeau et place-le au-dessus du Corps.",
          "Déplace, tourne et agrandis Personnage : le chapeau doit suivre.",
          "Déplace ensuite Chapeau seul, et observe que le corps ne bouge pas."
        ],
        indice: "Si le chapeau ne suit pas, regarde le panneau Scène : il doit être décalé sous Personnage.",
        reussite: "Bouger Personnage déplace les deux images, bouger Chapeau n'en déplace qu'une.",
        doc: ["Node2D", "classes/class_node2d"]
      },
      {
        id: "acceder-noeud",
        titre: "Modifier un nœud depuis un script",
        duree: 10,
        but: "Changer la position et la couleur d'un enfant au lancement du jeu.",
        notion: "Le signe $ suivi d'un nom donne accès à un enfant. $Personnage/Chapeau descend de deux niveaux dans l'arbre.",
        arbre: `Scene : Node2D, scene.gd
  Personnage : Node2D
    Corps : Sprite2D
    Chapeau : Sprite2D`,
        consignes: [
          "Reprends la scène avec Personnage et son Chapeau.",
          "Attache un script à la racine de la scène.",
          "Dans _ready(), change la position de $Personnage.",
          "Change ensuite la couleur du chapeau avec modulate.",
          "Lance la scène et compare avec ce que montre l'éditeur."
        ],
        indice: "Une position s'écrit Vector2(x, y). Des couleurs toutes prêtes existent, comme Color.ORANGE.",
        solution: `extends Node2D

func _ready() -> void:
	$Personnage.position = Vector2(400, 300)
	$Personnage/Chapeau.modulate = Color.ORANGE`,
        reussite: "Au lancement, le personnage change de place et son chapeau devient orange.",
        doc: ["Node", "classes/class_node"]
      },
      {
        id: "projet-decor",
        projet: true,
        titre: "Composer une scène vivante",
        duree: 30,
        but: "Créer un petit décor avec deux personnages, mis en place par un script.",
        notion: "Ce projet assemble tout le module : des images, un arbre de nœuds bien rangé et un script qui agit dessus.",
        arbre: `Scene : Node2D, scene.gd
  Ciel : ColorRect
  Sol : ColorRect
  Heros : Node2D
    Corps : Sprite2D
    Chapeau : Sprite2D
  Ami : Node2D
    Corps : Sprite2D
    Chapeau : Sprite2D`,
        consignes: [
          "Crée un nouveau projet et une scène 2D.",
          "Dessine le ciel et le sol avec deux ColorRect, placés tout en haut de l'arbre pour rester derrière.",
          "Construis le Heros avec un Corps et un Chapeau.",
          "Duplique-le avec Ctrl+D, renomme la copie Ami et change sa taille dans l'inspecteur.",
          "Attache un script à la racine, et place les deux personnages sur le sol depuis _ready().",
          "Donne une couleur différente à chaque chapeau, et penche un peu l'ami.",
          "Affiche une phrase de présentation dans la console."
        ],
        indice: "Le nœud le plus bas dans l'arbre est dessiné par-dessus les autres. Pour pencher un nœud en degrés, utilise rotation_degrees.",
        solution: `extends Node2D

func _ready() -> void:
	$Heros.position = Vector2(300, 400)
	$Heros/Chapeau.modulate = Color.ORANGE
	$Ami.position = Vector2(700, 400)
	$Ami.rotation_degrees = 10
	$Ami/Chapeau.modulate = Color.SKY_BLUE
	print("Voici le héros et son ami !")`,
        reussite: "La scène montre deux personnages différents sur un sol, et la phrase apparaît dans la console.",
        bonus: "Ajoute des nuages et un troisième personnage construit de la même façon.",
        doc: ["ColorRect", "classes/class_colorrect"]
      }
    ]
  },
  {
    id: "gdscript",
    titre: "Les bases de GDScript",
    resume: "Variables, fonctions, boucles, tableaux et hasard.",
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
        id: "retour",
        titre: "Calculer un prix",
        duree: 10,
        but: "Écrire une fonction qui calcule un résultat et le renvoie.",
        notion: "return renvoie une valeur à l'endroit où la fonction a été appelée. Le type renvoyé s'écrit après la flèche ->.",
        consignes: [
          "Écris une fonction prix_total qui reçoit un prix et une quantité.",
          "Renvoie le prix multiplié par la quantité.",
          "À partir de 10 objets, retire 5 pièces au total.",
          "Affiche le résultat pour 3 objets, puis pour 10 objets."
        ],
        indice: "Après un return, la fonction s'arrête. Tu peux donc en mettre un dans le if et un autre après.",
        solution: `extends Node2D

func _ready() -> void:
	print(prix_total(4, 3))
	print(prix_total(4, 10))

func prix_total(prix: int, quantite: int) -> int:
	var total := prix * quantite
	if quantite >= 10:
		return total - 5
	return total`,
        reussite: "Avec un prix de 4, tu lis 12, puis 35.",
        doc: ["Les bases de GDScript", "tutorials/scripting/gdscript/gdscript_basics"]
      },
      {
        id: "hasard",
        titre: "Lancer un dé jusqu'au six",
        duree: 10,
        but: "Tirer des nombres au hasard et compter les essais.",
        notion: "randi_range(a, b) tire un nombre entier entre a et b compris. La boucle while recommence tant que sa condition est vraie.",
        consignes: [
          "Crée une variable de qui vaut 0 et une variable essais qui vaut 0.",
          "Tant que le dé ne vaut pas 6, tire un nombre entre 1 et 6.",
          "À chaque tour, augmente essais et affiche le résultat.",
          "Affiche enfin le nombre d'essais, puis relance plusieurs fois."
        ],
        indice: "Si le jeu se bloque, la condition du while ne devient jamais fausse. Vérifie que tu changes bien le dé dans la boucle.",
        solution: `extends Node2D

func _ready() -> void:
	var de := 0
	var essais := 0
	while de != 6:
		de = randi_range(1, 6)
		essais += 1
		print("Tu as fait ", de)
	print("Six obtenu en ", essais, " essais")`,
        reussite: "La liste se termine toujours par un 6, et le nombre d'essais change d'une fois à l'autre.",
        doc: ["Nombres aléatoires", "tutorials/math/random_number_generation"]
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
      },
      {
        id: "dictionnaires",
        titre: "Tenir une boutique",
        duree: 15,
        but: "Associer un prix à chaque objet et vérifier si on peut l'acheter.",
        notion: "Un dictionnaire relie une clé à une valeur, comme un nom à un prix. On lit une valeur avec dictionnaire[clé].",
        consignes: [
          "Crée un dictionnaire avec trois objets et leur prix.",
          "Crée une variable or_possede qui vaut 50.",
          "Écris une fonction acheter qui reçoit le nom d'un objet.",
          "Refuse l'achat si l'objet n'existe pas ou s'il est trop cher.",
          "Sinon, retire le prix et affiche l'or restant."
        ],
        indice: "La méthode has() dit si une clé existe : prix.has(\"potion\").",
        solution: `extends Node2D

var prix := {"potion": 10, "épée": 35, "armure": 80}
var or_possede: int = 50

func _ready() -> void:
	acheter("épée")
	acheter("armure")
	acheter("dragon")

func acheter(objet: String) -> void:
	if not prix.has(objet):
		print("Pas de ", objet, " en boutique.")
	elif prix[objet] > or_possede:
		print("Trop cher : ", objet)
	else:
		or_possede -= prix[objet]
		print("Achat : ", objet, ". Or restant : ", or_possede)`,
        reussite: "L'épée est achetée et laisse 15 pièces d'or, les deux autres achats sont refusés.",
        doc: ["Dictionary", "classes/class_dictionary"]
      },
      {
        id: "projet-combat",
        projet: true,
        titre: "Un combat automatique",
        duree: 45,
        but: "Faire combattre un héros et un monstre, tour après tour, avec des armes tirées au sort.",
        notion: "La console raconte le combat, et la scène montre le résultat : le perdant devient gris et tombe.",
        arbre: `Combat : Node2D, combat.gd
  Heros : Node2D
    Corps : Sprite2D
    Chapeau : Sprite2D
  Monstre : Node2D
    Corps : Sprite2D
    Corne : Sprite2D`,
        consignes: [
          "Construis le Heros et le Monstre, chacun avec un corps et un accessoire de couleur différente.",
          "Range les armes et leurs dégâts dans un dictionnaire, et les armes du héros dans un tableau.",
          "Crée des variables @export pour la vie du héros et celle du monstre.",
          "Écris une fonction tirer_degats qui reçoit une arme et renvoie ses dégâts plus un petit bonus au hasard.",
          "Écris une fonction qui fait attaquer le héros, et une autre pour le monstre.",
          "Avec while, enchaîne les tours tant que les deux sont en vie.",
          "Annonce le vainqueur, puis grise et couche le perdant avec modulate et rotation_degrees."
        ],
        indice: "pick_random() choisit un élément au hasard dans un tableau. Une fonction peut recevoir un nœud : func faire_tomber(perdant: Node2D).",
        solution: `extends Node2D

@export var vie_heros: int = 30
@export var vie_monstre: int = 28

var armes := {"épée": 6, "arc": 4, "bâton": 2, "griffes": 5}
var sac: Array[String] = ["épée", "arc", "bâton"]

func _ready() -> void:
	$Heros.position = Vector2(300, 300)
	$Monstre.position = Vector2(700, 300)
	while vie_heros > 0 and vie_monstre > 0:
		attaque_du_heros()
		if vie_monstre > 0:
			attaque_du_monstre()
	if vie_heros > 0:
		print("Le héros gagne !")
		faire_tomber($Monstre)
	else:
		print("Le monstre gagne...")
		faire_tomber($Heros)

func tirer_degats(arme: String) -> int:
	return armes[arme] + randi_range(0, 3)

func attaque_du_heros() -> void:
	var arme: String = sac.pick_random()
	var degats := tirer_degats(arme)
	vie_monstre = max(vie_monstre - degats, 0)
	print("Héros (%s) : %s dégâts, monstre à %s" % [arme, degats, vie_monstre])

func attaque_du_monstre() -> void:
	var degats := tirer_degats("griffes")
	vie_heros = max(vie_heros - degats, 0)
	print("Monstre : %s dégâts, héros à %s" % [degats, vie_heros])

func faire_tomber(perdant: Node2D) -> void:
	perdant.modulate = Color.DIM_GRAY
	perdant.rotation_degrees = 90`,
        reussite: "Chaque lancement raconte un combat différent, et il y a toujours un seul perdant.",
        bonus: "Avec une boucle for, présente toutes les armes du sac et leurs dégâts avant le combat.",
        doc: ["Array", "classes/class_array"]
      }
    ]
  },
  {
    id: "mouvement",
    titre: "Faire bouger les choses",
    resume: "Animer un nœud, réagir au clavier et à la souris.",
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
      },
      {
        id: "sprint",
        titre: "Courir avec une touche",
        duree: 15,
        but: "Créer ta propre action de clavier et accélérer tant qu'elle est tenue.",
        notion: "Les actions se créent dans Projet > Paramètres du projet > Contrôles. Ton code parle d'une action, et tu peux changer la touche sans toucher au script.",
        consignes: [
          "Ouvre les paramètres du projet et crée une action nommée « courir ».",
          "Associe-lui la touche Maj.",
          "Dans le script de déplacement, ajoute une variable vitesse_course.",
          "Écris une fonction vitesse_actuelle qui renvoie la bonne vitesse.",
          "Utilise-la dans le calcul de velocity."
        ],
        indice: "Input.is_action_pressed() reste vrai tant que la touche est tenue.",
        solution: `extends CharacterBody2D

@export var vitesse: float = 300.0
@export var vitesse_course: float = 550.0

func _physics_process(_delta: float) -> void:
	var direction := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	velocity = direction * vitesse_actuelle()
	move_and_slide()

func vitesse_actuelle() -> float:
	if Input.is_action_pressed("courir"):
		return vitesse_course
	return vitesse`,
        reussite: "Le personnage accélère avec Maj et ralentit dès que tu la lâches.",
        doc: ["Input", "classes/class_input"]
      },
      {
        id: "limites",
        titre: "Rester dans l'écran",
        duree: 10,
        but: "Empêcher un personnage de sortir de la fenêtre.",
        notion: "clamp(valeur, minimum, maximum) garde une valeur entre deux bornes. get_viewport_rect().size donne la taille de l'écran de jeu.",
        consignes: [
          "Reprends ton personnage qui se déplace au clavier.",
          "Après move_and_slide(), lis la taille de l'écran.",
          "Limite position.x entre 0 et la largeur.",
          "Limite position.y entre 0 et la hauteur.",
          "Ajoute une marge pour que l'image ne soit jamais coupée."
        ],
        indice: "Avec une marge de 32 pixels, le minimum devient 32 et le maximum devient la largeur moins 32.",
        solution: `extends CharacterBody2D

@export var vitesse: float = 300.0
@export var marge: float = 32.0

func _physics_process(_delta: float) -> void:
	velocity = Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * vitesse
	move_and_slide()
	var ecran := get_viewport_rect().size
	position.x = clamp(position.x, marge, ecran.x - marge)
	position.y = clamp(position.y, marge, ecran.y - marge)`,
        reussite: "Le personnage s'arrête aux quatre bords et reste visible en entier.",
        doc: ["Viewport", "classes/class_viewport"]
      },
      {
        id: "souris",
        titre: "Viser avec la souris",
        duree: 10,
        but: "Orienter une flèche vers le pointeur de la souris.",
        notion: "look_at(point) tourne un nœud 2D pour que sa droite regarde ce point. get_global_mouse_position() donne la place de la souris dans le jeu.",
        consignes: [
          "Ajoute un Node2D nommé Viseur comme enfant de ton personnage.",
          "Donne-lui un petit Sprite2D enfant, décalé de 60 pixels vers la droite.",
          "Attache un script au Viseur.",
          "Dans _process(), appelle look_at() avec la position de la souris.",
          "Déplace le personnage et la souris en même temps pour vérifier."
        ],
        indice: "C'est le Viseur qui tourne sur lui-même. Comme son image est décalée, elle fait le tour du personnage.",
        solution: `extends Node2D

func _process(_delta: float) -> void:
	look_at(get_global_mouse_position())`,
        reussite: "La petite image tourne autour du personnage et reste du côté de la souris.",
        doc: ["Node2D", "classes/class_node2d"]
      },
      {
        id: "projet-etoiles",
        projet: true,
        titre: "La chasse aux étoiles",
        duree: 60,
        but: "Attraper le plus d'étoiles possible en 30 secondes, dans un jeu vu de dessus.",
        notion: "C'est ton premier vrai jeu : un personnage dirigé par le joueur, un but, un score et une fin.",
        arbre: `Chasse : Node2D, chasse.gd
  Etoile : Sprite2D, etoile.gd
  Joueur : CharacterBody2D, joueur.gd
    Corps : Sprite2D
    CollisionShape2D : CollisionShape2D
    Viseur : Node2D
      Fleche : Sprite2D`,
        consignes: [
          "Crée le Joueur : déplacement aux flèches, course avec Maj, et arrêt aux bords de l'écran.",
          "Ajoute le Viseur et oriente-le vers la souris depuis le script du joueur.",
          "Crée l'Etoile, qui tourne sur elle-même.",
          "Dans le script de la scène, range la valeur et la couleur des étoiles dans deux dictionnaires.",
          "Écris une fonction qui choisit un type d'étoile au hasard, lui donne sa couleur et la place au hasard sur l'écran.",
          "Quand le joueur est assez près, ajoute les points, affiche le score et fais apparaître une nouvelle étoile.",
          "Fais descendre un compte à rebours avec delta, et affiche le score final quand il atteint zéro."
        ],
        indice: "a.distance_to(b) donne la distance entre deux positions. Pour rendre l'or rare, mets plusieurs fois « bronze » dans le tableau des types.",
        fichiers: [
          ["joueur.gd", `extends CharacterBody2D

@export var vitesse: float = 300.0
@export var vitesse_course: float = 550.0
@export var marge: float = 32.0

func _physics_process(_delta: float) -> void:
	var direction := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	velocity = direction * vitesse_actuelle()
	move_and_slide()
	var ecran := get_viewport_rect().size
	position.x = clamp(position.x, marge, ecran.x - marge)
	position.y = clamp(position.y, marge, ecran.y - marge)
	$Viseur.look_at(get_global_mouse_position())

func vitesse_actuelle() -> float:
	if Input.is_action_pressed("courir"):
		return vitesse_course
	return vitesse`],
          ["etoile.gd", `extends Sprite2D

@export var vitesse: float = 2.0

func _process(delta: float) -> void:
	rotation += vitesse * delta`],
          ["chasse.gd", `extends Node2D

@export var temps_restant: float = 30.0

var valeurs := {"bronze": 1, "argent": 3, "or": 5}
var couleurs := {"bronze": Color.PERU, "argent": Color.SILVER, "or": Color.GOLD}
var types: Array[String] = ["bronze", "bronze", "bronze", "argent", "argent", "or"]
var type_actuel: String = "bronze"
var score: int = 0
var fini: bool = false

func _ready() -> void:
	$Joueur.position = get_viewport_rect().size / 2
	nouvelle_etoile()

func _process(delta: float) -> void:
	if fini:
		return
	temps_restant -= delta
	if temps_restant <= 0:
		fini = true
		$Etoile.hide()
		print("Terminé ! Score final : ", score)
	elif $Joueur.position.distance_to($Etoile.position) < 60:
		score += valeurs[type_actuel]
		print("Étoile en %s ! Score : %s" % [type_actuel, score])
		nouvelle_etoile()

func nouvelle_etoile() -> void:
	type_actuel = types.pick_random()
	$Etoile.modulate = couleurs[type_actuel]
	$Etoile.position = position_au_hasard()

func position_au_hasard() -> Vector2:
	var ecran := get_viewport_rect().size
	return Vector2(randf_range(50, ecran.x - 50), randf_range(50, ecran.y - 50))`]
        ],
        reussite: "Tu peux jouer une partie de 30 secondes, et le score final correspond aux étoiles attrapées.",
        bonus: "Fais tourner les étoiles en or plus vite que les autres.",
        doc: ["Vector2", "classes/class_vector2"]
      }
    ]
  },
  {
    id: "plateforme",
    titre: "Créer un jeu de plateforme",
    resume: "Gravité, saut, caméra et plateformes mobiles.",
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
      },
      {
        id: "orienter",
        titre: "Regarder dans le bon sens",
        duree: 10,
        but: "Retourner l'image du personnage selon sa direction.",
        notion: "La propriété flip_h d'un Sprite2D retourne l'image comme dans un miroir. On la change seulement quand le personnage avance.",
        consignes: [
          "Choisis une image qui a clairement une gauche et une droite.",
          "Reprends le script qui court et saute.",
          "Après move_and_slide(), vérifie que velocity.x n'est pas nulle.",
          "Règle flip_h selon le signe de velocity.x.",
          "Arrête-toi et vérifie que le personnage garde son sens."
        ],
        indice: "velocity.x < 0 vaut déjà vrai ou faux. Tu peux donc le donner directement à flip_h.",
        solution: `extends CharacterBody2D

@export var vitesse: float = 300.0
@export var force_saut: float = -450.0

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	if Input.is_action_just_pressed("ui_accept") and is_on_floor():
		velocity.y = force_saut
	velocity.x = Input.get_axis("ui_left", "ui_right") * vitesse
	move_and_slide()
	if velocity.x != 0:
		$Sprite2D.flip_h = velocity.x < 0`,
        reussite: "Le personnage regarde là où il va, et garde ce sens à l'arrêt.",
        doc: ["Sprite2D", "classes/class_sprite2d"]
      },
      {
        id: "camera",
        titre: "Suivre le personnage",
        duree: 10,
        but: "Explorer un niveau plus grand que l'écran.",
        notion: "Une Camera2D placée comme enfant du personnage le suit toute seule. Position Smoothing rend le mouvement plus doux.",
        consignes: [
          "Allonge ton niveau : le sol doit dépasser largement de l'écran.",
          "Ajoute une Camera2D comme enfant du personnage.",
          "Lance le jeu et cours vers la droite.",
          "Active Position Smoothing dans l'inspecteur et compare.",
          "Règle Limit > Left pour que la caméra s'arrête au début du niveau."
        ],
        indice: "Si la caméra ne suit pas, vérifie qu'elle est bien sous le personnage dans l'arbre, et non à côté.",
        reussite: "Le personnage reste à l'écran partout, et la caméra s'arrête au bord gauche du niveau.",
        doc: ["Camera2D", "classes/class_camera2d"]
      },
      {
        id: "plateforme-mobile",
        titre: "Monter sur une plateforme mobile",
        duree: 15,
        but: "Créer une plateforme qui va et vient en transportant le personnage.",
        notion: "AnimatableBody2D est un obstacle que ton code peut déplacer. sin() varie sans à-coups entre -1 et 1, ce qui donne un va-et-vient régulier.",
        consignes: [
          "Crée une scène dont la racine est une AnimatableBody2D, avec une image et un CollisionShape2D.",
          "Dans _ready(), retiens la position de départ.",
          "Dans _physics_process(), additionne delta dans une variable temps.",
          "Calcule la nouvelle position à partir du départ, du trajet et de sin().",
          "Place la plateforme dans ton niveau et monte dessus."
        ],
        indice: "Un aller-retour complet correspond à TAU. sin(temps * TAU / duree) fait donc un cycle en « duree » secondes.",
        solution: `extends AnimatableBody2D

@export var trajet: Vector2 = Vector2(150, 0)
@export var duree: float = 4.0

var depart: Vector2
var temps: float = 0.0

func _ready() -> void:
	depart = position

func _physics_process(delta: float) -> void:
	temps += delta
	position = depart + trajet * sin(temps * TAU / duree)`,
        reussite: "La plateforme va et vient, et le personnage posé dessus avance avec elle.",
        doc: ["AnimatableBody2D", "classes/class_animatablebody2d"]
      },
      {
        id: "chute",
        titre: "Revenir après une chute",
        duree: 10,
        but: "Ramener le personnage au départ quand il tombe dans le vide.",
        notion: "Comme l'axe y pointe vers le bas, tomber veut dire que position.y augmente. Au-delà d'une limite, on remet le personnage à sa place.",
        consignes: [
          "Laisse un trou dans le sol de ton niveau.",
          "Dans _ready(), retiens la position de départ du personnage.",
          "Crée une variable limite_chute, réglable dans l'inspecteur.",
          "Si position.y dépasse la limite, replace le personnage au départ.",
          "Remets aussi sa vitesse à zéro."
        ],
        indice: "Sans remettre velocity à Vector2.ZERO, le personnage réapparaît en tombant déjà très vite.",
        solution: `extends CharacterBody2D

@export var limite_chute: float = 900.0

var depart: Vector2

func _ready() -> void:
	depart = position

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	move_and_slide()
	if position.y > limite_chute:
		position = depart
		velocity = Vector2.ZERO`,
        reussite: "Après chaque chute, le personnage réapparaît au départ et se pose normalement.",
        doc: ["CharacterBody2D", "classes/class_characterbody2d"]
      },
      {
        id: "projet-tour",
        projet: true,
        titre: "L'ascension de la tour",
        duree: 75,
        but: "Grimper de plateforme en plateforme jusqu'à l'étoile, sans perdre ses trois vies.",
        notion: "La hauteur atteinte se calcule avec position.y. La console annonce chaque nouveau palier de la tour.",
        arbre: `Tour : Node2D, tour.gd
  Sol : StaticBody2D
    Image : ColorRect
    CollisionShape2D : CollisionShape2D
  PlateformeMobile : AnimatableBody2D, plateforme.gd
    Image : ColorRect
    CollisionShape2D : CollisionShape2D
  Etoile : Sprite2D, etoile.gd
  Joueur : CharacterBody2D, joueur.gd
    Sprite2D : Sprite2D
    CollisionShape2D : CollisionShape2D
    Camera2D : Camera2D
    Lampe : Node2D
      Image : Sprite2D`,
        consignes: [
          "Construis la tour : un sol, au moins huit plateformes fixes et deux plateformes mobiles.",
          "Assemble le Joueur avec son image, sa collision, sa caméra et une Lampe qui vise la souris.",
          "Dans son script, réunis la gravité, la course avec Maj, le saut et le sens de l'image.",
          "Garde le joueur entre deux limites à gauche et à droite.",
          "En cas de chute, retire une vie et ramène-le au départ, avec un message d'encouragement tiré au hasard dans un tableau.",
          "Dans le script de la tour, range les paliers et leur hauteur dans un dictionnaire.",
          "Écris une fonction qui renvoie le nom du palier pour une hauteur donnée, et affiche chaque nouveau palier.",
          "Place l'étoile qui tourne tout en haut, et annonce la victoire quand le joueur en est proche."
        ],
        indice: "Hauteur = position y de départ moins position y actuelle, car y diminue quand on monte. Commence avec trois plateformes et vérifie que tu peux sauter de l'une à l'autre.",
        fichiers: [
          ["joueur.gd", `extends CharacterBody2D

@export var vitesse: float = 250.0
@export var vitesse_course: float = 400.0
@export var force_saut: float = -500.0
@export var limite_chute: float = 900.0
@export var limite_gauche: float = 0.0
@export var limite_droite: float = 1100.0

var messages: Array[String] = ["Encore un essai !", "Presque !", "Tu vas y arriver !"]
var vies: int = 3
var depart: Vector2

func _ready() -> void:
	depart = position

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	if Input.is_action_just_pressed("ui_accept") and is_on_floor():
		velocity.y = force_saut
	velocity.x = Input.get_axis("ui_left", "ui_right") * vitesse_actuelle()
	move_and_slide()

	position.x = clamp(position.x, limite_gauche, limite_droite)
	if velocity.x != 0:
		$Sprite2D.flip_h = velocity.x < 0
	$Lampe.look_at(get_global_mouse_position())
	if position.y > limite_chute:
		tomber()

func vitesse_actuelle() -> float:
	if Input.is_action_pressed("courir"):
		return vitesse_course
	return vitesse

func tomber() -> void:
	vies = max(vies - 1, 0)
	if vies == 0:
		print("Perdu ! On recommence avec trois vies.")
		vies = 3
	else:
		print("%s Vies : %s" % [messages.pick_random(), vies])
	position = depart
	velocity = Vector2.ZERO`],
          ["plateforme.gd", `extends AnimatableBody2D

@export var trajet: Vector2 = Vector2(150, 0)
@export var duree: float = 4.0

var depart: Vector2
var temps: float = 0.0

func _ready() -> void:
	depart = position

func _physics_process(delta: float) -> void:
	temps += delta
	position = depart + trajet * sin(temps * TAU / duree)`],
          ["etoile.gd", `extends Sprite2D

@export var vitesse: float = 2.0

func _process(delta: float) -> void:
	rotation += vitesse * delta`],
          ["tour.gd", `extends Node2D

var paliers := {200: "les arbres", 500: "les nuages", 900: "les étoiles"}
var palier: String = "le sol"
var hauteur_depart: float
var gagne: bool = false

func _ready() -> void:
	hauteur_depart = $Joueur.position.y

func _process(_delta: float) -> void:
	var nouveau := nom_du_palier(hauteur_depart - $Joueur.position.y)
	if nouveau != palier:
		palier = nouveau
		print("Tu as atteint ", palier)
	if not gagne and $Joueur.position.distance_to($Etoile.position) < 60:
		gagne = true
		$Etoile.modulate = Color.GOLD
		print("Sommet atteint, bravo !")

func nom_du_palier(hauteur: float) -> String:
	var nom := "le sol"
	for seuil in paliers:
		if hauteur >= seuil:
			nom = paliers[seuil]
	return nom`]
        ],
        reussite: "Tu peux atteindre l'étoile depuis le sol, et chaque chute coûte une vie.",
        bonus: "Ajoute un deuxième chemin plus difficile, mais plus court.",
        doc: ["CharacterBody2D", "classes/class_characterbody2d"]
      }
    ]
  },
  {
    id: "signaux",
    titre: "Ramasser et compter",
    resume: "Signaux, score, minuteur et boutons.",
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
      },
      {
        id: "minuteur",
        titre: "Compter les secondes",
        duree: 10,
        but: "Faire un compte à rebours avec un nœud Timer.",
        notion: "Un Timer émet le signal timeout à la fin de son délai. S'il n'est pas réglé sur One Shot, il recommence tout seul.",
        consignes: [
          "Ajoute un Timer à ta scène, avec Wait Time à 1 et Autostart coché.",
          "Attache un script à la racine et connecte le signal timeout.",
          "Crée une variable secondes qui vaut 5.",
          "À chaque signal, retire 1 et affiche le résultat.",
          "À zéro, arrête le Timer et affiche « Décollage ! »."
        ],
        indice: "La méthode stop() d'un Timer l'arrête. Sans elle, le compte continuerait sous zéro.",
        solution: `extends Node2D

var secondes: int = 5

func _ready() -> void:
	$Timer.timeout.connect(_sur_seconde)

func _sur_seconde() -> void:
	secondes -= 1
	if secondes > 0:
		print(secondes)
	else:
		print("Décollage !")
		$Timer.stop()`,
        reussite: "Tu lis 4, 3, 2, 1, puis « Décollage ! », et plus rien ensuite.",
        doc: ["Timer", "classes/class_timer"]
      },
      {
        id: "bouton",
        titre: "Réagir à un bouton",
        duree: 10,
        but: "Compter les clics sur un bouton et les afficher.",
        notion: "Les nœuds verts, comme Button et Label, servent à l'interface. Un Button émet le signal pressed à chaque clic.",
        consignes: [
          "Crée une scène « Interface utilisateur » : sa racine est un Control.",
          "Ajoute un Button et un Label, et place-les l'un sous l'autre.",
          "Écris « Clique ici » dans la propriété Text du bouton.",
          "Attache un script à la racine et connecte le signal pressed.",
          "À chaque clic, augmente un compteur et mets le Label à jour."
        ],
        indice: "Le principe est le même que pour la pièce : $Button.pressed.connect(nom_de_ta_fonction), sans parenthèses après le nom.",
        solution: `extends Control

var clics: int = 0

func _ready() -> void:
	$Label.text = "Clics : 0"
	$Button.pressed.connect(_sur_clic)

func _sur_clic() -> void:
	clics += 1
	$Label.text = "Clics : " + str(clics)`,
        reussite: "Le texte augmente de 1 à chaque clic.",
        doc: ["Button", "classes/class_button"]
      },
      {
        id: "signal-perso",
        titre: "Créer ton propre signal",
        duree: 15,
        but: "Prévenir l'interface quand la vie du joueur change.",
        notion: "Avec signal, un nœud annonce qu'il s'est passé quelque chose, sans savoir qui écoute. Tes scripts restent ainsi indépendants.",
        consignes: [
          "Crée une scène avec un Node2D nommé Joueur et un Label nommé Vies.",
          "Dans le script du joueur, déclare le signal vie_changee avec un paramètre.",
          "Écris une fonction perdre_vie qui retire une vie, puis émet le signal.",
          "Dans le script de la racine, connecte ce signal et mets le Label à jour.",
          "Appelle perdre_vie() quand on appuie sur Espace pour tester."
        ],
        indice: "On émet avec vie_changee.emit(vies). La fonction connectée reçoit la valeur envoyée.",
        fichiers: [
          ["joueur.gd", `extends Node2D

signal vie_changee(nombre: int)

var vies: int = 3

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_accept"):
		perdre_vie()

func perdre_vie() -> void:
	vies = max(vies - 1, 0)
	vie_changee.emit(vies)`],
          ["niveau.gd", `extends Node2D

func _ready() -> void:
	$Joueur.vie_changee.connect(_sur_vie_changee)
	_sur_vie_changee($Joueur.vies)

func _sur_vie_changee(nombre: int) -> void:
	$Vies.text = "Vies : " + str(nombre)`]
        ],
        reussite: "Le texte passe de 3 à 0, alors que le script du joueur ne parle jamais du Label.",
        doc: ["Utiliser les signaux", "getting_started/step_by_step/signals"]
      },
      {
        id: "projet-course",
        projet: true,
        titre: "La course contre la montre",
        duree: 90,
        but: "Ramasser toutes les pièces d'un niveau de plateforme avant la fin du temps.",
        notion: "Tu repars du joueur de la tour. Cette fois, tout s'affiche à l'écran et la partie peut recommencer avec un bouton.",
        arbre: `Niveau : Node2D, niveau.gd
  Sol : StaticBody2D
    Image : ColorRect
    CollisionShape2D : CollisionShape2D
  PlateformeMobile : AnimatableBody2D, plateforme.gd
    Image : ColorRect
    CollisionShape2D : CollisionShape2D
  Piece : Area2D, piece.gd, groupe pieces
    Sprite2D : Sprite2D
    CollisionShape2D : CollisionShape2D
  Joueur : CharacterBody2D, joueur.gd, groupe joueur
    Sprite2D : Sprite2D
    CollisionShape2D : CollisionShape2D
    Camera2D : Camera2D
    Lampe : Node2D
      Image : Sprite2D
  Chrono : Timer
  Interface : CanvasLayer
    Score : Label, score.gd, groupe score
    Vies : Label
    Temps : Label
    Message : Label
    Rejouer : Button`,
        consignes: [
          "Reprends le joueur et la plateforme mobile de la tour, et construis un niveau large avec des trous.",
          "Dans le script du joueur, déclare le signal vie_changee et émets-le à chaque chute.",
          "Crée la scène Piece : elle tourne, elle a un type tiré au hasard, et sa valeur vient d'un dictionnaire.",
          "Place au moins huit pièces, toutes dans le groupe « pieces ».",
          "Règle le Timer Chrono sur 60 secondes, avec One Shot et Autostart cochés.",
          "Construis l'interface dans un CanvasLayer : score, vies, temps, message et bouton.",
          "Dans l'inspecteur du bouton, règle Process > Mode sur Always pour qu'il marche pendant la pause.",
          "Écris une fonction finir qui affiche un message, montre le bouton et met le jeu en pause.",
          "Appelle-la quand le temps est écoulé, quand il n'y a plus de vie ou quand toutes les pièces sont ramassées.",
          "Connecte le bouton Rejouer pour enlever la pause et recharger la scène."
        ],
        indice: "get_tree().get_nodes_in_group(\"pieces\") renvoie le tableau des pièces restantes. bind() ajoute une valeur à une connexion : timeout.connect(finir.bind(\"Temps écoulé !\")).",
        fichiers: [
          ["joueur.gd", `extends CharacterBody2D

signal vie_changee(nombre: int)

@export var vitesse: float = 250.0
@export var vitesse_course: float = 400.0
@export var force_saut: float = -500.0
@export var limite_chute: float = 900.0
@export var limite_gauche: float = 0.0
@export var limite_droite: float = 3000.0

var vies: int = 3
var depart: Vector2

func _ready() -> void:
	depart = position

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity += get_gravity() * delta
	if Input.is_action_just_pressed("ui_accept") and is_on_floor():
		velocity.y = force_saut
	velocity.x = Input.get_axis("ui_left", "ui_right") * vitesse_actuelle()
	move_and_slide()

	position.x = clamp(position.x, limite_gauche, limite_droite)
	if velocity.x != 0:
		$Sprite2D.flip_h = velocity.x < 0
	$Lampe.look_at(get_global_mouse_position())
	if position.y > limite_chute:
		perdre_vie()

func vitesse_actuelle() -> float:
	if Input.is_action_pressed("courir"):
		return vitesse_course
	return vitesse

func perdre_vie() -> void:
	vies = max(vies - 1, 0)
	position = depart
	velocity = Vector2.ZERO
	vie_changee.emit(vies)`],
          ["piece.gd", `extends Area2D

var valeurs := {"bronze": 1, "argent": 3, "or": 5}
var couleurs := {"bronze": Color.PERU, "argent": Color.SILVER, "or": Color.GOLD}
var types: Array[String] = ["bronze", "bronze", "argent", "or"]
var type: String

func _ready() -> void:
	type = types.pick_random()
	$Sprite2D.modulate = couleurs[type]
	body_entered.connect(_sur_contact)

func _process(delta: float) -> void:
	$Sprite2D.rotation += 2.0 * delta

func _sur_contact(corps: Node2D) -> void:
	if corps.is_in_group("joueur"):
		get_tree().call_group("score", "ajouter_points", valeurs[type])
		queue_free()`],
          ["score.gd", `extends Label

var total: int = 0

func _ready() -> void:
	text = "Score : 0"

func ajouter_points(points: int) -> void:
	total += points
	text = "Score : " + str(total)`],
          ["plateforme.gd", `extends AnimatableBody2D

@export var trajet: Vector2 = Vector2(150, 0)
@export var duree: float = 4.0

var depart: Vector2
var temps: float = 0.0

func _ready() -> void:
	depart = position

func _physics_process(delta: float) -> void:
	temps += delta
	position = depart + trajet * sin(temps * TAU / duree)`],
          ["niveau.gd", `extends Node2D

func _ready() -> void:
	$Interface/Rejouer.hide()
	$Interface/Message.hide()
	$Interface/Vies.text = "Vies : 3"
	$Joueur.vie_changee.connect(_sur_vie_changee)
	$Chrono.timeout.connect(finir.bind("Temps écoulé !"))
	$Interface/Rejouer.pressed.connect(_rejouer)
	print("Ramasse toutes les pièces !")

func _process(_delta: float) -> void:
	$Interface/Temps.text = "Temps : " + str(ceili($Chrono.time_left))
	if get_tree().get_nodes_in_group("pieces").is_empty():
		finir("Gagné !")

func _sur_vie_changee(nombre: int) -> void:
	$Interface/Vies.text = "Vies : " + str(nombre)
	if nombre == 0:
		finir("Perdu !")

func finir(message: String) -> void:
	$Interface/Message.text = message
	$Interface/Message.show()
	$Interface/Rejouer.show()
	get_tree().paused = true

func _rejouer() -> void:
	get_tree().paused = false
	get_tree().reload_current_scene()`]
        ],
        reussite: "La partie peut se terminer de trois façons, et le bouton Rejouer relance un niveau tout neuf.",
        bonus: "Ajoute une pièce spéciale qui donne dix secondes de plus.",
        doc: ["Mettre un jeu en pause", "tutorials/scripting/pausing_games"]
      }
    ]
  },
  {
    id: "jeu-complet",
    titre: "Terminer ton premier jeu",
    resume: "Ennemis, animations, menu et sauvegarde.",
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
        id: "apparition",
        titre: "Faire apparaître des ennemis",
        duree: 15,
        but: "Créer de nouveaux ennemis pendant la partie, à partir d'une scène.",
        notion: "Une scène enregistrée est un modèle. instantiate() en fabrique une copie, et add_child() la place dans le jeu.",
        consignes: [
          "Reprends ta scène Ennemi, enregistrée dans son propre fichier.",
          "Dans le script du niveau, crée une variable @export de type PackedScene.",
          "Fais glisser le fichier de l'ennemi dans cette case de l'inspecteur.",
          "Ajoute un Timer de 3 secondes et connecte son signal timeout.",
          "À chaque signal, crée un ennemi et donne-lui une position au hasard."
        ],
        indice: "Donne sa position à l'ennemi avant add_child(), car son _ready() retient la position de départ.",
        solution: `extends Node2D

@export var modele_ennemi: PackedScene

func _ready() -> void:
	$Timer.timeout.connect(_faire_apparaitre)

func _faire_apparaitre() -> void:
	var ennemi := modele_ennemi.instantiate()
	ennemi.position = Vector2(randf_range(200, 1000), 400)
	add_child(ennemi)`,
        reussite: "Un nouvel ennemi arrive toutes les 3 secondes, chaque fois à un autre endroit.",
        doc: ["PackedScene", "classes/class_packedscene"]
      },
      {
        id: "effet",
        titre: "Animer la pièce ramassée",
        duree: 15,
        but: "Faire rétrécir la pièce avant qu'elle disparaisse.",
        notion: "Un Tween change une propriété petit à petit, sur la durée de ton choix. Les étapes ajoutées se suivent dans l'ordre.",
        consignes: [
          "Ouvre le script de ta pièce.",
          "Au contact du joueur, crée un Tween avec create_tween().",
          "Fais passer scale à zéro en 0,2 seconde.",
          "Ajoute queue_free comme dernière étape avec tween_callback().",
          "Empêche la pièce de compter deux fois pendant l'animation."
        ],
        indice: "set_deferred(\"monitoring\", false) arrête la détection juste après le calcul physique en cours.",
        solution: `extends Area2D

func _ready() -> void:
	body_entered.connect(_sur_contact)

func _sur_contact(corps: Node2D) -> void:
	if corps.is_in_group("joueur"):
		set_deferred("monitoring", false)
		var tween := create_tween()
		tween.tween_property(self, "scale", Vector2.ZERO, 0.2)
		tween.tween_callback(queue_free)`,
        reussite: "La pièce rétrécit en douceur, puis disparaît.",
        doc: ["Tween", "classes/class_tween"]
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
      },
      {
        id: "menu",
        titre: "Créer un menu de départ",
        duree: 15,
        but: "Ouvrir le jeu sur un menu avec les boutons Jouer et Quitter.",
        notion: "change_scene_to_file() remplace la scène actuelle par une autre. La scène principale, elle, se choisit dans les paramètres du projet.",
        consignes: [
          "Crée une scène « Menu » dont la racine est un Control.",
          "Ajoute un titre avec un Label, et deux boutons nommés Jouer et Quitter.",
          "Attache un script et connecte les deux boutons.",
          "Jouer ouvre la scène de ton niveau, Quitter ferme le jeu.",
          "Fais un clic droit sur menu.tscn et choisis-la comme scène principale."
        ],
        indice: "Un clic droit sur un fichier, puis « Copier le chemin », te donne l'adresse exacte qui commence par res://.",
        solution: `extends Control

func _ready() -> void:
	$Jouer.pressed.connect(_jouer)
	$Quitter.pressed.connect(_quitter)

func _jouer() -> void:
	get_tree().change_scene_to_file("res://niveau.tscn")

func _quitter() -> void:
	get_tree().quit()`,
        reussite: "Le jeu s'ouvre sur le menu, et les deux boutons font ce qu'ils annoncent.",
        doc: ["SceneTree", "classes/class_scenetree"]
      },
      {
        id: "sauvegarde",
        titre: "Garder le meilleur score",
        duree: 20,
        but: "Enregistrer un record qui reste après la fermeture du jeu.",
        notion: "ConfigFile range des valeurs dans un petit fichier. Le chemin user:// désigne un dossier où ton jeu a toujours le droit d'écrire.",
        consignes: [
          "Écris une fonction lire_record qui charge le fichier et renvoie le record.",
          "Renvoie 0 quand aucun record n'existe encore.",
          "Écris une fonction proposer_score qui enregistre le score s'il bat le record.",
          "Teste avec trois scores différents.",
          "Relance le jeu et vérifie que le record est toujours là."
        ],
        indice: "get_value() accepte une valeur de secours en troisième paramètre : elle sert quand la clé n'existe pas.",
        solution: `extends Node2D

const FICHIER := "user://record.cfg"

func _ready() -> void:
	print("Record au lancement : ", lire_record())
	proposer_score(12)
	proposer_score(30)
	proposer_score(20)
	print("Record à la fin : ", lire_record())

func lire_record() -> int:
	var fichier := ConfigFile.new()
	fichier.load(FICHIER)
	return fichier.get_value("scores", "record", 0)

func proposer_score(score: int) -> void:
	if score > lire_record():
		var fichier := ConfigFile.new()
		fichier.set_value("scores", "record", score)
		fichier.save(FICHIER)`,
        reussite: "Le premier lancement part de 0 et finit à 30. Le deuxième commence à 30.",
        doc: ["ConfigFile", "classes/class_configfile"]
      },
      {
        id: "projet-final",
        projet: true,
        titre: "Ton premier jeu complet",
        duree: 150,
        but: "Réunir un menu, un niveau avec des pièces et des ennemis, une arrivée et un record.",
        notion: "Tu repars de la course contre la montre et tu lui ajoutes tout ce que tu viens d'apprendre. À la fin, tu as un jeu à faire essayer.",
        arbre: `Niveau : Node2D, niveau.gd
  Sol : StaticBody2D
    Image : ColorRect
    CollisionShape2D : CollisionShape2D
  PlateformeMobile : AnimatableBody2D, plateforme.gd
    Image : ColorRect
    CollisionShape2D : CollisionShape2D
  Piece : Area2D, piece.gd
    Sprite2D : Sprite2D
    CollisionShape2D : CollisionShape2D
  Arrivee : Area2D, arrivee.gd
    Image : Sprite2D
    CollisionShape2D : CollisionShape2D
  Joueur : CharacterBody2D, joueur.gd, groupe joueur
    Sprite2D : Sprite2D
    CollisionShape2D : CollisionShape2D
    Camera2D : Camera2D
    Lampe : Node2D
      Image : Sprite2D
  Chrono : Timer
  Apparition : Timer
  Interface : CanvasLayer
    Score : Label, score.gd, groupe score
    Vies : Label
    Temps : Label
    Message : Label
    Rejouer : Button
    RetourMenu : Button

Menu : Control, menu.gd
  Titre : Label
  Record : Label
  Jouer : Button
  Quitter : Button

Ennemi : Area2D, ennemi.gd
  Image : Sprite2D
  CollisionShape2D : CollisionShape2D`,
        consignes: [
          "Copie ton projet de la course contre la montre : joueur.gd, plateforme.gd et score.gd ne changent pas.",
          "Agrandis le niveau et place l'Arrivee tout au bout.",
          "Ajoute l'animation de disparition aux pièces.",
          "Crée la scène Ennemi : elle patrouille et fait perdre une vie au joueur.",
          "Avec le Timer Apparition, ajoute un ennemi toutes les 5 secondes, à un endroit choisi au hasard dans un tableau.",
          "Crée arrivee.gd avec un signal franchie, et connecte-le dans le niveau.",
          "À l'arrivée, calcule le score final : les pièces, plus une prime pour le temps restant.",
          "Enregistre le record s'il est battu, et annonce-le dans le message de fin.",
          "Crée le menu, qui montre le record et lance le niveau.",
          "Ajoute les boutons Rejouer et RetourMenu à l'écran de fin, réglés sur Process > Mode > Always.",
          "Fais jouer quelqu'un sans rien lui expliquer, et note ce qui lui pose problème."
        ],
        indice: "Avance par petits morceaux et lance le jeu après chaque ajout. N'oublie pas de glisser ennemi.tscn dans la case Modele Ennemi du niveau.",
        fichiers: [
          ["niveau.gd", `extends Node2D

const FICHIER := "user://record.cfg"

@export var modele_ennemi: PackedScene
@export var hauteur_ennemi: float = 400.0

var places: Array[float] = [600.0, 1200.0, 1800.0, 2400.0]

func _ready() -> void:
	$Interface/Rejouer.hide()
	$Interface/RetourMenu.hide()
	$Interface/Message.hide()
	$Interface/Vies.text = "Vies : 3"
	$Joueur.vie_changee.connect(_sur_vie_changee)
	$Arrivee.franchie.connect(_sur_arrivee)
	$Chrono.timeout.connect(finir.bind("Temps écoulé !"))
	$Apparition.timeout.connect(_faire_apparaitre)
	$Interface/Rejouer.pressed.connect(_rejouer)
	$Interface/RetourMenu.pressed.connect(_retour_menu)

func _process(_delta: float) -> void:
	$Interface/Temps.text = "Temps : " + str(ceili($Chrono.time_left))

func _faire_apparaitre() -> void:
	if places.is_empty():
		return
	var place: float = places.pick_random()
	places.erase(place)
	var ennemi := modele_ennemi.instantiate()
	ennemi.position = Vector2(place, hauteur_ennemi)
	add_child(ennemi)

func _sur_vie_changee(nombre: int) -> void:
	$Interface/Vies.text = "Vies : " + str(nombre)
	if nombre == 0:
		finir("Perdu !")

func _sur_arrivee() -> void:
	var score := score_final()
	if score > lire_record():
		enregistrer_record(score)
		finir("Nouveau record : %s !" % score)
	else:
		finir("Gagné ! Score : %s" % score)

func score_final() -> int:
	return $Interface/Score.total * 10 + ceili($Chrono.time_left)

func lire_record() -> int:
	var fichier := ConfigFile.new()
	fichier.load(FICHIER)
	return fichier.get_value("scores", "record", 0)

func enregistrer_record(score: int) -> void:
	var fichier := ConfigFile.new()
	fichier.set_value("scores", "record", score)
	fichier.save(FICHIER)

func finir(message: String) -> void:
	$Interface/Message.text = message
	$Interface/Message.show()
	$Interface/Rejouer.show()
	$Interface/RetourMenu.show()
	get_tree().paused = true

func _rejouer() -> void:
	get_tree().paused = false
	get_tree().reload_current_scene()

func _retour_menu() -> void:
	get_tree().paused = false
	get_tree().change_scene_to_file("res://menu.tscn")`],
          ["piece.gd", `extends Area2D

var valeurs := {"bronze": 1, "argent": 3, "or": 5}
var couleurs := {"bronze": Color.PERU, "argent": Color.SILVER, "or": Color.GOLD}
var types: Array[String] = ["bronze", "bronze", "argent", "or"]
var type: String

func _ready() -> void:
	type = types.pick_random()
	$Sprite2D.modulate = couleurs[type]
	body_entered.connect(_sur_contact)

func _process(delta: float) -> void:
	$Sprite2D.rotation += 2.0 * delta

func _sur_contact(corps: Node2D) -> void:
	if corps.is_in_group("joueur"):
		set_deferred("monitoring", false)
		get_tree().call_group("score", "ajouter_points", valeurs[type])
		var tween := create_tween()
		tween.tween_property(self, "scale", Vector2.ZERO, 0.2)
		tween.tween_callback(queue_free)`],
          ["ennemi.gd", `extends Area2D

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
		corps.perdre_vie()`],
          ["arrivee.gd", `extends Area2D

signal franchie

func _ready() -> void:
	body_entered.connect(_sur_contact)

func _sur_contact(corps: Node2D) -> void:
	if corps.is_in_group("joueur"):
		franchie.emit()`],
          ["menu.gd", `extends Control

func _ready() -> void:
	$Record.text = "Record : " + str(lire_record())
	$Jouer.pressed.connect(_jouer)
	$Quitter.pressed.connect(_quitter)

func lire_record() -> int:
	var fichier := ConfigFile.new()
	fichier.load("user://record.cfg")
	return fichier.get_value("scores", "record", 0)

func _jouer() -> void:
	get_tree().change_scene_to_file("res://niveau.tscn")

func _quitter() -> void:
	get_tree().quit()`]
        ],
        reussite: "On peut partir du menu, jouer, gagner ou perdre, puis rejouer, et le record reste après fermeture.",
        bonus: "Ajoute un deuxième niveau, qui s'ouvre quand on franchit l'arrivée du premier.",
        doc: ["Exporter un projet", "tutorials/export/exporting_projects"]
      }
    ]
  }
];
